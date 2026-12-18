import Link from "next/link";
import { Search } from "lucide-react";
import type { Where } from "payload";
import { requireUser } from "@/lib/auth";
import { getPayloadClient } from "@/lib/payload";
import { stages } from "../content/schema";

export const dynamic = "force-dynamic";
export const metadata = { title: "Leads" };

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; stage?: string; page?: string }>;
}) {
  await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const stage = stages.find((s) => s === params.stage);
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);
  const payload = await getPayloadClient();
  const where: Where = {};
  if (stage) where.status = { equals: stage };
  if (q) where.or = ["name", "email", "company", "message"].map((key) => ({ [key]: { like: q } }));
  const result = await payload.find({
    collection: "leads",
    where,
    sort: "-createdAt",
    limit: 25,
    page,
    depth: 0,
    overrideAccess: true,
  });
  const failed = result.docs.filter((l) => !l.notificationSent || !l.confirmationSent).length;
  const url = (n: number) =>
    `/olympus/leads?${new URLSearchParams({ q, stage: stage || "", page: String(n) })}`;
  return (
    <>
      <header className="o-heading">
        <div>
          <h1>Leads</h1>
          <p>
            {result.totalDocs.toLocaleString("en")}{" "}
            {result.totalDocs === 1 ? "enquiry" : "enquiries"} · Newest first
          </p>
        </div>
      </header>
      <form className="o-tools" key={q + stage} action="/olympus/leads" method="get">
        <label className="o-search">
          <Search />
          <input
            name="q"
            type="search"
            autoComplete="off"
            aria-label="Find leads"
            defaultValue={q}
            placeholder="Search leads…"
          />
        </label>
        <select
          className="o-input capitalize"
          name="stage"
          defaultValue={stage || ""}
          aria-label="Status"
        >
          <option value="">All statuses</option>
          {stages.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className="o-btn" type="submit">
          Apply
        </button>
        {(q || stage || page > 1) && (
          <Link className="o-text" href="/olympus/leads">
            Clear
          </Link>
        )}
      </form>
      {!!failed && (
        <p className="o-error mb-4" role="status">
          Failed email delivery for {failed} {failed === 1 ? "lead" : "leads"} on this page. Open
          the enquiry for details.
        </p>
      )}
      {result.docs.length ? (
        <div className="o-box o-leads">
          <div className="o-lead-row o-muted" aria-hidden>
            <span>Contact</span>
            <span>Project</span>
            <span>First / last touch</span>
            <span>Status</span>
            <span>Email</span>
          </div>
          {result.docs.map((l) => (
            <Link href={`/olympus/leads/${l.id}`} key={l.id} className="o-lead-row">
              <span>
                <strong>{l.name}</strong>
                <small>{l.company}</small>
                <small>{l.email}</small>
                <small>
                  {new Date(l.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </small>
              </span>
              <span>
                {l.projectType || "Enquiry"}
                <small>{l.budget}</small>
              </span>
              <span>
                {l.firstTouch?.channel || "Unknown"} {l.firstTouch?.utmCampaign}
                <small>
                  {l.lastTouch?.channel || "Unknown"} {l.lastTouch?.utmCampaign}
                </small>
              </span>
              <span className="capitalize">{l.status || "new"}</span>
              <span
                className={l.notificationSent && l.confirmationSent ? "o-published" : "o-error"}
              >
                {l.notificationSent && l.confirmationSent
                  ? "Sent"
                  : !l.notificationSent && !l.confirmationSent
                    ? "Neither sent"
                    : !l.notificationSent
                      ? "Notice failed"
                      : "Reply failed"}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="o-empty">
          {q || stage
            ? "No matching enquiries. Clear the filters to see all leads."
            : "No enquiries yet."}
        </p>
      )}
      {result.totalPages > 1 && (
        <nav className="o-actions justify-end mt-4" aria-label="Pagination">
          {result.hasPrevPage && (
            <Link className="o-btn" href={url(page - 1)}>
              Previous
            </Link>
          )}
          Page {page} of {result.totalPages}
          {result.hasNextPage && (
            <Link className="o-btn" href={url(page + 1)}>
              Next
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
