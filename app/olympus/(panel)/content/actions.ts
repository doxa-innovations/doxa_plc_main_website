"use server";

import { refresh, updateTag } from "next/cache";
import { requireUser } from "@/lib/auth";
import { TAGS } from "@/lib/content";
import { getPayloadClient } from "@/lib/payload";
import { schemas, slugify, type Collection, type Editor, type SortableCollection } from "./schema";

const tags: Record<Collection, string> = {
  "team-members": TAGS.team,
  projects: TAGS.projects,
  services: TAGS.services,
  testimonials: TAGS.testimonials,
  "pricing-tiers": TAGS.pricing,
  "add-ons": TAGS.pricing,
};

export type Result = { ok: true } | { ok: false; error: string; fields?: Record<string, string> };

function mutable(collection: string): collection is SortableCollection {
  return (
    typeof collection === "string" && Object.hasOwn(tags, collection) && collection !== "services"
  );
}

async function newSlug(collection: "projects" | "team-members", title: string, custom: string) {
  const payload = await getPayloadClient();
  const base = custom || slugify(title) || `item-${Date.now()}`;
  for (let n = 1; n <= 50; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const { totalDocs } = await payload.count({
      collection,
      where: { slug: { equals: candidate } },
    });
    if (!totalDocs) return candidate;
    if (custom) return null;
  }
  return `${base}-${Date.now()}`;
}

// Every write passes through the same allowlist and field validation, including
// requests made directly to the action. Only validated fields reach Payload.
export async function saveEntry(
  collection: Editor,
  id: number | null,
  input: Record<string, unknown>,
): Promise<Result> {
  await requireUser();
  if (
    typeof collection !== "string" ||
    !Object.hasOwn(schemas, collection) ||
    (id !== null && (!Number.isSafeInteger(id) || id < 1)) ||
    (id === null && (collection === "services" || collection === "leads"))
  ) {
    return { ok: false, error: "This record cannot be saved here." };
  }
  const parsed = schemas[collection].safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fields[issue.path.join(".")] ??= issue.message;
    }
    return { ok: false, error: "Check the highlighted fields.", fields };
  }
  try {
    const payload = await getPayloadClient();
    const data = parsed.data;
    if (collection === "site-settings" && "mapUrl" in data) {
      await payload.updateGlobal({ slug: collection, data, overrideAccess: true });
      updateTag(TAGS.site);
    } else if (collection === "leads" && id && "notes" in data) {
      await payload.update({ collection, id, data, overrideAccess: true });
    } else if (
      collection !== "leads" &&
      collection !== "site-settings" &&
      !("notes" in data) &&
      !("mapUrl" in data)
    ) {
      if (id) {
        await payload.update({ collection, id, data, overrideAccess: true });
      } else {
        const extra: { slug?: string } = {};
        if (collection === "projects" || collection === "team-members") {
          const custom = typeof input.slug === "string" ? input.slug.trim() : "";
          if (custom && (custom.length > 60 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(custom))) {
            return {
              ok: false,
              error: "Check the URL.",
              fields: { slug: "Use up to 60 lowercase letters, digits and single hyphens." },
            };
          }
          const title = "client" in data ? `${data.client}-${data.title}` : String(input.name);
          const slug = await newSlug(collection, title, custom);
          if (!slug)
            return {
              ok: false,
              error: "Check the URL.",
              fields: { slug: "This address is already in use." },
            };
          extra.slug = slug;
        }
        const last = await payload.find({
          collection,
          sort: "-order",
          limit: 1,
          depth: 0,
          select: { order: true },
        });
        const order = (last.docs[0]?.order ?? 0) + 10;
        // Payload's create type cannot infer the association between a dynamic
        // collection and the output of its corresponding schema.
        await payload.create({
          collection,
          data: { ...data, ...extra, order },
          overrideAccess: true,
        } as never);
      }
      updateTag(tags[collection]);
    } else return { ok: false, error: "Invalid record." };
    refresh();
    return { ok: true };
  } catch {
    return { ok: false, error: "Couldn’t save changes. Check your connection and try again." };
  }
}

export async function deleteEntry(collection: SortableCollection, id: number): Promise<Result> {
  await requireUser();
  if (!mutable(collection) || !Number.isSafeInteger(id) || id < 1)
    return { ok: false, error: "Invalid record." };
  try {
    const payload = await getPayloadClient();
    await payload.delete({ collection, id, overrideAccess: true });
    updateTag(tags[collection]);
    refresh();
    return { ok: true };
  } catch {
    return { ok: false, error: "Couldn’t delete this record. Refresh the page and try again." };
  }
}

export async function reorderEntries(
  collection: SortableCollection,
  ids: number[],
): Promise<Result> {
  await requireUser();
  if (
    !mutable(collection) ||
    !Array.isArray(ids) ||
    !ids.every(Number.isSafeInteger) ||
    new Set(ids).size !== ids.length
  )
    return { ok: false, error: "Invalid order." };
  const payload = await getPayloadClient();
  const transactionID = await payload.db.beginTransaction();
  if (!transactionID) return { ok: false, error: "Couldn’t start saving the order." };
  const req = { transactionID };
  try {
    const { docs } = await payload.find({
      collection,
      depth: 0,
      pagination: false,
      select: { order: true },
      req,
    });
    const old = new Map(docs.map((doc) => [doc.id, doc.order]));
    if (ids.length !== old.size || !ids.every((id) => old.has(id))) {
      await payload.db.rollbackTransaction(transactionID);
      return { ok: false, error: "The collection changed. Refresh before reordering." };
    }
    for (const [index, id] of ids.entries()) {
      const order = (index + 1) * 10;
      if (old.get(id) !== order) {
        await payload.update({ collection, id, data: { order }, overrideAccess: true, req });
      }
    }
    await payload.db.commitTransaction(transactionID);
  } catch {
    await payload.db.rollbackTransaction(transactionID);
    return { ok: false, error: "Couldn’t save the new order. Please try again." };
  }
  updateTag(tags[collection]);
  refresh();
  return { ok: true };
}
