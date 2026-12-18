"use client";

import { useState } from "react";
import { useController } from "react-hook-form";
import { Images, Trash2 } from "lucide-react";
import { isSiteImage } from "../schema";
import { LibraryPicker, UploadButton } from "../media/MediaPage";
import { Picture } from "./Fields";

export function ImageUpload({
  name,
  label,
  optional = false,
}: {
  name: string;
  label: string;
  optional?: boolean;
}) {
  const {
    field,
    fieldState: { error },
  } = useController({ name });
  const [picker, setPicker] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState("");
  const url = String(field.value ?? "").trim();
  const cover = name === "coverImage";
  return (
    <div className="o-field o-wide">
      <label htmlFor={name}>
        {label}
        {optional && <small>Optional</small>}
      </label>
      <div className="o-image-row">
        <Picture
          src={isSiteImage(url) ? url : ""}
          className={cover ? "o-cover" : "o-square"}
          priority
          onLoadError={setFailed}
        />
        <div className="min-w-0 flex-1">
          <div className="o-actions">
            <UploadButton
              label={url ? "Replace" : "Upload"}
              onSelect={field.onChange}
              onBusy={setPending}
            />
            <button type="button" className="o-btn" onClick={() => setPicker(true)}>
              <Images />
              Library
            </button>
            {url && (
              <button
                className="o-icon danger"
                type="button"
                aria-label={`Clear ${label}`}
                onClick={() => {
                  if (window.confirm(`Clear ${label.toLowerCase()} from this record?`))
                    field.onChange("");
                }}
              >
                <Trash2 />
              </button>
            )}
          </div>
          <p className="o-hint mt-2">{cover ? "Landscape, 16∶9" : "Square image"} · Up to 8 MB</p>
        </div>
      </div>
      <input
        id={name}
        {...field}
        value={field.value ?? ""}
        disabled={pending}
        type="text"
        inputMode="url"
        spellCheck={false}
        className="o-input"
        autoComplete="off"
        required={!optional}
        placeholder="https://cdn.doxaplc.com/…"
        aria-invalid={!!error}
        aria-describedby={error ? name + "-error" : undefined}
      />
      {!error && url && url === failed && (
        <p className="o-hint o-error" role="status">
          This image didn’t load. Check its address or choose another file.
        </p>
      )}
      {error && (
        <p role="alert" id={name + "-error"} className="o-hint o-error">
          {error.message}
        </p>
      )}
      {picker && (
        <LibraryPicker
          select={(src) => {
            field.onChange(src);
            setPicker(false);
          }}
          close={() => setPicker(false)}
        />
      )}
    </div>
  );
}
