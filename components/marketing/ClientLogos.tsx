import { getImageProps } from "next/image";
import { Container } from "@/components/layout/Container";

const CDN = "https://cdn.doxaplc.com/doxa-public";

/**
 * Display height of a mark, in pixels — `h-9` below. The raster logos are
 * requested at 2x this and no larger.
 */
const LOGO_H = 36;
const LOGO_W = 160; // matches max-w-[160px]

/**
 * Real client/project marks, normalized to uniform white silhouettes for a
 * cohesive dark logo wall (the standard premium "trusted by" treatment).
 *
 * `vector` splits the list for a reason. The rasters go through next/image,
 * because the originals on the CDN are full-size PNGs — maor.png alone is
 * 252 KiB and classic_logo.png 208 KiB — and every one of them was being
 * shipped at full resolution to be drawn 36 pixels tall. That single wall
 * accounted for most of the "improve image delivery" saving PageSpeed
 * reports. next/image resizes and re-encodes them to WebP.
 *
 * The SVGs stay plain <img>: they are already resolution-independent, and
 * routing them through the optimizer would need `dangerouslyAllowSVG`, which
 * turns the image endpoint into a proxy for arbitrary SVG — not a trade worth
 * making for two files.
 */
const LOGOS = [
  { src: `${CDN}/kla.svg`, alt: "KLA Construction Equipment", vector: true },
  { src: `${CDN}/ZOA.svg`, alt: "ZOA International", vector: true },
  { src: `${CDN}/myseed.png`, alt: "MySeed", vector: false },
  { src: `${CDN}/classic_logo.png`, alt: "Classic Noodle", vector: false },
  { src: `${CDN}/Zoe.png`, alt: "Zoe Delivery", vector: false },
  { src: `${CDN}/yenetaMaster.png`, alt: "Yeneta Master", vector: false },
  { src: `${CDN}/lce.png`, alt: "Lutheran Church of Ethiopia", vector: false },
  { src: `${CDN}/maor.png`, alt: "Maor Lutheran Seminary", vector: false },
];

/** Auto-scrolling wall of real client logos; pauses on hover, motion-safe. */
export function ClientLogos() {
  // Static images need no client state. Keep Next's responsive sources and
  // native lazy loading, including on the second copy of the scrolling strip.
  const images = LOGOS.map(
    ({ src, alt, vector }) =>
      getImageProps({
        src,
        alt,
        width: LOGO_W,
        height: LOGO_H,
        sizes: `${LOGO_W}px`,
        unoptimized: vector,
        loading: "lazy",
        fetchPriority: "low",
        className: "h-9 w-auto max-w-[160px] object-contain",
      }).props,
  );
  const track = [...images, ...images];
  return (
    <section className="border-y border-line bg-deep py-12">
      <Container>
        <p className="text-center text-sm text-ink-muted">
          Trusted by clients across the US, the Netherlands, and East Africa
        </p>
        <div className="group relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <ul className="flex w-max animate-marquee items-center gap-16 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
            {track.map((logo, i) => (
              <li
                key={`${logo.alt}-${i}`}
                aria-hidden={i >= images.length}
                className="flex h-12 shrink-0 items-center"
              >
                <img {...logo} alt={logo.alt} />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
