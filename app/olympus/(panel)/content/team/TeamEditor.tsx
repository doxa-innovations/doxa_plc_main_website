"use client";

import { useWatch } from "react-hook-form";
import { ArrowUpRight } from "lucide-react";
import { readStringList } from "@/collections/fields/stringList";
import type { TeamMember } from "@/payload-types";
import { CollectionView } from "../_components/CollectionView";
import { Field, Picture, Publication, Section, Toggle } from "../_components/Fields";
import { PillInput } from "../_components/PillInput";
import { ListInput } from "../_components/ListInput";
import { ImageUpload } from "../_components/ImageUpload";
import { isSiteImage, slugify } from "../schema";

function Profile() {
  const m = useWatch() as TeamMember;
  return (
    <>
      <div className="o-byline">
        <Picture
          src={isSiteImage(m.photo ?? "") ? m.photo : ""}
          alt={m.name || "?"}
          className="o-face"
        />
        <div>
          <h3>{m.name || "New member"}</h3>
          <p>{m.role}</p>
        </div>
      </div>
      <p>{m.bio}</p>
      <p className="o-preview-note">{readStringList(m.expertise).join(" · ")}</p>
      <div className="o-actions">
        {m.social?.map(
          (s, i) =>
            /^https?:\/\//i.test(s.href) && (
              <a key={i} href={s.href} className="o-text" target="_blank" rel="noopener">
                {s.label}
                <ArrowUpRight />
              </a>
            ),
        )}
      </div>
      <p>
        {m.founder ? "Founder" : "Team member"} · {m.published ? "Published" : "Hidden"}
      </p>
    </>
  );
}

function TeamSlug() {
  const name = useWatch({ name: "name" });
  return (
    <Field
      name="slug"
      label="Profile slug"
      optional
      wide
      hint="Generated from the name if left empty. Fixed after creation."
      placeholder={(slugify(name || "") || "team-member") + "…"}
    />
  );
}

export function TeamEditor({ members }: { members: TeamMember[] }) {
  return (
    <CollectionView
      rows={members}
      collection="team-members"
      title="Team"
      itemName="member"
      defaultView="list"
      description="Profiles on the About and Team pages."
      filters={[["founders", "Founders", (m) => !!m.founder]]}
      describe={(m) => ({
        name: m.name,
        summary: m.role,
        visual: <Picture src={m.photo} className="o-face" alt={m.name} />,
        detail: readStringList(m.expertise).slice(0, 3).join(" · "),
        search: m.bio + " " + readStringList(m.expertise).join(" "),
        meta: m.founder ? "Founder" : null,
      })}
      editor={(m) => ({
        defaults: {
          ...m,
          founder: !!m?.founder,
          published: m ? !!m.published : true,
          social: m?.social ?? [],
          expertise: m?.expertise ?? [],
        },
        tabs: [
          {
            key: "profile",
            label: "Profile",
            content: (
              <>
                <Section title="Profile">
                  <Field name="name" label="Name" />
                  <Field name="role" label="Role" />
                  <Field name="bio" label="Bio" rows={4} />
                  <PillInput name="expertise" label="Expertise" />
                  {m ? <Field name="slug" label="Profile slug" readOnly wide /> : <TeamSlug />}
                </Section>
                <Section title="Social links" hint="Links appear on founder profiles.">
                  <ListInput name="social" />
                </Section>
              </>
            ),
          },
        ],
        aside: (
          <>
            <ImageUpload name="photo" label="Portrait" />
            <Publication />
            <Toggle name="founder" label="Founder" hint="Place in the founders section." />
          </>
        ),
        preview: <Profile />,
      })}
    />
  );
}
