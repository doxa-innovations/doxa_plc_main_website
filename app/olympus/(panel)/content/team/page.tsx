import type { Metadata } from "next";

import { requireUser } from "@/lib/auth";
import { getPayloadClient } from "@/lib/payload";

import { TeamEditor } from "./TeamEditor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Team" };

export default async function TeamEditorPage() {
  await requireUser();

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "team-members",
    sort: "order",
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });

  return <TeamEditor members={docs} />;
}
