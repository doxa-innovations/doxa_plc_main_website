import { cookies } from "next/headers";
import type { Viewport } from "next";
import "./olympus.css";

export const viewport: Viewport = { themeColor: "#f8f8fb" };

export default async function OlympusRoot({ children }: { children: React.ReactNode }) {
  const dark = (await cookies()).get("olympus-theme")?.value === "dark";
  return (
    <div className="olympus" data-olympus={dark ? "dark" : "light"}>
      {children}
    </div>
  );
}
