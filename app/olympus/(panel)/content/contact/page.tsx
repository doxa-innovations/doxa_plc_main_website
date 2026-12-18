import { allCountries } from "@/lib/countries";
import type { Metadata } from "next";

import { requireUser } from "@/lib/auth";
import { getPayloadClient } from "@/lib/payload";

import { ContactEditor } from "./ContactEditor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact details" };

export default async function ContactEditorPage() {
  await requireUser();

  const payload = await getPayloadClient();
  const settings = await payload.findGlobal({
    slug: "site-settings",
    depth: 0,
    overrideAccess: true,
  });

  return <ContactEditor countries={allCountries()} settings={settings} />;
}
