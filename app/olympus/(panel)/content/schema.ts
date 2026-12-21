import { z } from "zod";

const text = z.string({ error: "Fill in this field." }).trim().min(1, "Fill in this field.");
const optional = z
  .string()
  .trim()
  .nullish()
  .transform((v) => v || null);
const flag = z.boolean().default(false);
const link = z
  .string()
  .trim()
  .refine((value) => {
    if (!/^https?:\/\//i.test(value)) return false;
    try {
      const url = new URL(value);
      return !!url.hostname && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "Enter a full web address, including https://.");
const optionalLink = optional.pipe(link.nullable());

// Keep image sources in sync with next.config.ts. The public site uses next/image,
// so an arbitrary external host that works in an admin <img> can break a page.
export function isSiteImage(value: string) {
  if (/^\/(?![\\/])[^\\\s]+$/.test(value)) return true;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.port &&
      !url.username &&
      !url.password &&
      ["cdn.doxaplc.com", "picsum.photos", "images.unsplash.com"].includes(url.hostname)
    );
  } catch {
    return false;
  }
}
const image = z
  .string({ error: "Choose or upload an image." })
  .trim()
  .refine(isSiteImage, "Upload an image or use a site path or Doxa CDN URL.");
const country = {
  country: text,
  countryCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, "Choose a country."),
};
const valueList = z
  .array(z.object({ value: z.string().trim() }))
  .nullish()
  .transform((rows) => rows?.filter((row) => row.value) ?? []);
const number = z.preprocess(
  (v) => (typeof v === "string" && v.trim() ? Number(v) : v),
  z.number({ error: "Enter a number." }).finite(),
);
const price = number.refine((n) => n >= 0, "Use a positive amount or zero.");
const prices = { amountUsd: price, amountEtb: price };
const clear = z.unknown().optional().transform(() => null);
const published = { published: flag };

export const stages = ["new", "contacted", "quoted", "won", "lost"] as const;

export const schemas = {
  projects: z.object({
    client: text,
    title: text,
    industry: text,
    ...country,
    summary: text,
    problem: text,
    approach: z.array(z.object({ title: text, description: text })),
    whatWeBuilt: text,
    techStack: valueList,
    coverImage: image,
    logo: image,
    liveUrl: optionalLink,
    recommendationUrl: optionalLink,
    testimonial: z.object({ quote: optional, name: optional, role: optional }),
    status: z.enum(["live", "in-development"]),
    featured: flag,
    ownProduct: flag,
    ...published,
  }),
  "team-members": z.object({
    name: text,
    role: text,
    bio: text,
    photo: image,
    expertise: valueList,
    social: z.array(z.object({ label: text, href: link })),
    founder: flag,
    ...published,
  }),
  testimonials: z.object({
    name: text,
    role: text,
    quote: text,
    rating: number.refine(
      (v) => Number.isInteger(v) && v >= 1 && v <= 5,
      "Choose one to five stars.",
    ),
    photo: optional.pipe(image.nullable()),
    date: optional.pipe(z.iso.date().nullable()),
    ...published,
  }),
  services: z
    .object({
      name: text,
      timeline: text,
      summary: text,
      description: text,
      forWhom: text,
      deliverables: valueList,
      techStack: valueList,
      amountUsd: price,
      billing: z.enum(["project", "monthly"]),
      showInFooter: flag,
      examples: z.array(z.number().int().positive())
        .refine((ids) => new Set(ids).size === ids.length, "Choose each project once.")
        .optional(),
    })
    .and(
      z.discriminatedUnion("etbMode", [
        z.object({ etbMode: z.literal("custom"), amountEtb: clear }),
        z.object({ etbMode: z.literal("amount"), amountEtb: price }),
      ]),
    ),
  "pricing-tiers": z
    .object({
      name: text,
      bestFor: text,
      includes: valueList,
      timeline: text,
      payment: text,
      highlighted: flag,
      ...published,
    })
    .and(
      z.discriminatedUnion("mode", [
        z.object({ mode: z.literal("quote"), amountUsd: clear, amountEtb: clear }),
        z.object({ mode: z.literal("from"), ...prices }),
      ]),
    ),
  "add-ons": z.object({
    name: text,
    amountUsd: price,
    detail: text,
    interval: z.enum(["month", "once"]),
    ...published,
  }),
  "site-settings": z.object({
    email: text.pipe(z.email({ error: "Enter a valid email address." })),
    phone: text,
    phone2: z.string().trim(),
    telegram: text.transform((v) => v.replace(/^@/, "")).pipe(text),
    whatsapp: text
      .transform((v) => v.replace(/[\s()+-]/g, ""))
      .pipe(z.string().regex(/^\d+$/, "Include the country calling code and number.")),
    street: text,
    city: text,
    region: text,
    ...country,
    mapUrl: link,
    latitude: number.refine((n) => Math.abs(n) <= 90, "Use a latitude from −90 to 90."),
    longitude: number.refine((n) => Math.abs(n) <= 180, "Use a longitude from −180 to 180."),
  }),
  leads: z.object({ status: z.enum(stages), notes: optional }),
};

export type Editor = keyof typeof schemas;
export type Collection = Exclude<Editor, "site-settings" | "leads">;
export type SortableCollection = Exclude<Collection, "services">;

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
}
