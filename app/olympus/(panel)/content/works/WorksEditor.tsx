"use client";

import type { Country } from "@/lib/countries";
import { useWatch } from "react-hook-form";
import { ArrowUpRight, Star } from "lucide-react";
import { readStringList } from "@/collections/fields/stringList";
import type { Project } from "@/payload-types";
import { CollectionView } from "../_components/CollectionView";
import { Choice, Field, Section, Toggle, Publication, Picture } from "../_components/Fields";
import { CountrySelect } from "../_components/CountrySelect";
import { ImageUpload } from "../_components/ImageUpload";
import { ListInput } from "../_components/ListInput";
import { PillInput } from "../_components/PillInput";
import { isSiteImage, slugify } from "../schema";

function Permalink({ existing }: { existing?: string }) {
  const [client, title] = useWatch({ name: ["client", "title"] });
  const suggested = slugify([client, title].filter(Boolean).join(" ")) || "project-name";
  return existing ? (
    <div className="o-wide o-permalink">
      <span>Permanent address</span>
      <code>/works/{existing}</code>
    </div>
  ) : (
    <Field
      wide
      name="slug"
      label="URL slug"
      placeholder={suggested + "…"}
      optional
      hint={`Leave blank to generate /works/${suggested}. This address is fixed after creation.`}
    />
  );
}

