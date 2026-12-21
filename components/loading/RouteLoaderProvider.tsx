"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { LoadingScreen, type LoaderState } from "./LoadingScreen";

/**
 * How long the curtain stays up on a CLICKED NAVIGATION once the destination
 * is ready. A deliberate beat: the destination is usually prefetched and
 * commits almost instantly, and a curtain that flashes for 80ms reads as a
 * glitch rather than a transition.
 */
const NAV_MIN_HOLD_MS = 260;

/** Backstop, so an abandoned navigation can never strand the curtain. */
const FAILSAFE_MS = 8000;

/** Ceiling the bar eases toward while still waiting — never 100%. */
const PENDING_CEILING = 0.9;

/**
 * Time constant for the bar's approach, derived from the navigation hold so
 * the two stay in step. Tuned to roughly half the hold: the bar is still
 * visibly travelling when the curtain lifts, rather than parking at the
 * ceiling and reading as stuck. Change NAV_MIN_HOLD_MS and this follows.
 */
const BAR_TAU_MS = NAV_MIN_HOLD_MS * 0.5;

type RouteLoaderContextValue = { start: () => void };

const RouteLoaderContext = createContext<RouteLoaderContextValue>({
  start: () => {},
});

/**
 * Opt a programmatic navigation into the curtain — e.g. a form that calls
 * `router.push()` on success. Link clicks are picked up automatically.
 */
export function useRouteLoader() {
  return useContext(RouteLoaderContext);
}

/**
 * Shows a branded curtain over public route changes.
 *
 * It observes navigation rather than intercepting it: the click listener
 * never calls preventDefault(), so next/link still owns prefetching, scroll
 * restoration and history. The curtain lifts when usePathname() reports the
 * new route has committed AND the minimum hold has elapsed — whichever is
 * later. That second condition is what makes it a real gate: on a
 * prefetched route the commit can be near-instant,
 * but a cold cache or slow network holds the curtain for as long as it takes.
 *
 * Back/forward deliberately does NOT trigger it (only clicks call start()).
 */
export function RouteLoaderProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [state, setState] = useState<LoaderState>("idle");

  const barRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<LoaderState>("idle");
  const prevPath = useRef(pathname);
  const startedAt = useRef(0);
  const target = useRef(PENDING_CEILING);
  const value = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failsafeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (failsafeTimer.current) clearTimeout(failsafeTimer.current);
    hideTimer.current = null;
    failsafeTimer.current = null;
  }, []);

  // stateRef mirrors `state` for the click handler and the pathname effect,
  // which both need the current value without re-subscribing. Kept in step
  // here rather than during render, where mutating a ref is not allowed.
  const transition = useCallback((next: LoaderState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const start = useCallback(() => {
    if (stateRef.current === "loading") return;
    clearTimers();
    startedAt.current = performance.now();
    value.current = 0;
    target.current = PENDING_CEILING;
    transition("loading");
    failsafeTimer.current = setTimeout(
      () => transition("idle"),
      FAILSAFE_MS,
    );
  }, [clearTimers, transition]);

  // Commit signal. usePathname() updates in the same commit that renders the
  // new page, so reaching here means the destination is genuinely on screen.
  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    if (stateRef.current !== "loading") return; // back/forward, or already idle

    clearTimers();
    target.current = 1;
    const elapsed = performance.now() - startedAt.current;
    hideTimer.current = setTimeout(
      () => transition("idle"),
      Math.max(0, NAV_MIN_HOLD_MS - elapsed),
    );
  }, [pathname, clearTimers, transition]);

  useEffect(() => clearTimers, [clearTimers]);

  // Progress. Written straight to the DOM so the bar runs at 60fps without
  // re-rendering the tree.
  useEffect(() => {
    if (state === "idle") return;

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      // Exponential approach weighted by real elapsed time, so a 120Hz display
      // fills at the same rate as a 60Hz one.
      const dt = last ? Math.min(now - last, 100) : 16.7;
      last = now;
      const k = 1 - Math.exp(-dt / BAR_TAU_MS);
      value.current += (target.current - value.current) * k;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${value.current})`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [state]);

  // Lock scrolling and keep focus out of the covered page.
  useEffect(() => {
    const locked = state !== "idle";
    document.documentElement.classList.toggle("route-loading", locked);

    const main = document.querySelector("main");
    if (main) {
      if (locked) main.setAttribute("inert", "");
      else main.removeAttribute("inert");
    }

    return () => {
      document.documentElement.classList.remove("route-loading");
      document.querySelector("main")?.removeAttribute("inert");
    };
  }, [state]);

  // Capture phase so we see the click before next/link handles it. We never
  // preventDefault — the router still performs the navigation itself.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return; // new tab / new window / download
      }

      const anchor = (event.target as Element | null)?.closest?.<HTMLAnchorElement>(
        "a[href]",
      );
      if (!anchor) return;
      if (anchor.dataset.noTransition !== undefined) return;
      if (anchor.hasAttribute("download")) return;

      const anchorTarget = anchor.getAttribute("target");
      if (anchorTarget && anchorTarget !== "_self") return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      // Skips mailto:/tel: (opaque origin) and anything off-site.
      if (url.origin !== window.location.origin) return;
      // The admin panel has its own layout tree and is explicitly excluded.
      if (
        url.pathname.startsWith("/olympus") ||
        url.pathname.startsWith("/api")
      ) {
        return;
      }
      // In-page #hash links and links to the page you're already on.
      if (url.pathname === window.location.pathname) {
        return;
      }

      start();
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [start]);

  return (
    <RouteLoaderContext.Provider value={{ start }}>
      {/* Let the server HTML paint immediately on first load. */}
      <LoadingScreen state={state} barRef={barRef} />
      {children}
    </RouteLoaderContext.Provider>
  );
}
