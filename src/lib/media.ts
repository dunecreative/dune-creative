const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const VALID_VIDEO_TYPES = ["video/mp4", "video/quicktime"] as const;
const VALID_IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp"];
const VALID_VIDEO_EXT = [".mp4", ".mov"];

export const VALID_MIME_TYPES = [...VALID_IMAGE_TYPES, ...VALID_VIDEO_TYPES];

const MAX_IMAGE_SIZE = 30 * 1024 * 1024;
const MAX_VIDEO_SIZE = 200 * 1024 * 1024;

function getExtension(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot >= 0 ? filename.slice(dot).toLowerCase() : "";
}

export function detectMediaType(file: File): "IMAGE" | "VIDEO" | null {
  if (file.type.startsWith("video/") || VALID_VIDEO_EXT.includes(getExtension(file.name))) {
    return "VIDEO";
  }
  if (file.type.startsWith("image/") || VALID_IMAGE_EXT.includes(getExtension(file.name))) {
    return "IMAGE";
  }
  return null;
}

export function validateMediaFile(file: File): string | null {
  const mediaType = detectMediaType(file);
  if (!mediaType) {
    return "Invalid file type. Allowed: JPG, PNG, WebP, MP4, MOV.";
  }

  const maxSize = mediaType === "VIDEO" ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
  if (file.size > maxSize) {
    return `File too large. Max size is ${mediaType === "VIDEO" ? "200MB" : "30MB"}.`;
  }

  return null;
}

export function isVideoMimeType(mimeType: string): boolean {
  return mimeType.startsWith("video/");
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
