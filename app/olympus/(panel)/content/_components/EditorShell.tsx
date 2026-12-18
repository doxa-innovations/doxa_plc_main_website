"use client";

import { useRef, useState, type ReactNode } from "react";
import { FormProvider, useForm, type FieldValues } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Eye, Pencil, Save } from "lucide-react";
import { toast } from "sonner";
import { saveEntry } from "../actions";
import type { Editor } from "../schema";
import { Busy, Modal, discard, updateQuery, useUnsaved } from "../../_components/controls";

// This form stays mounted across sections and preview. A failed request never
// resets the inputs, and a field error reveals its own section before focus.
function useEditor(
  collection: Editor,
  id: number | null,
  defaults: FieldValues,
  done?: () => void,
) {
  const form = useForm({ defaultValues: defaults, shouldFocusError: false });
  const { isDirty, isSubmitting } = form.formState;
  const [error, setError] = useState("");

  useUnsaved(isDirty || isSubmitting);
  const submit = form.handleSubmit(async (values, event) => {
    const element = event?.target as HTMLFormElement | undefined;
    if (isSubmitting) return;
    setError("");
    try {
      const result = await saveEntry(collection, id, values);
      if (!result.ok) {
        setError(result.error);
        const fields = Object.entries(result.fields ?? {});
        fields.forEach(([name, message]) => form.setError(name, { type: "server", message }));
        if (fields.length) {
          const target = element?.elements.namedItem(
            fields[0][0] === "countryCode" ? "country" : fields[0][0],
          );
          if (target instanceof HTMLElement) {
            const section = target.closest<HTMLElement>("[data-section]")?.dataset.section;
            if (done) updateQuery({ ...(section && { tab: section }), preview: null });
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                target.focus({ preventScroll: true });
                target.scrollIntoView({ block: "center" });
              }),
            );
          }
        }
        return;
      }
      form.reset(values);
      toast.success(
        id === null && collection !== "site-settings" ? "Created successfully" : "Changes saved",
      );
      done?.();
    } catch {
      setError("Couldn’t reach the server. Your changes are still here. Try again.");
    }
  });
  const props = {
    noValidate: true,
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
      form.clearErrors();
      return submit(event);
    },
    onChange: () => {
      if (error) setError("");
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLFormElement>) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === "Enter" || e.key.toLowerCase() === "s") &&
        e.currentTarget.contains(e.target as Node)
      ) {
        e.preventDefault();
        e.currentTarget.requestSubmit();
      }
    },
  };
  return { form, props, error, isDirty, isSubmitting };
}

export function InlineEditor({
  collection,
  id,
  defaults,
  children,
  label = "Save changes",
}: {
  collection: Editor;
  id: number | null;
  defaults: FieldValues;
  children: ReactNode;
  label?: string;
}) {
  const { form, props, error, isDirty, isSubmitting } = useEditor(collection, id, defaults);
  return (
    <FormProvider {...form}>
      <form {...props} className="o-inline-form">
        <fieldset disabled={isSubmitting}>{children}</fieldset>
        <div className="o-actions justify-end mt-4">
          <span role="status" className={error ? "o-error" : "o-muted"}>
            {error || (isDirty ? "Unsaved changes" : "")}
          </span>
          <button type="submit" disabled={isSubmitting} className="o-btn primary">
            {isSubmitting ? <Busy /> : <Save />}
            {label}
          </button>
        </div>
      </form>
    </FormProvider>
  );
}

export type SectionTab = { key: string; label: string; content: ReactNode };
export type FormSpec = {
  defaults: FieldValues;
  tabs: SectionTab[];
  aside?: ReactNode;
  preview: ReactNode;
};

export function EditorShell({
  collection,
  id,
  title,
  close,
  spec,
}: {
  collection: Editor;
  id: number | null;
  title: string;
  close: () => void;
  spec: FormSpec;
}) {
  const { form, props, error, isDirty, isSubmitting } = useEditor(
    collection,
    id,
    spec.defaults,
    close,
  );
  const params = useSearchParams();
  const preview = params.has("preview");
  const index = Math.max(
    0,
    spec.tabs.findIndex((t) => params.get("tab") === t.key),
  );
  const body = useRef<HTMLDivElement>(null);
  function choose(i: number) {
    updateQuery({ tab: spec.tabs[i].key, preview: null });
    body.current?.scrollTo(0, 0);
  }
  function cancel() {
    if (!isSubmitting && (!isDirty || discard())) close();
  }
  return (
    <Modal
      title={title}
      className={`o-editor ${spec.aside ? "o-editor-wide" : ""}`}
      busy={isSubmitting}
      onClose={cancel}
      actions={
        <button
          type="button"
          className="o-btn"
          onClick={() => {
            updateQuery({ preview: preview ? null : "1" });
            body.current?.scrollTo(0, 0);
          }}
        >
          {preview ? (
            <>
              <Pencil />
              Edit
            </>
          ) : (
            <>
              <Eye />
              Preview
            </>
          )}
        </button>
      }
    >
      <FormProvider {...form}>
        <form className="o-edit-form" {...props}>
          {!preview && spec.tabs.length > 1 && (
            <nav className="o-tabs" aria-label="Editor sections">
              {spec.tabs.map((t, i) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => choose(i)}
                  aria-current={index === i ? "step" : undefined}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          )}
          <div ref={body} className="o-scroll o-editor-scroll">
            <fieldset
              disabled={isSubmitting}
              hidden={preview}
              className={spec.aside ? "o-split" : ""}
            >
              <div className="o-form-main">
                {spec.tabs.map((t, i) => (
                  <div key={t.key} data-section={t.key} hidden={index !== i}>
                    {t.content}
                  </div>
                ))}
              </div>
              {spec.aside && (
                <aside className="o-aside">
                  <div className="o-aside-inner">{spec.aside}</div>
                </aside>
              )}
            </fieldset>
            {preview && <article className="o-preview">{spec.preview}</article>}
          </div>
          <div className="o-modal-foot">
            <span role="status" className={`o-form-state ${error ? "o-error" : "o-muted"}`}>
              {error || (isDirty ? "Unsaved changes" : "")}
            </span>
            {!preview && index > 0 && (
              <button
                className="o-icon"
                type="button"
                aria-label="Previous section"
                onClick={() => choose(index - 1)}
              >
                <ChevronLeft />
              </button>
            )}
            {!preview && index < spec.tabs.length - 1 && (
              <button
                className="o-btn o-next"
                aria-label="Next"
                type="button"
                onClick={() => choose(index + 1)}
              >
                <span>Next</span>
                <ChevronRight />
              </button>
            )}
            <button className="o-btn" type="button" onClick={cancel} disabled={isSubmitting}>
              {isDirty ? "Cancel" : "Close"}
            </button>
            <button className="o-btn primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Busy /> : <Check />}
              {id === null ? "Create" : "Save changes"}
            </button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
