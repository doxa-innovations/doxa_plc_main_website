"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

function ContactLink() {
  return (
    <div className="grid min-h-[50rem] place-items-center rounded-[1.6rem] border border-line bg-panel sm:min-h-[37rem]">
      <Link
        href="/contact"
        className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
      >
        Open the project enquiry form
      </Link>
    </div>
  );
}

const Wizard = dynamic(() => import("./LeadWizard").then((m) => m.LeadWizard), {
  loading: ContactLink,
});

// The form is several screens below the hero. Fetch its validator and form
// controls on approach, and keep the mounted wizard (and answers) while away.
export function DeferredLeadWizard(props: {
  turnstileSiteKey: string;
  fallbackEmail: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "900px 0px" },
    );
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);
  return <div ref={host}>{near ? <Wizard {...props} /> : <ContactLink />}</div>;
}
