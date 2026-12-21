import { Container } from "./Container";
import { GridField, FrameMarks } from "@/components/visual/Decor";

/**
 * Inner-page header on the dark canvas: clears the floating navbar, adds a
 * violet glow, and rises into place on first paint.
 *
 * The entrance is the `.ph-rise` CSS animation (globals.css) rather than
 * motion, which keeps this a server component — no client bundle, nothing to
 * hydrate, and no risk of the server/client variant mismatch that a
 * `useReducedMotion()` branch introduces.
 */
export function PageHeader({
  title,
  lead,
}: {
  title: string;
  lead?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line pb-14 pt-32 sm:pb-20 sm:pt-36">
      <GridField />
      <FrameMarks variant="plus" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 size-[44rem] -translate-x-1/2 rounded-full bg-pj-primary/15 blur-[120px]"
      />
      {/* Centered on mobile, left-aligned from sm up. */}
      <Container className="relative text-center sm:text-left">
        <h1 className="ph-rise mx-auto max-w-3xl text-balance font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:mx-0 sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {lead && (
          <p className="ph-rise mx-auto mt-5 max-w-2xl text-pretty text-lg text-ink-muted [--ph-delay:90ms] sm:mx-0">
            {lead}
          </p>
        )}
      </Container>
    </section>
  );
}
