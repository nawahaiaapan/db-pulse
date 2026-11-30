import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";

function key() {
  const secret = process.env.DBPULSE_ENCRYPTION_KEY;
  if (!secret) throw new Error("DBPULSE_ENCRYPTION_KEY is required");
  return createHash("sha256").update(secret).digest();
}

export function encryptJson(value: unknown): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key(), iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(value), "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return [
    iv.toString("base64"),
    authTag.toString("base64"),
    encrypted.toString("base64"),
  ].join(".");
}

export function decryptJson<T>(payload: string): T {
  const [ivText, authTagText, encryptedText, ...extra] = payload.split(".");
  if (!ivText || !authTagText || !encryptedText || extra.length) {
    throw new Error("Invalid encrypted credential payload");
  }
  const decipher = createDecipheriv(
    ALGORITHM,
    key(),
    Buffer.from(ivText, "base64"),
  );
  decipher.setAuthTag(Buffer.from(authTagText, "base64"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedText, "base64")),
    decipher.final(),
  ]);
  return JSON.parse(decrypted.toString("utf8")) as T;
}
