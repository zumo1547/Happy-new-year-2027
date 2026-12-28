import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";

function encryptionKey() {
  const encoded = process.env.MESSAGE_ENCRYPTION_KEY;
  if (!encoded) throw new Error("Message encryption is not configured");
  const key = Buffer.from(encoded, "base64");
  if (key.length !== 32) throw new Error("MESSAGE_ENCRYPTION_KEY must decode to 32 bytes");
  return key;
}

export function seal(value: unknown) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString("base64url")).join(".");
}

export function unseal<T>(value: string): T {
  const [ivText, tagText, dataText] = value.split(".");
  if (!ivText || !tagText || !dataText) throw new Error("Encrypted message is malformed");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  const plaintext = Buffer.concat([decipher.update(Buffer.from(dataText, "base64url")), decipher.final()]);
  return JSON.parse(plaintext.toString("utf8")) as T;
}

export function sealBytes(value: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(value), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]);
}

export function unsealBytes(value: Buffer) {
  if (value.length < 28) throw new Error("Encrypted image is malformed");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), value.subarray(0, 12));
  decipher.setAuthTag(value.subarray(12, 28));
  return Buffer.concat([decipher.update(value.subarray(28)), decipher.final()]);
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function hashClientAddress(address: string) {
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!secret) throw new Error("Rate limiting is not configured");
  return createHmac("sha256", secret).update(address).digest("hex");
}

export function newShareToken() {
  return randomBytes(32).toString("base64url");
}
