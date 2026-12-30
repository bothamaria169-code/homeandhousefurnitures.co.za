import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { photoDir } from "./db";
import { PHOTO_PATH } from "./shop-types";

/** The file type, judged by its first bytes and never by its name. */
function kindOf(b: Buffer): "jpg" | "png" | "webp" | null {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return null;
}
export async function savePhoto(bytes: Buffer): Promise<string | null> {
  const kind = kindOf(bytes);
  if (!kind) return null;
  const name = `${randomBytes(16).toString("hex")}.${kind}`;
  await mkdir(photoDir, { recursive: true });
  await writeFile(path.join(photoDir, name), bytes);
  return `/photos/${name}`;
}
export async function readPhoto(name: string): Promise<{ bytes: Buffer; type: string } | null> {
  if (!PHOTO_PATH.test(`/photos/${name}`)) return null;
  const bytes = await readFile(path.join(photoDir, name)).catch(() => null);
  return bytes && { bytes, type: name.endsWith("jpg") ? "image/jpeg" : name.endsWith("png") ? "image/png" : "image/webp" };
}
export async function deletePhotos(paths: string[]): Promise<void> {
  await Promise.all(paths.filter((p) => PHOTO_PATH.test(p)).map((p) => rm(path.join(photoDir, path.basename(p)), { force: true })));
}
