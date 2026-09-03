import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

function configureCloudinary() {
  if (!process.env.CLOUDINARY_URL) {
    throw new Error("Missing CLOUDINARY_URL environment variable.");
  }

  // The SDK auto-configures itself from process.env.CLOUDINARY_URL.
  cloudinary.config({ secure: true });
}

export type CloudinaryUploadResult = {
  url: string;
  publicId: string;
};

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string,
): Promise<CloudinaryUploadResult> {
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "auto" },
      (error, result?: UploadApiResponse) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed."));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );

    stream.end(buffer);
  });
}
