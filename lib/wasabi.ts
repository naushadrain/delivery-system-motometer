import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const VENDOR_UPLOAD_PREFIX = "vendor-uploads/";
const PRODUCT_UPLOAD_PREFIX = "product-uploads/";

function wasabiStorage() {
  const accessKeyId = process.env.WASABI_ACCESS_KEY?.trim();
  const secretAccessKey = process.env.WASABI_SECRET_KEY?.trim();
  const bucket = process.env.WASABI_BUCKET?.trim();
  const region = process.env.WASABI_REGION?.trim();
  const endpoint = process.env.WASABI_ENDPOINT?.trim();

  if (!accessKeyId || !secretAccessKey || !bucket || !region || !endpoint) {
    throw new Error("Wasabi storage is not configured.");
  }

  const client = new S3Client({
    credentials: { accessKeyId, secretAccessKey },
    region,
    endpoint,
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
  });

  return { client, bucket, endpoint };
}

export async function uploadWasabiFile(file: File, folder: "logos" | "documents" | "products") {
  const { client, bucket, endpoint } = wasabiStorage();
  const prefix = folder === "products" ? PRODUCT_UPLOAD_PREFIX : VENDOR_UPLOAD_PREFIX;
  const publicId = `${prefix}${folder}/${randomUUID()}`;
  const url = new URL(`${encodeURIComponent(bucket)}/${publicId}`, `${endpoint.replace(/\/+$/, "")}/`).href;

  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: publicId,
    Body: Buffer.from(await file.arrayBuffer()),
    ContentType: file.type,
  }));

  return { url, publicId };
}

export async function deleteWasabiFile(key: string) {
  const { client, bucket } = wasabiStorage();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export async function wasabiFileReadUrl(url: string | null, key: string | null) {
  if (!key || (!key.startsWith(VENDOR_UPLOAD_PREFIX) && !key.startsWith(PRODUCT_UPLOAD_PREFIX))) return url;

  const { client, bucket } = wasabiStorage();
  return getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: key }), {
    expiresIn: 900,
    signingDate: new Date(Math.floor(Date.now() / 60_000) * 60_000),
  });
}

export async function withVendorFileReadUrls<
  Document extends { url: string; publicId: string | null },
  Vendor extends { logoUrl: string | null; logoPublicId: string | null; documents: Document[] },
>(vendor: Vendor) {
  const [logoUrl, documents] = await Promise.all([
    wasabiFileReadUrl(vendor.logoUrl, vendor.logoPublicId),
    Promise.all(vendor.documents.map(async (document) => ({
      ...document,
      url: await wasabiFileReadUrl(document.url, document.publicId),
    }))),
  ]);
  return { ...vendor, logoUrl, documents };
}
