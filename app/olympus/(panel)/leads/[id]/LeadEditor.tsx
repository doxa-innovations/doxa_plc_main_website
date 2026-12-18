"use client";

import type { Lead } from "@/payload-types";
import { InlineEditor } from "../../content/_components/EditorShell";
import { Field } from "../../content/_components/Fields";
import { stages } from "../../content/schema";

export function LeadEditor({ id, status, notes }: Pick<Lead, "id" | "status" | "notes">) {
  return (
    <InlineEditor
      id={id}
      collection="leads"
      defaults={{ status: status || "new", notes: notes ?? "" }}
      label="Save follow-up"
    >
      <div className="o-fields">
        <Field
          label="Status"
          name="status"
          options={stages.map((s) => [s, s[0].toUpperCase() + s.slice(1)])}
        />
        <Field
          label="Private notes"
          name="notes"
          rows={3}
          optional
          hint="Only visible to signed-in admins."
        />
      </div>
    </InlineEditor>
  );
}
