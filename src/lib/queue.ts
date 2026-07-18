import { Queue } from "bullmq";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

export const zipQueue = new Queue("gallery-zip-generation", {
  connection: {
    url: redisUrl,
  },
});

export async function addZipGenerationJob(galleryId: string) {
  await zipQueue.add("generate-zip", { galleryId }, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  });
}