function ProjectPreview({ mini = false }: { mini?: boolean }) {
  const p = useWatch() as Project;
  return (
    <div className={mini ? "o-mini" : ""}>
      <Picture
        src={isSiteImage(p.coverImage ?? "") ? p.coverImage : ""}
        className="o-cover"
        priority
      />
      <div className="o-byline">
        {isSiteImage(p.logo ?? "") && <Picture src={p.logo} className="o-mark" priority />}
        <div className="min-w-0">
          <h3>{p.client || "Project name"}</h3>
          <p className="o-muted">{p.title || "Project title"}</p>
        </div>
      </div>
      <p>{p.summary}</p>
      {mini ? (
        <div className="o-preview-note">
          {p.ownProduct ? "Our own products" : "Client work"} ·{" "}
          {p.status === "live" ? "Live" : "In development"}
        </div>
      ) : (
        <>
          <p className="o-preview-note">
            {[
              p.industry,
              p.country,
              p.status === "live" ? "Live" : "In development",
              p.ownProduct ? "Doxa product" : "Client work",
              p.featured ? "Featured" : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <h3>The need</h3>
          <p>{p.problem}</p>
          {!!p.approach?.length && (
            <>
              <h3>How we approached it</h3>
              <ol className="o-steps-read">
                {p.approach.map((s, i) => (
                  <li key={i}>
                    <span className="o-node">{i + 1}</span>
                    <div>
                      <strong>{s.title}</strong>
                      <p>{s.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}
          <h3>The solution</h3>
          <p>{p.whatWeBuilt}</p>
          {!!p.techStack?.length && (
            <>
              <h3>Tech stack</h3>
              <p>{readStringList(p.techStack).join(" · ")}</p>
            </>
          )}
          {p.testimonial?.quote && (
            <blockquote>
              “{p.testimonial.quote}”
              <footer>{[p.testimonial.name, p.testimonial.role].filter(Boolean).join(", ")}</footer>
            </blockquote>
          )}
          <div className="o-actions mt-6">
            {p.published && p.id && (
              <a className="o-btn" href={`/works/${p.slug}`} target="_blank" rel="noopener">
                Saved page <ArrowUpRight />
              </a>
            )}
            {p.liveUrl && /^https?:\/\//i.test(p.liveUrl) && (
              <a className="o-btn" target="_blank" rel="noopener" href={p.liveUrl}>
                Live site <ArrowUpRight />
              </a>
            )}
            {p.recommendationUrl && /^https?:\/\//i.test(p.recommendationUrl) && (
              <a className="o-btn" target="_blank" rel="noopener" href={p.recommendationUrl}>
                Recommendation <ArrowUpRight />
              </a>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function WorksEditor({
  projects,
  countries,
}: {
  countries: Country[];
  projects: Project[];
}) {
  return (
    <CollectionView
      rows={projects}
      collection="projects"
      title="Works"
      itemName="project"
      description="Client projects and Doxa’s own products."
      filters={[
        ["clients", "Client work", (p) => !p.ownProduct],
        ["products", "Doxa products", (p) => !!p.ownProduct],
        ["featured", "Featured", (p) => !!p.featured],
      ]}
      describe={(p) => ({
        name: p.client,
        summary: p.title,
        search: [p.slug, p.industry, p.country, p.summary, ...readStringList(p.techStack)].join(
          " ",
        ),
        visual: <Picture src={p.coverImage} alt={p.client} className="o-cover" />,
        detail: (
          <>
            {p.ownProduct ? "Doxa product" : p.country}
            {p.status !== "live" && " · In development"}
            {p.featured && (
              <span className="o-feature">
                <Star size={14} fill="currentColor" />
                Featured
              </span>
            )}
          </>
        ),
        meta: (
          <span className="o-count">
            {p.approach?.length ?? 0} {p.approach?.length === 1 ? "step" : "steps"}
          </span>
        ),
      })}
      editor={(p) => ({
        defaults: {
          ...p,
          published: p ? p.published === true : true,
          featured: !!p?.featured,
          ownProduct: !!p?.ownProduct,
          status: p?.status ?? "live",
          approach: p?.approach ?? [],
          techStack: p?.techStack ?? [],
          country: p?.country ?? "",
          countryCode: p?.countryCode ?? "",
          testimonial: p?.testimonial ?? {},
        },
        tabs: [
          {
            key: "details",
            label: "Details",
            content: (
              <>
                <Section title="Project details">
                  <Field label="Client or product" name="client" placeholder="Waga Wallet…" />
                  <Field label="Title" name="title" placeholder="Personal money tracker…" />
                  <CountrySelect countries={countries} />
                  <Field label="Industry" name="industry" placeholder="Personal finance…" />
                  <Field
                    label="Summary"
                    name="summary"
                    rows={3}
                    hint="Shown on the project card and in search results."
                  />
                  <Permalink existing={p?.slug} />
                </Section>
                <Section title="Launch">
                  <Choice
                    name="status"
                    label="Product status"
                    options={[
                      ["live", "Live"],
                      ["in-development", "In development"],
                    ]}
                  />
                  <Field
                    name="liveUrl"
                    type="url"
                    label="Live URL"
                    placeholder="https://…"
                    wide
                    optional
                  />
                </Section>
              </>
            ),
          },
          {
            key: "approach",
            label: "Approach",
            content: (
              <>
                <Section title="The need">
                  <Field name="problem" label="What problem did you set out to solve?" rows={3} />
                </Section>
                <Section
                  title="How we approached it"
                  hint="Drag steps to reorder them, or use the arrows."
                >
                  <ListInput name="approach" />
                </Section>
                <Section title="The solution">
                  <Field name="whatWeBuilt" label="What did you build?" rows={4} />
                  <PillInput label="Tech stack" name="techStack" />
                </Section>
              </>
            ),
          },
          {
            key: "media",
            label: "Images",
            content: (
              <Section
                title="Project images"
                hint="Upload a file, reuse an image or paste its CDN address."
              >
                <ImageUpload label="Cover image" name="coverImage" />
                <ImageUpload label="Client or product logo" name="logo" />
              </Section>
            ),
          },
          {
            key: "proof",
            label: "Proof",
            content: (
              <Section title="Client feedback">
                <Field
                  name="recommendationUrl"
                  label="Recommendation letter URL"
                  type="url"
                  wide
                  optional
                  placeholder="https://…"
                  hint="Leave empty to use the shared recommendations folder."
                />
                <Field
                  name="testimonial.quote"
                  label="Testimonial quote"
                  rows={4}
                  optional
                  hint="A quote also adds a review to the page’s search data."
                />
                <Field name="testimonial.name" label="Author" optional />
                <Field name="testimonial.role" label="Role and company" optional />
              </Section>
            ),
          },
        ],
        aside: (
          <>
            <h3>Card preview</h3>
            <ProjectPreview mini />
            <Publication />
            <Toggle name="ownProduct" label="Doxa product" hint="List under Our own products." />
            <Toggle name="featured" label="Featured" hint="Include on the home page." />
          </>
        ),
        preview: <ProjectPreview />,
      })}
    />
  );
}
