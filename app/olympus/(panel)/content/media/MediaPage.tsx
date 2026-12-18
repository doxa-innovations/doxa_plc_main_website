"use client";

import { useRef, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Check, Copy, ImageUp, Search, Upload } from "lucide-react";
import { toast } from "sonner";
import { Busy, Modal, UrlSearch, updateQuery } from "../../_components/controls";
import { Picture } from "../_components/Fields";
import { getLibrary, uploadImage, type Asset } from "../upload-action";

export function UploadButton({
  label,
  onSelect,
  onBusy,
}: {
  label: string;
  onSelect: (url: string) => void;
  onBusy: (v: boolean) => void;
}) {
  const [pending, setPending] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  function choose(file?: File) {
    if (!file || pending) return;
    if (!file.type.startsWith("image/") || !file.size || file.size > 8 * 1024 * 1024) {
      setError("Choose an image up to 8 MB.");
      return;
    }
    setError("");
    setFile(file);
  }
  return (
    <>
      <input
        type="file"
        aria-label={`Select ${label}`}
        accept="image/*"
        hidden
        ref={input}
        onChange={(e) => {
          choose(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className={`o-btn ${over ? "primary" : ""}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          choose(e.dataTransfer.files[0]);
        }}
      >
        <ImageUp />
        {label}
      </button>
      {error && !file && (
        <p className="o-error text-xs" role="alert">
          {error}
        </p>
      )}
      {file && (
        <Modal
          title="Upload image"
          className="o-confirm"
          busy={pending}
          onClose={() => {
            setFile(null);
            setError("");
          }}
        >
          <form
            className="o-scroll"
            onSubmit={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              const data = new FormData(e.currentTarget);
              data.set("file", file);
              onBusy(true);
              setPending(true);
              try {
                const result = await uploadImage(data);
                if (!result.ok || !result.url) setError(result.error || "Upload failed.");
                else {
                  onSelect(result.url);
                  setFile(null);
                  setError("");
                  toast.success("Image uploaded");
                }
              } catch {
                setError("Upload failed. Check your connection and try again.");
              } finally {
                setPending(false);
                onBusy(false);
              }
            }}
          >
            <div className="o-field p-5">
              <p className="o-muted mb-3">
                {file.name} · {(file.size / 1048576).toFixed(2)} MB
              </p>
              <label htmlFor="alt">Image description</label>
              <input
                className="o-input"
                name="alt"
                id="alt"
                required
                pattern=".*\S.*"
                placeholder="Describe what’s in the image…"
                autoComplete="off"
              />
              <p className="o-hint">This identifies the upload in your media library.</p>
              {error && (
                <p role="alert" className="o-error">
                  {error}
                </p>
              )}
            </div>
            <div className="o-modal-foot">
              <button type="submit" disabled={pending} className="o-btn primary">
                {pending ? <Busy /> : <Upload />}Upload image
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Gallery({
  assets,
  select,
  search = "",
  page = 1,
  change,
}: {
  assets: Asset[];
  select?: (url: string) => void;
  search?: string;
  page?: number;
  change: (q: string, page: number) => void;
}) {
  const [copied, setCopied] = useState("");
  const filtered = assets.filter((a) =>
    [a.label, a.kind, a.url].join(" ").toLowerCase().includes(search.toLowerCase().trim()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 24));
  const index = Math.min(pages, Math.max(1, Math.floor(page) || 1));
  return (
    <>
      <div className="o-tools">
        <label className="o-search">
          <Search />
          {select ? (
            <input
              aria-label="Search images"
              type="search"
              placeholder="Search images…"
              autoComplete="off"
              value={search}
              onChange={(e) => change(e.target.value, 1)}
            />
          ) : (
            <UrlSearch
              label="Search images"
              placeholder="Search images…"
              onChange={(q) => change(q, 1)}
            />
          )}
        </label>
        <span className="o-muted text-xs" role="status">
          {filtered.length} images
        </span>
      </div>
      <div className="o-gallery">
        {filtered.slice((index - 1) * 24, index * 24).map((a) => (
          <button
            type="button"
            key={a.url}
            className="o-box"
            aria-label={`${select ? "Choose" : "Copy URL for"} ${a.label} ${a.kind}`}
            onClick={async () => {
              if (select) {
                select(a.url);
                return;
              }
              try {
                await navigator.clipboard.writeText(new URL(a.url, location.origin).href);
                setCopied(a.url);
                toast.success("Image URL copied");
              } catch {
                window.prompt("Copy this image URL", new URL(a.url, location.origin).href);
              }
            }}
          >
            <Picture src={a.url} alt={a.label} className="o-asset" />
            <span className="flex items-center gap-2 p-3">
              <span className="min-w-0 flex-1">
                <strong className="block truncate">{a.label}</strong>
                <span className="block o-muted text-xs truncate">
                  {a.kind} · {a.url.split("/").pop()}
                </span>
              </span>
              {!select && (copied === a.url ? <Check /> : <Copy />)}
            </span>
          </button>
        ))}
      </div>
      {!filtered.length && (
        <p className="o-empty">
          {search
            ? "No matching images. Try a different search."
            : "Upload the first image to start your library."}
        </p>
      )}
      {pages > 1 && (
        <div className="o-actions justify-end mt-4">
          <button
            className="o-btn"
            type="button"
            disabled={index === 1}
            onClick={() => change(search, index - 1)}
          >
            Previous
          </button>
          {index} / {pages}
          <button
            className="o-btn"
            type="button"
            disabled={index === pages}
            onClick={() => change(search, index + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}

export function LibraryPicker({
  select,
  close,
}: {
  select: (url: string) => void;
  close: () => void;
}) {
  const [items, setItems] = useState<Asset[]>();
  const [error, setError] = useState(false);
  const [query, change] = useState({ q: "", page: 1 });
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    getLibrary().then(
      (data) => {
        if (active) setItems(data);
      },
      () => {
        if (active) setError(true);
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);
  return (
    <Modal title="Choose from the library" onClose={close} className="o-library">
      <div className="o-scroll p-5">
        {error ? (
          <button
            className="o-btn"
            type="button"
            onClick={() => {
              setError(false);
              retry((n) => n + 1);
            }}
          >
            Try again
          </button>
        ) : items ? (
          <Gallery
            assets={items}
            select={select}
            search={query.q}
            page={query.page}
            change={(q, page) => change({ q, page })}
          />
        ) : (
          <p className="o-muted" role="status">
            Loading images…
          </p>
        )}
      </div>
    </Modal>
  );
}

export function MediaPage({ assets }: { assets: Asset[] }) {
  const params = useSearchParams();
  const router = useRouter();
  return (
    <>
      <header className="o-heading">
        <div>
          <h1>Media library</h1>
          <p>Uploads and images in use. Select an image to copy its URL.</p>
        </div>
        <UploadButton
          label="Upload image"
          onBusy={() => {}}
          onSelect={() => {
            updateQuery({ q: null, page: null });
            router.refresh();
          }}
        />
      </header>
      <Gallery
        assets={assets}
        search={params.get("q") ?? ""}
        page={Number(params.get("page"))}
        change={(q, page) => updateQuery({ q, page: String(page) })}
      />
    </>
  );
}
