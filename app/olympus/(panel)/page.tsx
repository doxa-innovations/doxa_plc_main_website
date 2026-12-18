import Link from "next/link";
import {
  ArrowUpRight,
  MousePointerClick,
  UsersRound,
  Inbox,
  Percent,
  Plus,
  ChevronRight,
} from "lucide-react";
import {
  getCampaigns,
  getChannels,
  getCountries,
  getKpis,
  getSeries,
  isTimeframe,
  TIMEFRAMES,
} from "@/lib/analytics";
import { requireUser } from "@/lib/auth";
import { getPayloadClient } from "@/lib/payload";
import { TimeframeTabs } from "./_components/TimeframeTabs";
import { TrendChart } from "./_components/TrendChart";
import { BarList, Card } from "./_components/primitives";

export const dynamic = "force-dynamic";
export const metadata = { title: "Overview" };

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  await requireUser();
  const { range } = await searchParams;
  const period = isTimeframe(range) ? range : "30d";
  const payload = await getPayloadClient();
  const [kpis, series, channels, campaigns, countries, projects, recent] = await Promise.all([
    getKpis(period),
    getSeries(period),
    getChannels(period),
    getCampaigns(period),
    getCountries(period),
    payload.find({
      collection: "projects",
      depth: 0,
      limit: 4,
      sort: "-updatedAt",
      select: { client: true, coverImage: true, title: true, published: true },
    }),
    payload.find({
      collection: "leads",
      depth: 0,
      limit: 4,
      sort: "-createdAt",
      select: {
        name: true,
        status: true,
        createdAt: true,
        projectType: true,
        notificationSent: true,
        confirmationSent: true,
      },
    }),
  ]);
  const stats = [
    { label: "Visits", value: kpis.visits.toLocaleString("en"), icon: MousePointerClick },
    { label: "Unique visitors", value: kpis.visitors.toLocaleString("en"), icon: UsersRound },
    { label: "Leads", value: kpis.leads.toLocaleString("en"), icon: Inbox },
    {
      label: "Lead rate",
      value: kpis.leadRate.toLocaleString("en", { maximumFractionDigits: 2 }) + "%",
      icon: Percent,
    },
  ];
  return (
    <>
      <header className="o-heading">
        <div>
          <h1>Overview</h1>
          <p>Website traffic, recent work and enquiries.</p>
        </div>
        <TimeframeTabs active={period} basePath="/olympus" />
      </header>
      <div className="o-overview">
        <dl className="o-stats o-box">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label}>
              <dt>
                <Icon />
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <Card
          title="Traffic and enquiries"
          subtitle={`${TIMEFRAMES[period].label} · ${series.granularity === "day" ? "Daily" : "Weekly"} totals in UTC`}
        >
          <TrendChart points={series.points} granularity={series.granularity} />
        </Card>
        <section className="o-box o-recent">
          <div className="flex justify-between items-center">
            <h2>Recent projects</h2>
            <Link className="o-icon" href="/olympus/content/works" aria-label="All projects">
              <ArrowUpRight />
            </Link>
          </div>
          {projects.docs.map((project, i) => (
            <Link
              key={project.id}
              href={`/olympus/content/works?edit=${project.id}`}
              className="o-recent-row"
            >
              <img
                alt=""
                src={project.coverImage}
                width={78}
                height={48}
                loading={i < 2 ? "eager" : "lazy"}
              />
              <span className="min-w-0 flex-1">
                <strong className="block truncate">{project.client}</strong>
                <span className="block o-muted text-xs truncate">
                  {project.published ? project.title : "Hidden"}
                </span>
              </span>
              <ChevronRight />
            </Link>
          ))}
          {!projects.totalDocs && (
            <p className="o-muted py-5">Create a case study to start your portfolio.</p>
          )}
          <Link className="o-btn primary mt-4" href="/olympus/content/works?edit=new">
            <Plus />
            Add project
          </Link>
        </section>
        <Card title="Channels" subtitle="Visits and leads by last touch">
          <BarList
            data={channels.map((c) => ({ label: c.channel, value: c.visits, secondary: c.leads }))}
            valueLabel="Visits"
          />
        </Card>
        <section className="o-box o-recent">
          <div className="flex justify-between items-center">
            <h2>Latest leads</h2>
            <Link className="o-text" href="/olympus/leads">
              View all <ArrowUpRight />
            </Link>
          </div>
          {recent.docs.map((lead) => (
            <Link key={lead.id} className="o-recent-row" href={`/olympus/leads/${lead.id}`}>
              <span className="o-avatar">{lead.name.slice(0, 1)}</span>
              <span className="flex-1 min-w-0">
                <strong className="block truncate">{lead.name}</strong>
                <span className="block o-muted text-xs truncate">
                  {lead.notificationSent && lead.confirmationSent
                    ? lead.projectType || "Enquiry"
                    : "Email delivery failed"}
                </span>
              </span>
              <span className="capitalize text-xs o-muted">{lead.status}</span>
            </Link>
          ))}
          {!recent.totalDocs && (
            <p className="o-muted py-4">New contact form submissions will appear here.</p>
          )}
        </section>
        <Card title="Campaigns" subtitle="Tagged visits">
          <BarList
            data={campaigns.map((c) => ({ ...c, value: c.visits }))}
            valueLabel="Visits"
            emptyMessage="Use utm_campaign on your links to track a campaign."
          />
        </Card>
        <Card title="Countries" subtitle="Visitor locations from CDN headers">
          <BarList
            data={countries.map((c) => ({ ...c, value: c.visits }))}
            valueLabel="Visits"
            emptyMessage="No location data for this period."
          />
        </Card>
      </div>
      <p className="o-muted text-xs mt-5">
        Unique visitors is an estimate. Without analytics consent, a returning visitor is counted
        once per day. Lead rate is the percentage of visits that resulted in an enquiry.
      </p>
    </>
  );
}
