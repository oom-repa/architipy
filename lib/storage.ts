import { randomUUID } from "node:crypto";
import { DeleteObjectsCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Fotky z poptávky v privátním bucketu Neon Object Storage.
// Vlastní názvy proměnných: Vercel jména AWS_* rezervuje pro sebe.
const BUCKET = "lead-photos";

let client: S3Client | undefined;
function s3() {
  client ??= new S3Client({
    endpoint: process.env.STORAGE_ENDPOINT,
    region: process.env.STORAGE_REGION ?? "eu-central-1",
    credentials: {
      accessKeyId: process.env.STORAGE_ACCESS_KEY_ID!,
      secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY!,
    },
    forcePathStyle: true, // Neon vyžaduje path-style adresy
  });
  return client;
}

/** Nahraje fotku a vrátí její klíč (ten se ukládá do leads.photo_urls). */
export async function uploadPhoto(file: File) {
  const key = `leads/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.jpg`;
  await s3().send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type || "image/jpeg",
    }),
  );
  return key;
}

/** Dočasný odkaz na fotku pro administraci (1 hodina). */
export function photoUrl(key: string) {
  return getSignedUrl(s3(), new GetObjectCommand({ Bucket: BUCKET, Key: key }), { expiresIn: 3600 });
}

/** Smaže fotky podle klíčů (po přegenerování demo dat); chyby jen zaloguje. */
export async function deletePhotos(keys: string[]) {
  for (let i = 0; i < keys.length; i += 1000) {
    const batch = keys.slice(i, i + 1000);
    try {
      await s3().send(
        new DeleteObjectsCommand({ Bucket: BUCKET, Delete: { Objects: batch.map((Key) => ({ Key })), Quiet: true } }),
      );
    } catch (error) {
      console.warn("Smazání fotek se nepovedlo", error);
    }
  }
}
