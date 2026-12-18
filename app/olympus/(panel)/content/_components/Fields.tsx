"use client";

import { useController, useFormContext, useFormState, useWatch } from "react-hook-form";
import { Check, Star } from "lucide-react";
import type { ReactNode } from "react";

export function Section({
  title,
  children,
  hint,
}: {
  title: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <section className="o-section">
      <h3>{title}</h3>
      {hint && <p className="o-hint">{hint}</p>}
      <div className="o-fields">{children}</div>
    </section>
  );
}

type FieldProps = {
  name: string;
  label: string;
  hint?: string;
  wide?: boolean;
  optional?: boolean;
  placeholder?: string;
  type?: "text" | "date" | "number" | "tel" | "email" | "url";
  rows?: number;
  options?: [string, string][];
  readOnly?: boolean;
};

export function useError(name: string) {
  const { getFieldState } = useFormContext();
  const state = useFormState({ name, exact: true });
  return getFieldState(name, state).error?.message;
}

export function Field({
  name,
  label,
  hint,
  wide,
  optional,
  placeholder,
  type = "text",
  rows,
  options,
  readOnly,
}: FieldProps) {
  const { register } = useFormContext();
  const error = useError(name);
  const common = {
    ...register(name),
    id: name,
    "aria-invalid": !!error,
    "aria-describedby": error || hint ? name + "-help" : undefined,
    className: "o-input",
    required: !optional && !readOnly,
    autoComplete: "off",
  };
  return (
    <div className={wide || rows ? "o-field o-wide" : "o-field"}>
      <label htmlFor={name}>
        {label}
        {optional && <small>Optional</small>}
      </label>
      {options ? (
        <select {...common}>
          {options.map(([v, l]) => (
            <option value={v} key={v}>
              {l}
            </option>
          ))}
        </select>
      ) : rows ? (
        <textarea {...common} placeholder={placeholder} rows={rows} />
      ) : (
        <input
          {...common}
          placeholder={placeholder}
          type={type}
          readOnly={readOnly}
          step={type === "number" ? "any" : undefined}
          inputMode={type === "number" ? "decimal" : undefined}
          spellCheck={type === "url" || type === "email" || name === "slug" ? false : undefined}
        />
      )}
      {(error || hint) && (
        <p id={name + "-help"} className={error ? "o-error o-hint" : "o-hint"}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function Toggle({ name, label, hint }: { name: string; label: string; hint?: string }) {
  const { register } = useFormContext();
  return (
    <label className="o-switch o-wide">
      <span>
        {label}
        {hint && <span className="o-hint block">{hint}</span>}
      </span>
      <input {...register(name)} type="checkbox" role="switch" />
    </label>
  );
}

export function Publication() {
  const published = useWatch({ name: "published" });
  return (
    <Toggle
      name="published"
      label="Published"
      hint={published ? "Visible on the site after saving." : "Hidden from visitors."}
    />
  );
}

export function Choice({
  name,
  label,
  options,
}: {
  name: string;
  label: string;
  options: [string, string][];
}) {
  const { register } = useFormContext();
  return (
    <fieldset className="o-field o-wide">
      <legend>{label}</legend>
      <div className="o-choice">
        {options.map(([value, text]) => (
          <label key={value}>
            <input {...register(name)} type="radio" className="sr-only" value={value} />
            <Check size={15} />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="o-stars" role="img" aria-label={`${rating} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} aria-hidden fill={i <= rating ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

export function StarPicker() {
  const { field } = useController({ name: "rating" });
  return (
    <fieldset className="o-field">
      <legend>Rating</legend>
      <div className="o-stars o-rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <label key={i}>
            <input
              className="sr-only"
              type="radio"
              name={field.name}
              value={i}
              ref={field.ref}
              checked={Number(field.value) === i}
              onChange={() => field.onChange(i)}
              aria-label={i + " stars"}
            />
            <Star fill={i <= field.value ? "currentColor" : "none"} aria-hidden />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Picture({
  src,
  alt = "",
  className = "",
  priority = false,
  onLoadError,
}: {
  onLoadError?: (value: string) => void;
  src?: string | null;
  alt?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span className={`o-picture ${className}`}>
      {src && (
        <img
          key={src}
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          onLoad={() => onLoadError?.("")}
          onError={(e) => {
            e.currentTarget.hidden = true;
            onLoadError?.(src);
          }}
        />
      )}
      <span aria-hidden>{alt.slice(0, 1) || "No image"}</span>
    </span>
  );
}
