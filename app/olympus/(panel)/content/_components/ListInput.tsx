"use client";

import { useState, type ReactNode } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { ChevronDown, Copy, Link2, Plus, Trash2 } from "lucide-react";
import { Field, useError } from "./Fields";
import { Sortable } from "./Sortable";

const kinds = {
  approach: { item: "step", empty: { title: "", description: "" }, first: "title" },
  social: { item: "link", empty: { label: "", href: "" }, first: "label" },
  deliverables: { item: "deliverable", empty: { value: "" }, first: "value" },
  includes: { item: "feature", empty: { value: "" }, first: "value" },
};

export function ListInput({ name }: { name: keyof typeof kinds }) {
  const { register, getValues } = useFormContext();
  const { fields, move, insert, remove } = useFieldArray({ name, keyName: "_key" });
  const [message, announce] = useState("");
  const { item, empty, first } = kinds[name];
  const step = name === "approach";
  function add(i: number, copy = false) {
    const value = copy ? { ...getValues(name + "." + (i - 1)) } : { ...empty };
    delete value.id;
    insert(i, value, { focusName: `${name}.${i}.${first}` });
    announce(`${copy ? "Duplicated" : "Added"} ${item} ${i + 1}.`);
  }
  return (
    <div className={step ? "o-wide o-timeline" : "o-wide"}>
      <div className="sr-only" role="status">
        {message}
      </div>
      {!fields.length && step && (
        <p className="o-empty-step">
          Start with the first decision you made. Each step gets a number, a title and a short
          explanation.
        </p>
      )}
      <Sortable
        ids={fields.map((f) => f._key)}
        label={item}
        move={(from, to) => {
          move(from, to);
          announce(`Moved ${item} ${from + 1} to position ${to + 1}.`);
        }}
      >
        {(i, { grip, arrows }) => {
          const prefix = `${name}.${i}.`;
          const tools = (
            <>
              {arrows}
              {step && (
                <button
                  type="button"
                  className="o-icon"
                  aria-label={`Duplicate step ${i + 1}`}
                  title="Duplicate"
                  onClick={() => add(i + 1, true)}
                >
                  <Copy />
                </button>
              )}
              <button
                type="button"
                className="o-icon danger"
                title="Remove"
                aria-label={`Remove ${item} ${i + 1}`}
                onClick={() => {
                  const row = getValues(name + "." + i);
                  if (
                    Object.values(row).some(Boolean) &&
                    !window.confirm(`Remove ${item} ${i + 1}?`)
                  )
                    return;
                  remove(i);
                  announce(`Removed ${item} ${i + 1}.`);
                  requestAnimationFrame(() => document.getElementById(`add-${name}`)?.focus());
                }}
              >
                <Trash2 />
              </button>
            </>
          );
          return step || name === "social" ? (
            <div className="o-stage">
              {step && (
                <span aria-hidden className="o-node">
                  {String(i + 1).padStart(2, "0")}
                </span>
              )}
              {step ? (
                <StepCard
                  prefix={prefix}
                  index={i}
                  grip={grip}
                  tools={tools}
                  stored={"id" in fields[i]}
                />
              ) : (
                <div className="o-step-card">
                  <div className="o-step-head">
                    {grip}
                    <strong>
                      <Link2 />
                      Link {i + 1}
                    </strong>
                    {tools}
                  </div>
                  <div className="o-fields">
                    <Field name={prefix + "label"} label="Link label" placeholder="LinkedIn…" />
                    <Field
                      name={prefix + "href"}
                      label="Web address"
                      type="url"
                      placeholder="https://…"
                    />
                  </div>
                </div>
              )}
              {step && i < fields.length - 1 && (
                <button
                  type="button"
                  className="o-insert"
                  title="Insert step"
                  aria-label={`Insert step after ${i + 1}`}
                  onClick={() => add(i + 1)}
                >
                  <Plus />
                </button>
              )}
            </div>
          ) : (
            <div className="o-list-row">
              {grip}
              <input
                className="o-input"
                {...register(prefix + "value")}
                aria-label={`${item} ${i + 1}`}
                autoComplete="off"
                placeholder={`Add a ${item}…`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    add(i + 1);
                  }
                }}
              />
              {tools}
            </div>
          );
        }}
      </Sortable>
      <button
        type="button"
        className="o-btn o-add-row"
        id={`add-${name}`}
        onClick={() => add(fields.length)}
      >
        <Plus />
        Add {item}
      </button>
    </div>
  );
}

function StepCard({
  prefix,
  index,
  grip,
  tools,
  stored,
}: {
  prefix: string;
  index: number;
  grip: ReactNode;
  tools: ReactNode;
  stored: boolean;
}) {
  const [expanded, setExpanded] = useState(!stored || index === 0);
  const [title, description] = useWatch({ name: [prefix + "title", prefix + "description"] });
  const titleError = useError(prefix + "title");
  const descriptionError = useError(prefix + "description");
  const invalid = !!titleError || !!descriptionError;
  const open = expanded || invalid;
  return (
    <div className="o-step-card">
      <div className="o-step-head">
        {grip}
        <button
          type="button"
          className="o-step-toggle"
          aria-expanded={open}
          disabled={invalid}
          title={invalid ? "Complete the highlighted fields before collapsing" : undefined}
          aria-controls={prefix + "content"}
          aria-label={`${open ? "Collapse" : "Expand"} step ${index + 1}`}
          onClick={() => setExpanded(!open)}
        >
          <ChevronDown size={15} />
          <span className="truncate">{title || "New step"}</span>
        </button>
        {tools}
      </div>
      <div id={prefix + "content"} hidden={!open} className="o-fields">
        <Field
          name={prefix + "title"}
          label="Step title"
          placeholder="Map the customer journey…"
          wide
        />
        <Field
          name={prefix + "description"}
          label="Description"
          rows={3}
          placeholder="Explain the decision and its impact…"
        />
      </div>
      {!open && (
        <button type="button" className="o-step-summary" onClick={() => setExpanded(true)}>
          <span className="line-clamp-2">{description}</span>
        </button>
      )}
    </div>
  );
}
