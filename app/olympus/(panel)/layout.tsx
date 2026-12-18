import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { OlympusNav } from "./OlympusNav";

export const metadata: Metadata = {
  title: { default: "Overview · Olympus", template: "%s · Olympus" },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default async function OlympusLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="o-shell">
      <a className="o-skip" href="#workspace">
        Skip to content
      </a>
      <OlympusNav name={user.name || user.email} email={user.email} />
      <main id="workspace" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
