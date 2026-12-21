import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getServices } from "@/lib/content";
import { SHARE_SIZE } from "@/lib/metadata";
import { SITE } from "@/content/site";

export const dynamic = "force-dynamic";

const artwork = Promise.all([
  readFile(join(process.cwd(), "public/logo.svg")),
  readFile(join(process.cwd(), "app/fonts/Georama-Regular.ttf")),
  readFile(join(process.cwd(), "app/fonts/Georama-Bold.ttf")),
]);

function compact(text: string, limit: number) {
  if (text.length <= limit) return text;
  return text.slice(0, limit - 1).replace(/\s+\S*$/, "") + "…";
}

export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const service = (await getServices()).find((s) => s.slug === slug);
  if (!service) return new Response(null, { status: 404 });
  const [logo, regular, bold] = await artwork;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#170630",
        color: "#faf7ff",
        padding: "64px 72px",
        flexDirection: "column",
        justifyContent: "space-between",
        fontFamily: "Georama",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          fontWeight: 700,
          fontSize: 36,
          letterSpacing: -1,
        }}
      >
        {SITE.name}
      </div>
      <div style={{ display: "flex", flexDirection: "column", width: 678 }}>
        <div
          style={{
            fontSize: service.name.length > 28 ? 58 : 76,
            letterSpacing: -3,
            fontWeight: 700,
            lineHeight: 1.04,
          }}
        >
          {compact(service.name, 48)}
        </div>
        <div
          style={{
            fontSize: 30,
            lineHeight: 1.35,
            marginTop: 24,
            color: "#e3d5f8",
          }}
        >
          {compact(service.summary, 132)}
        </div>
      </div>
      <div style={{ fontSize: 26, color: "#cfb4f3" }}>doxaplc.com/services</div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 0,
          right: -96,
          width: 590,
          height: 630,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {[457, 384, 314].map((size) => (
          <div
            key={size}
            style={{
              position: "absolute",
              width: size,
              height: size,
              borderRadius: "50%",
              border: "2px solid #513779",
            }}
          />
        ))}
        <div
          style={{
            display: "flex",
            width: 254,
            height: 254,
            borderRadius: "50%",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(145deg,#ffffff,#dfc9fa)",
            border: "2px solid #c39ae9",
          }}
        >
          <img
            src={"data:image/svg+xml;base64," + logo.toString("base64")}
            width={185}
            height={185}
            alt=""
          />
        </div>
      </div>
    </div>,
    {
      ...SHARE_SIZE,
      fonts: [
        { name: "Georama", data: regular, weight: 400 },
        { name: "Georama", data: bold, weight: 700 },
      ],
      headers: {
        "Cache-Control": "public, max-age=3600",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}
