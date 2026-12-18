"use client";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  Compass,
  Globe2,
  Images,
  Inbox,
  Layers3,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Plus,
  Quote,
  Search,
  Sun,
  Tags,
  UsersRound,
} from "lucide-react";
import { logoutAction } from "../actions";
import { Busy, Modal } from "./_components/controls";

const pages = [
  { href: "/olympus", label: "Overview", icon: LayoutDashboard },
  { href: "/olympus/leads", label: "Leads", icon: Inbox },
  { href: "/olympus/content/works", label: "Works", icon: BriefcaseBusiness },
  { href: "/olympus/content/services", label: "Services", icon: Layers3 },
  { href: "/olympus/content/pricing", label: "Pricing", icon: Tags },
  { href: "/olympus/content/team", label: "Team", icon: UsersRound },
  { href: "/olympus/content/testimonials", label: "Testimonials", icon: Quote },
  { href: "/olympus/content/contact", label: "Contact", icon: MapPin },
  { href: "/olympus/content/media", label: "Media library", icon: Images },
];
const shortcuts = [
  ...pages,
  { href: "/olympus/content/works?edit=new", label: "Add project", icon: Plus },
  { href: "/olympus/content/team?edit=new", label: "Add team member", icon: Plus },
  { href: "/olympus/content/testimonials?edit=new", label: "Add testimonial", icon: Plus },
  { href: "/olympus/content/pricing?edit=new", label: "Add tier", icon: Plus },
  { href: "/olympus/content/pricing?section=extras&edit=new", label: "Add add-on", icon: Plus },
];

function SignOut() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="o-icon"
      aria-label="Sign out"
      title="Sign out"
    >
      {pending ? <Busy /> : <LogOut />}
    </button>
  );
}

function Finder({ close }: { close: () => void }) {
  const [query, setQuery] = useState("");
  const results = shortcuts.filter((s) =>
    s.label.toLowerCase().includes(query.toLowerCase().trim()),
  );
  return (
    <Modal title="Quick find" onClose={close} className="o-finder">
      <div
        className="o-scroll p-4"
        onKeyDown={(e) => {
          const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("input,a"));
          const i = items.indexOf(document.activeElement as HTMLElement);
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
          } else if (e.key === "Enter" && i === 0) items[1]?.click();
        }}
      >
        <label className="o-search">
          <Search />
          <input
            type="search"
            aria-label="Find a page or action"
            placeholder="Find a page or action…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            data-initial
          />
        </label>
        <nav className="mt-3">
          {results.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} onClick={close} className="o-navlink">
              <Icon />
              {label}
              <ChevronRight className="ml-auto" />
            </Link>
          ))}
        </nav>
        {!results.length && (
          <p className="o-muted p-3" role="status">
            No matches. Try “Works” or “Add”.
          </p>
        )}
      </div>
    </Modal>
  );
}

function toggleTheme() {
  const root = document.querySelector<HTMLElement>("[data-olympus]");
  if (!root) return;
  const theme = root.dataset.olympus === "light" ? "dark" : "light";
  root.dataset.olympus = theme;
  document.cookie = `olympus-theme=${theme}; path=/olympus; max-age=31536000; SameSite=Lax`;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#17161d" : "#f8f8fb");
}

export function OlympusNav({ name, email }: { name: string; email: string }) {
  const path = usePathname();
  const page = pages.find((p) => p.href === path) ?? pages[1];
  const [panel, setPanel] = useState<"nav" | "find" | null>(null);
  useEffect(() => {
    const open = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector('[role="dialog"]')
      ) {
        e.preventDefault();
        setPanel("find");
      }
    };
    window.addEventListener("keydown", open);
    return () => window.removeEventListener("keydown", open);
  }, []);
  const sidebar = (
    <>
      <button className="o-search o-quick" onClick={() => setPanel("find")}>
        <Search />
        Quick find<kbd>Ctrl K</kbd>
      </button>
      <nav aria-label="Website administration">
        {["Workspace", "Content"].map((heading, i) => (
          <div key={heading} className="o-navgroup">
            <p>{heading}</p>
            {(i ? pages.slice(2) : pages.slice(0, 2)).map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="o-navlink"
                onClick={() => setPanel(null)}
                aria-current={page.href === href ? "page" : undefined}
              >
                <Icon />
                {label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <form data-signout action={logoutAction} className="o-account">
        <span className="o-avatar" aria-hidden>
          {name
            .split(/\s+/)
            .slice(0, 2)
            .map((n) => n[0])
            .join("")
            .toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <strong className="block truncate">{name}</strong>
          <span className="block truncate o-muted text-xs">{email}</span>
        </div>
        <SignOut />
      </form>
    </>
  );
  return (
    <>
      <aside className="o-side">
        <Link href="/olympus" className="o-brand" translate="no">
          <img src="/logo.svg" alt="" width={33} height={33} />
          Olympus
        </Link>
        {sidebar}
      </aside>
      <header className="o-bar">
        <button
          className="o-icon o-mobile"
          aria-label="Open navigation"
          onClick={() => setPanel("nav")}
        >
          <Menu />
        </button>
        <Link href="/olympus" className="o-mobile o-wordmark" translate="no">
          <img src="/logo.svg" alt="" width={25} height={25} />
          Olympus
        </Link>
        <div className="o-crumb">
          <Compass />
          <span>{path.includes("content/") ? "Content" : "Workspace"}</span>
          <ChevronRight />
          <strong>{page.label}</strong>
          {path.startsWith("/olympus/leads/") && (
            <>
              <ChevronRight />
              Enquiry
            </>
          )}
        </div>
        <button
          className="o-icon o-mobile ml-auto"
          aria-label="Quick find"
          onClick={() => setPanel("find")}
        >
          <Search />
        </button>
        <button
          className="o-icon o-theme"
          aria-label="Switch light and dark theme"
          title="Switch theme"
          onClick={toggleTheme}
        >
          <Moon />
          <Sun />
        </button>
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="o-btn o-site"
          aria-label="View website"
        >
          <Globe2 />
          <span>View website</span>
          <ArrowUpRight />
        </a>
      </header>
      {panel === "nav" && (
        <Modal title="Olympus" className="o-navdrawer" onClose={() => setPanel(null)}>
          <div className="o-scroll">{sidebar}</div>
        </Modal>
      )}
      {panel === "find" && <Finder close={() => setPanel(null)} />}
    </>
  );
}
