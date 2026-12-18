"use client";
import { useState } from "react";
import { useController } from "react-hook-form";
import { X } from "lucide-react";

export function PillInput({ name, label }: { name: string; label: string }) {
  const {
    field: { value: rows, onChange },
  } = useController({ name });
  const [draft, setDraft] = useState("");
  const tags: { value: string }[] = rows ?? [];
  function commit(raw: string) {
    const next = [...tags];
    for (const item of raw.split(/[,\n]/)) {
      const value = item.trim();
      if (value && !next.some((t) => t.value.toLowerCase() === value.toLowerCase()))
        next.push({ value });
    }
    if (next.length !== tags.length) onChange(next);
    setDraft("");
  }
  return (
    <div className="o-field o-wide">
      <label htmlFor={name}>
        {label}
        <small>Optional</small>
      </label>
      <div className="o-tags">
        {tags.map(({ value }, i) => (
          <span key={i}>
            {value}
            <button
              type="button"
              aria-label={`Remove ${value}`}
              onClick={() => onChange(tags.filter((_, j) => i !== j))}
            >
              <X size={14} />
            </button>
          </span>
        ))}
        <input
          id={name}
          name={name}
          autoComplete="off"
          value={draft}
          placeholder="Add a tag…"
          onChange={(e) =>
            e.target.value.includes(",") ? commit(e.target.value) : setDraft(e.target.value)
          }
          onBlur={() => commit(draft)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              commit(draft);
            }
            if (e.key === "Backspace" && !draft) onChange(tags.slice(0, -1));
          }}
        />
      </div>
      <p className="o-hint">Press Enter or paste a comma-separated list.</p>
    </div>
  );
}
