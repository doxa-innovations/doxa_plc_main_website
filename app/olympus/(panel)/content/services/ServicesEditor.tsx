"use client";
import { ArrowUp, ArrowDown, Check, Plus } from "lucide-react";
import { useController, useWatch } from "react-hook-form";
import type { Project, Service } from "@/payload-types";
import { ServiceIcon } from "@/components/Icon";
import { readStringList } from "@/collections/fields/stringList";
import { CollectionView } from "../_components/CollectionView";
import { Choice, Field, Section, Toggle } from "../_components/Fields";
import { ListInput } from "../_components/ListInput";
import { PillInput } from "../_components/PillInput";

function amount(n?: number | null) {
  return n == null || String(n) === ""
    ? "…"
    : Number(n).toLocaleString("en-US");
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
        <Field
          name="amountEtb"
          label="Starting price (ETB)"
          type="number"
          wide
        />
      )}
    </Section>
  );
}
type Work = Pick<
  Project,
  "id" | "client" | "title" | "published" | "coverImage"
>;

function projectIds(s?: Service | null) {
  return (s?.examples ?? []).map((p) => (typeof p === "number" ? p : p.id));
}

function WorkPicker({ projects }: { projects: Work[] }) {
  const { field, fieldState } = useController<{ examples: number[] }, "examples">({
    name: "examples",
  });
  const ids = field.value;
  const ordered = ids.flatMap((id) => projects.find((p) => p.id === id) ?? []);
  const remaining = projects.filter((p) => !ids.includes(p.id));

  function move(index: number, offset: number) {
    const next = [...ids];
    next.splice(index + offset, 0, ...next.splice(index, 1));
    field.onChange(next);
  }

  return (
    <Section
      title="Related work"
      hint="Choose case studies in display order. The first published project leads the page. Each project links back to this service."
    >
      <div className="o-wide grid gap-2">
        {fieldState.error && (
          <p className="o-error" role="alert">
            {fieldState.error.message}
          </p>
        )}
        {!projects.length && <p>Add your first project in Works.</p>}
        {[...ordered, ...remaining].map((project, i) => {
          const selected = ids.includes(project.id);
          return (
            <div key={project.id} className="flex items-center gap-1">
              <button
                type="button"
                ref={i === 0 ? field.ref : undefined}
                aria-pressed={selected}
                className="flex min-h-14 flex-1 min-w-0 items-center gap-3 rounded-xl border border-line p-2 text-left hover:border-brand aria-pressed:border-brand aria-pressed:bg-pj-primary/10"
                onClick={() =>
                  field.onChange(
                    selected
                      ? ids.filter((id) => id !== project.id)
                      : [...ids, project.id],
                  )
                }
              >
                <img
                  src={project.coverImage}
                  alt=""
                  loading="lazy"
                  className="hidden h-10 w-16 rounded-md object-cover sm:block"
                />
                <span className="min-w-0 flex-1">
                  <strong className="block text-sm">
                    {selected && i + 1 + ". "}
                    {project.client}
                  </strong>
                  <span className="o-hint">
                    {project.published ? project.title : "Hidden from the site"}
                  </span>
                </span>
                {selected ? (
                  <Check className="size-4 shrink-0 text-brand" aria-hidden />
                ) : (
                  <Plus className="size-4 shrink-0" aria-hidden />
                )}
              </button>
              {selected && (
                <>
                  <button
                    type="button"
                    className="o-icon min-h-11 min-w-11"
                    aria-label={"Move " + project.client + " up"}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp aria-hidden />
                  </button>
                  <button
                    type="button"
                    className="o-icon min-h-11 min-w-11"
                    aria-label={"Move " + project.client + " down"}
                    disabled={i === ordered.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown aria-hidden />
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function Preview({ projects }: { projects: Work[] }) {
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
        {s.timeline} ·{" "}
        {s.showInFooter ? "Listed in footer" : "Hidden from footer"}
      </p>
      <h3>Related work</h3>
      <ol>
        {projectIds(s).map((id) => {
          const work = projects.find((p) => p.id === id);
          return work ? (
            <li key={id}>
              {work.client}
              {!work.published && " (hidden)"}
            </li>
          ) : null;
        })}
      </ol>
      <a
        className="o-text"
        href={`/services/${s.slug}`}
        target="_blank"
        rel="noopener"
      >
        /services/{s.slug}
      </a>
    </>
  );
}
export function ServicesEditor({
  services,
  projects,
}: {
  services: Service[];
  projects: Work[];
}) {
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
          examples: projectIds(s),
          techStack: s?.techStack ?? [],
          deliverables: s?.deliverables ?? [],
        },
        tabs: [
          {
            key: "details",
            label: "Details",
            content: (
              <Section title="Service details" hint={`/services/${s?.slug}`}>
                <Field name="name" label="Name" />
                <Field
                  name="timeline"
                  label="Timeline"
                  placeholder="3 to 6 weeks…"
                />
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
          {
            key: "work",
            label: "Related work",
            content: <WorkPicker projects={projects} />,
          },
          { key: "pricing", label: "Pricing", content: <ServicePrices /> },
        ],
        preview: <Preview projects={projects} />,
      })}
    />
  );
}
