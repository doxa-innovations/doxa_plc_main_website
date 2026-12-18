"use client";
import { useWatch } from "react-hook-form";
import type { Service } from "@/payload-types";
import { ServiceIcon } from "@/components/Icon";
import { readStringList } from "@/collections/fields/stringList";
import { CollectionView } from "../_components/CollectionView";
import { Choice, Field, Section, Toggle } from "../_components/Fields";
import { ListInput } from "../_components/ListInput";
import { PillInput } from "../_components/PillInput";

function amount(n?: number | null) {
  return n == null || String(n) === "" ? "…" : Number(n).toLocaleString("en-US");
}

function prices(s: Service) {
  return `$${amount(s.amountUsd)}${s.billing === "monthly" ? "/mo" : ""} · ${s.etbMode === "custom" ? "Custom in Ethiopia" : "ETB " + amount(s.amountEtb)}`;
}

function ServicePrices() {
  const s = useWatch() as Service;
  return (
    <Section title="Pricing" hint={prices(s)}>
      <Field name="amountUsd" label="Starting price (USD)" type="number" wide />
      <Choice
        label="Billing"
        name="billing"
        options={[
          ["project", "Per project"],
          ["monthly", "Monthly retainer"],
        ]}
      />
      <Choice
        label="Ethiopian price"
        name="etbMode"
        options={[
          ["amount", "Starting amount"],
          ["custom", "Custom quote"],
        ]}
      />
      {s.etbMode !== "custom" && (
        <Field name="amountEtb" label="Starting price (ETB)" type="number" wide />
      )}
    </Section>
  );
}
function Preview() {
  const s = useWatch() as Service;
  return (
    <>
      <ServiceIcon name={s.icon} className="size-8 text-brand" />
      <h3>{s.name}</h3>
      <p>{s.summary}</p>
      <p>{s.description}</p>
      <h3>Best for</h3>
      <p>{s.forWhom}</p>
      <h3>What you get</h3>
      <ul>
        {readStringList(s.deliverables).map((v, i) => (
          <li key={i}>{v}</li>
        ))}
      </ul>
      <h3>Tech stack</h3>
      <p>{readStringList(s.techStack).join(", ")}</p>
      <h3>{prices(s)}</h3>
      <p>
        {s.timeline} · {s.showInFooter ? "Listed in footer" : "Hidden from footer"}
      </p>
      <a className="o-text" href={`/services#${s.slug}`} target="_blank" rel="noopener">
        /services#{s.slug}
      </a>
    </>
  );
}
export function ServicesEditor({ services }: { services: Service[] }) {
  return (
    <CollectionView
      title="Services"
      itemName="service"
      collection="services"
      rows={services}
      description="Edit descriptions, deliverables and rates. Each service has a fixed illustration and web address."
      describe={(s) => ({
        name: s.name,
        summary: s.summary,
        visual: (
          <span className="o-service">
            <ServiceIcon name={s.icon} />
          </span>
        ),
        detail: prices(s),
        meta: (
          <>
            {s.timeline}
            {!s.showInFooter ? " · Hidden from footer" : ""}
          </>
        ),
      })}
      editor={(s) => ({
        defaults: {
          ...s,
          showInFooter: !!s?.showInFooter,
          techStack: s?.techStack ?? [],
          deliverables: s?.deliverables ?? [],
        },
        tabs: [
          {
            key: "details",
            label: "Details",
            content: (
              <Section title="Service details" hint={`/services#${s?.slug}`}>
                <Field name="name" label="Name" />
                <Field name="timeline" label="Timeline" placeholder="3 to 6 weeks…" />
                <Field name="summary" label="Summary" rows={2} />
                <Field name="description" label="Description" rows={4} />
                <Field name="forWhom" label="Best for" rows={2} />
                <Toggle name="showInFooter" label="Show in footer" />
              </Section>
            ),
          },
          {
            key: "deliverables",
            label: "Deliverables",
            content: (
              <Section title="What you get">
                <ListInput name="deliverables" />
                <PillInput name="techStack" label="Tech stack" />
              </Section>
            ),
          },
          { key: "pricing", label: "Pricing", content: <ServicePrices /> },
        ],
        preview: <Preview />,
      })}
    />
  );
}
