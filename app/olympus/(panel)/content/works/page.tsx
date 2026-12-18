import { allCountries } from "@/lib/countries";
import type { Metadata } from "next";

import { requireUser } from "@/lib/auth";
import { getPayloadClient } from "@/lib/payload";

import { WorksEditor } from "./WorksEditor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Works" };

export default async function WorksEditorPage() {
  await requireUser();

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "projects",
    sort: "order",
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });

  return <WorksEditor countries={allCountries()} projects={docs} />;
}
