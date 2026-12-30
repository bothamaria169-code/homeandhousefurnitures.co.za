import { readPhoto } from "@/lib/photos-store";
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const photo = await readPhoto(params.name);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo.bytes), { headers: { "Content-Type": photo.type, "Cache-Control": "public, max-age=31536000, immutable" } });
}
