"use client";

import { useSearchParams } from "next/navigation";
import { useWatch } from "react-hook-form";
import { Check, Star } from "lucide-react";
import type { PricingTier, AddOn } from "@/payload-types";
import { readStringList } from "@/collections/fields/stringList";
import { Choice, Field, Publication, Section, Toggle } from "../_components/Fields";
import { ListInput } from "../_components/ListInput";
import { CollectionView } from "../_components/CollectionView";
import { updateQuery } from "../../_components/controls";

const amount = (n?: number | null) =>
  n == null || String(n) === "" ? "…" : Number(n).toLocaleString("en-US");
function tierPrice(t: PricingTier) {
  return t.mode === "quote" ? "On request" : `$${amount(t.amountUsd)} · ETB ${amount(t.amountEtb)}`;
}
function addOnPrice(a: AddOn) {
  return `$${amount(a.amountUsd)}${a.interval === "month" ? "/mo" : " one time"}`;
}

function Costs() {
  const t = useWatch() as PricingTier;
  return (
    <Section title="Pricing" hint={tierPrice(t)}>
      <Choice
        name="mode"
        label="Pricing mode"
        options={[
          ["from", "Starting price"],
          ["quote", "Quote only"],
        ]}
      />
      {t.mode === "from" ? (
        <>
          <Field name="amountUsd" label="Price (USD)" type="number" />
          <Field name="amountEtb" label="Price (ETB)" type="number" />
        </>
      ) : (
        <p className="o-hint o-wide">
          Visitors can book a call for a quote. Saving clears both amounts.
        </p>
      )}
      <Toggle
        name="highlighted"
        label="Most popular"
        hint="Highlight this plan on the pricing page."
      />
      <Publication />
    </Section>
  );
}

function Preview({ extra = false }: { extra?: boolean }) {
  const value = useWatch();
  if (extra)
    return (
      <>
        <h3>{value.name}</h3>
        <p>{addOnPrice(value as AddOn)}</p>
        <p>{value.detail}</p>
      </>
    );
  const t = value as PricingTier;
  return (
    <>
      {t.highlighted && (
        <span className="o-feature">
          <Star size={16} />
          Most popular
        </span>
      )}
      <h3>{t.name}</h3>
      <p>{t.bestFor}</p>
      <h3>{tierPrice(t)}</h3>
      <p>
        {t.timeline} · {t.payment}
      </p>
      <ul>
        {readStringList(t.includes).map((v, i) => (
          <li key={i}>{v}</li>
        ))}
      </ul>
    </>
  );
}
export function PricingEditor({ tiers, addOns }: { tiers: PricingTier[]; addOns: AddOn[] }) {
  const extras = useSearchParams().get("section") === "extras";
  function select(section: string | null) {
    updateQuery(
      {
        section,
        view: null,
        filter: null,
        page: null,
        q: null,
        edit: null,
        tab: null,
        preview: null,
      },
      true,
    );
  }
  const tabs = (
    <nav className="o-tabs mb-5" aria-label="Pricing section">
      <button aria-current={!extras ? "page" : undefined} onClick={() => select(null)}>
        Tiers ({tiers.length})
      </button>
      <button aria-current={extras ? "page" : undefined} onClick={() => select("extras")}>
        Add-ons ({addOns.length})
      </button>
    </nav>
  );
  return extras ? (
    <CollectionView
      key="extras"
      rows={addOns}
      collection="add-ons"
      itemName="add-on"
      title="Pricing"
      description="Optional extras are shown to visitors outside Ethiopia."
      extra={tabs}
      defaultView="list"
      describe={(a) => ({ name: a.name, summary: a.detail, detail: addOnPrice(a) })}
      editor={(a) => ({
        defaults: { ...a, interval: a?.interval ?? "month", published: a ? !!a.published : true },
        tabs: [
          {
            key: "details",
            label: "Details",
            content: (
              <Section title="Add-on">
                <Field name="name" label="Name" />
                <Field name="amountUsd" label="Price (USD)" type="number" />
                <Choice
                  name="interval"
                  label="Billing"
                  options={[
                    ["month", "Per month"],
                    ["once", "One time"],
                  ]}
                />
                <Field name="detail" label="Description" rows={3} />
                <Publication />
              </Section>
            ),
          },
        ],
        preview: <Preview extra />,
      })}
    />
  ) : (
    <CollectionView
      key="tiers"
      rows={tiers}
      collection="pricing-tiers"
      title="Pricing"
      itemName="tier"
      description="Manage packages and starting prices in dollars and birr."
      extra={tabs}
      describe={(t) => ({
        name: t.name,
        summary: t.bestFor,
        detail: (
          <>
            <strong className="block mb-3">{tierPrice(t)}</strong>
            {readStringList(t.includes).map((v, i) => (
              <div className="flex items-start gap-2 my-2" key={i}>
                <Check className="text-brand mt-0.5" />
                {v}
              </div>
            ))}
          </>
        ),
        meta: t.highlighted ? (
          <span className="o-feature">
            <Star size={14} />
            Most popular
          </span>
        ) : null,
      })}
      editor={(t) => ({
        defaults: {
          ...t,
          includes: t?.includes ?? [],
          mode: t?.mode ?? "from",
          highlighted: !!t?.highlighted,
          published: t ? !!t.published : true,
        },
        tabs: [
          {
            key: "details",
            label: "Details",
            content: (
              <>
                <Section title="Package details">
                  <Field name="name" label="Name" wide />
                  <Field name="bestFor" label="Best for" rows={2} />
                  <Field name="timeline" label="Timeline" />
                  <Field name="payment" label="Payment" placeholder="30 / 40 / 30 milestones…" />
                </Section>
                <Section title="What’s included">
                  <ListInput name="includes" />
                </Section>
              </>
            ),
          },
        ],
        aside: <Costs />,
        preview: <Preview />,
      })}
    />
  );
}
