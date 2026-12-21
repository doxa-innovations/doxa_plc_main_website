import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { GUIDE_REVISION } from "@/content/service-guides";
import { relatedServices, relatedWork } from "@/lib/services";
import { getProjects, getServices } from "@/lib/content";

/**
 * `force-dynamic` because project slugs now come from the database.
 *
 * sitemap.ts is a Route Handler that Next prerenders at build time by default,
 * and the Docker build has no database. Read the same cached public
 * collections as the pages to include newly published work immediately.
 *
 * /olympus is deliberately absent, and must stay absent. Listing it here, or
 * in robots.txt, publishes the location of the admin panel to every crawler.
 */
export const dynamic = "force-dynamic";

const STATIC_ROUTES = [
  "",
  "/services",
  "/works",
  "/how-it-works",
  "/about",
  "/pricing",
  "/team",
  "/contact",
  "/legal",
  // PAUSED with the page. Submitting a URL that answers 404 is a crawl error
  // in Search Console, not a neutral extra line. Restore alongside
  // app/(site)/faq/page.tsx.
  // "/faq",
  "/privacy",
  "/terms",
];

function lastChange(documents: { updatedAt?: string }[]) {
  const dates = documents.map((doc) => Date.parse(doc.updatedAt ?? ""));
  return new Date(
    Math.max(Date.parse(GUIDE_REVISION), ...dates.filter(Number.isFinite)),
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Deliberately no `lastModified` on the static routes. The only date
  // available for them is the deploy, and stamping every URL with one shared
  // timestamp is worse than omitting it: Google discounts the field entirely
  // once it stops correlating with actual changes.
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE.url}${route}`,
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.7,
  }));

  // Projects DO have a real per-URL date, so they get one. `changeFrequency`
  // and `priority` are kept for both, but note Google ignores them; lastmod is
  // the field that actually schedules a recrawl.
  const [services, projects] = await Promise.all([
    getServices(),
    getProjects(),
  ]);
  const serviceEntries: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${SITE.url}/services/${s.slug}`,
    // The brief, CMS details and linked case studies all appear on this URL.
    lastModified: lastChange([s, ...relatedWork(s, projects)]),
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  const projectEntries: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${SITE.url}/works/${project.slug}`,
    lastModified: lastChange([project, ...relatedServices(project, services)]),
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  return [...staticEntries, ...serviceEntries, ...projectEntries];
}
