import { Worker } from "bullmq";
const archiver = require("archiver");
import { Upload } from "@aws-sdk/lib-storage";
import { getS3Client, bucketName, generatePresignedGetUrl } from "@/lib/s3";
import { prisma } from "@/lib/prisma";
import { PassThrough } from "stream";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

const worker = new Worker("gallery-zip-generation", async (job) => {
  const { galleryId } = job.data;
  console.log(`Starting ZIP generation for gallery ${galleryId}`);

  const gallery = await prisma.gallery.findUnique({
    where: { id: galleryId },
    include: { mediaItems: true }
  });

  if (!gallery || gallery.mediaItems.length === 0) {
    throw new Error("Gallery not found or empty");
  }

  const s3Client = getS3Client();
  const zipKey = `dune_creative/zips/gallery_${galleryId}_${Date.now()}.zip`;

  // Create a PassThrough stream. Archiver pipes to it, and Upload reads from it.
  const passThrough = new PassThrough();
  
  const archive = archiver("zip", { zlib: { level: 9 } });
  
  archive.on("error", (err: any) => {
    throw err;
  });

  archive.pipe(passThrough);

  // Append each file to the archive
  for (const item of gallery.mediaItems) {
    // We assume item.url contains the key at the end, or we stored it as key directly?
    // In our upload API, we stored `url` as `${endpoint}/${bucketName}/${key}`
    // Let's extract the key.
    const urlObj = new URL(item.url);
    let key = urlObj.pathname.startsWith('/') ? urlObj.pathname.substring(1) : urlObj.pathname;
    
    // If path style is used (e.g., endpoint/bucket/key), we need to strip bucketName
    if (key.startsWith(`${bucketName}/`)) {
      key = key.replace(`${bucketName}/`, "");
    }

    try {
      // Get a presigned GET URL to stream from S3 to Archiver
      // (Since we are on the same machine, we could theoretically fetch, but S3 SDK streams are better)
      const presignedGet = await generatePresignedGetUrl(key);
      const res = await fetch(presignedGet);
      if (res.ok && res.body) {
        // fetch streams in Node (undici) can be piped
        archive.append(res.body as any, { name: `${item.id}.${item.type === "VIDEO" ? "mp4" : "jpg"}` });
      } else {
        console.warn(`Failed to fetch ${key} for zipping`);
      }
    } catch (err) {
      console.warn(`Error appending ${key}`, err);
    }
  }

  // Finalize the archive (this will close the passThrough when done)
  archive.finalize();

  // Upload the ZIP to S3
  const upload = new Upload({
    client: s3Client,
    params: {
      Bucket: bucketName,
      Key: zipKey,
      Body: passThrough,
      ContentType: "application/zip",
    },
  });

  upload.on("httpUploadProgress", (progress) => {
    console.log(`ZIP Upload Progress: ${progress.loaded} / ${progress.total}`);
  });

  await upload.done();

  // Save zipUrl to database
  const endpoint = process.env.S3_ENDPOINT;
  const zipUrl = `${endpoint}/${bucketName}/${zipKey}`;

  await prisma.gallery.update({
    where: { id: galleryId },
    data: {
      zipUrl: zipUrl,
      zipGeneratedAt: new Date(),
    }
  });

  console.log(`ZIP generation completed for gallery ${galleryId}`);
}, {
  connection: { url: redisUrl },
});

export default worker;
