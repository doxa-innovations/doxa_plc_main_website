"use server";

import { requireUser } from "@/lib/auth";
import { getPayloadClient } from "@/lib/payload";

/**
 * Uploads one image and returns its public URL.
 *
 * Goes to Cloudflare R2 when R2_BUCKET is configured, and to `public/uploads`
 * otherwise, so the whole picker works in development without credentials.
 * Either way the caller only ever sees a URL, and the field it fills stores a
 * URL, so switching storage later changes nothing downstream.
 */

const MAX_BYTES = 8 * 1024 * 1024;

export interface UploadResult {
  ok: boolean;
  url?: string;
  error?: string;
}

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireUser();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "No file selected." };
  }

  if (!file.type.startsWith("image/")) {
    return { ok: false, error: "That is not an image." };
  }

  if (file.size > MAX_BYTES) {
    return { ok: false, error: "Images must be under 8 MB." };
  }

  const alt = formData.get("alt");
  if (typeof alt !== "string" || !alt.trim())
    return { ok: false, error: "Describe the image before uploading it." };
  try {
    const payload = await getPayloadClient();
    const doc = await payload.create({
      collection: "media",
      data: { alt: alt.trim() },
      file: {
        data: Buffer.from(await file.arrayBuffer()),
        mimetype: file.type,
        name: file.name,
        size: file.size,
      },
      overrideAccess: true,
    });

    /**
     * Resolve the public URL ourselves rather than trusting `doc.url`.
     *
     * With R2 configured, the s3Storage plugin's `generateFileURL` already
     * returns the cdn.doxaplc.com address, so `doc.url` is right.
     *
     * Without it, Payload falls back to LOCAL storage and hands back
     * `/api/media/file/<name>`, which is its own static handler living in
     * `app/(payload)/api/[...slug]` — a directory this project deliberately
     * never creates. That URL 404s. The file is actually written to
     * `public/uploads`, which Next serves at `/uploads/<name>`, so point there.
     */
    const usingR2 = Boolean(process.env.R2_BUCKET);
    const url = usingR2 ? doc.url : `/uploads/${doc.filename}`;

    if (!url) {
      return { ok: false, error: "Upload saved but returned no URL." };
    }

    return { ok: true, url };
  } catch (err) {
    console.error("olympus: image upload failed", err instanceof Error ? err.name : "unknown");
    return { ok: false, error: "Upload failed. Please try again." };
  }
}

export type Asset = { url: string; label: string; kind: string; id?: number };

export async function getLibrary(): Promise<Asset[]> {
  await requireUser();
  const payload = await getPayloadClient();
  // Direct CDN links predate the media collection. Include those assets too.
  const options = { depth: 0, pagination: false, overrideAccess: true };
  const [uploads, projects, people, quotes] = await Promise.all([
    payload.find({
      ...options,
      collection: "media",
      sort: "-createdAt",
      select: { filename: true, url: true, alt: true },
    }),
    payload.find({
      ...options,
      collection: "projects",
      sort: "order",
      select: { client: true, coverImage: true, logo: true },
    }),
    payload.find({ ...options, collection: "team-members", select: { name: true, photo: true } }),
    payload.find({ ...options, collection: "testimonials", select: { name: true, photo: true } }),
  ]);
  const assets = new Map<string, Asset>();
  function add(url: string | null | undefined, label: string, kind: string, id?: number) {
    if (url && !assets.has(url)) assets.set(url, { url, label, kind, id });
  }
  for (const media of uploads.docs) {
    add(
      process.env.R2_BUCKET ? media.url : media.filename ? `/uploads/${media.filename}` : null,
      media.alt,
      "Upload",
      media.id,
    );
  }
  for (const p of projects.docs) {
    add(p.coverImage, p.client, "Cover");
    add(p.logo, p.client, "Logo");
  }
  for (const p of [...people.docs, ...quotes.docs]) add(p.photo, p.name, "Photo");
  return [...assets.values()];
}
