import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getPayloadClient } from "@/lib/payload";

// A standalone Next server indexes public/ at startup. Files uploaded later
// need a fallback until the next boot. R2 uses the CDN directly.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  if (process.env.R2_BUCKET || !filename || /[/\\\0]/.test(filename) || filename.startsWith(".")) {
    return new Response(null, { status: 404 });
  }
  const payload = await getPayloadClient();
  const {
    docs: [image],
  } = await payload.find({
    collection: "media",
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
    select: { filename: true, mimeType: true },
    overrideAccess: false,
  });
  if (image?.filename !== filename || !image.mimeType?.startsWith("image/")) {
    return new Response(null, { status: 404 });
  }
  try {
    const bytes = await readFile(join(process.cwd(), "public", "uploads", filename));
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": image.mimeType,
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
