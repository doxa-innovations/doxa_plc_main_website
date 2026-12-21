import type { Metadata } from "next";

import { requireUser } from "@/lib/auth";
import { getPayloadClient } from "@/lib/payload";

import { ServicesEditor } from "./ServicesEditor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Services" };

export default async function ServicesEditorPage() {
  // The page guards itself. A layout check is not enough: layouts and pages
  // render concurrently, so an unguarded page renders real data into the body
  // of the redirect.
  await requireUser();

  const payload = await getPayloadClient();
  const [services, projects] = await Promise.all([
    payload.find({
      collection: "services",
      sort: "order",
      limit: 0,
      pagination: false,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: "projects",
      sort: "order",
      pagination: false,
      depth: 0,
      limit: 0,
      select: { client: true, title: true, published: true, coverImage: true },
    }),
  ]);

  return <ServicesEditor services={services.docs} projects={projects.docs} />;
}
