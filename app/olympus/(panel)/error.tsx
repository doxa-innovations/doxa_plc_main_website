"use client";
import Link from "next/link";
export default function PanelError({ retry }: { retry: () => void }) {
  return (
    <div className="o-empty">
      <h1>Couldn’t load this page</h1>
      <p className="my-4">Try again or return to the overview.</p>
      <div className="o-actions justify-center">
        <Link href="/olympus" className="o-btn">
          Overview
        </Link>
        <button className="o-btn primary" onClick={retry}>
          Try again
        </button>
      </div>
    </div>
  );
}
