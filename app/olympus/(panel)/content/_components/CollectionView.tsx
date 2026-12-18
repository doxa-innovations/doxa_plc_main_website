"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  Save,
  EyeOff,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { arrayMove } from "@dnd-kit/sortable";
import { deleteEntry, reorderEntries } from "../actions";
import type { Collection, SortableCollection } from "../schema";
import {
  Busy,
  Modal,
  UrlSearch,
  discard,
  updateQuery,
  useUnsaved,
} from "../../_components/controls";
import { EditorShell, type FormSpec } from "./EditorShell";
import { Sortable } from "./Sortable";

type Entry = { id: number; published?: boolean | null; updatedAt: string };
type Item = {
  name: string;
  summary: string;
  visual?: ReactNode;
  detail?: ReactNode;
  meta?: ReactNode;
  search?: string;
};
type Filter<T> = [key: string, label: string, matches: (row: T) => boolean];

export function CollectionView<T extends Entry>({
  collection,
  rows,
  title,
  description,
  itemName,
  describe,
  editor,
  filters = [],
  extra,
  defaultView = "grid",
}: {
  collection: Collection;
  rows: T[];
  title: string;
  description: string;
  itemName: string;
  describe: (row: T) => Item;
  editor: (row: T | null) => FormSpec;
  filters?: Filter<T>[];
  extra?: ReactNode;
  defaultView?: "list" | "grid";
}) {
  const params = useSearchParams();
  const view =
    params.get("view") === "list" ? "list" : params.get("view") === "grid" ? "grid" : defaultView;
  const q = params.get("q") ?? "";
  const filter = params.get("filter");
  const choices: Filter<T>[] = [["all", "All", () => true], ...filters];
  if (collection !== "services") choices.push(["hidden", "Hidden", (r) => !r.published]);
  const current = choices.find((c) => c[0] === filter) ?? choices[0];
  const records = rows.map((row) => ({ row, ...describe(row) }));
  const results = records.filter(
    ({ row, name, summary, search }) =>
      current[2](row) &&
      [name, summary, search].join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(results.length / 24));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get("page"))) || 1));
  const selected = records.find((i) => String(i.row.id) === params.get("edit"));
  const creating = params.get("edit") === "new" && collection !== "services";
  const [deleting, setDeleting] = useState<T | null>(null);
  const [order, setOrder] = useState(false);
  function open(id: number | "new", preview = false) {
    updateQuery({ edit: String(id), tab: null, preview: preview ? "1" : null }, true);
  }
  function close() {
    updateQuery({ edit: null, tab: null, preview: null });
  }
  return (
    <>
      <header className="o-heading">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {collection !== "services" && (
          <div className="o-actions">
            {rows.length > 1 && (
              <button className="o-btn" onClick={() => setOrder(true)}>
                <ArrowUpDown />
                Reorder
              </button>
            )}
            <button className="o-btn primary" onClick={() => open("new")}>
              <Plus />
              Add {itemName}
            </button>
          </div>
        )}
      </header>
      {extra}
      <div className="o-tools">
        {choices.length > 1 && (
          <div className="o-filters" role="group" aria-label="Filter records">
            {choices.map(([key, label, matches]) => (
              <button
                key={key}
                aria-pressed={key === current[0]}
                onClick={() =>
                  updateQuery({ filter: key === "all" ? null : key, page: null }, true)
                }
              >
                {label}
                <span>{rows.filter(matches).length}</span>
              </button>
            ))}
          </div>
        )}
        <label className="o-search">
          <Search />
          <UrlSearch
            label={`Search ${title}`}
            placeholder={`Search ${title.toLowerCase()}…`}
            onChange={(value) => updateQuery({ q: value, page: null })}
          />
        </label>
        <div className="o-segment" role="group" aria-label="Layout">
          <button
            aria-label="Card view"
            title="Card view"
            aria-pressed={view === "grid"}
            onClick={() => updateQuery({ view: "grid" })}
          >
            <LayoutGrid />
          </button>
          <button
            aria-label="List view"
            title="List view"
            aria-pressed={view === "list"}
            onClick={() => updateQuery({ view: "list" })}
          >
            <List />
          </button>
        </div>
      </div>
      {results.length === 0 ? (
        <div className="o-empty">
          <h2>{rows.length ? "No matching records" : "Nothing here yet"}</h2>
          {rows.length ? (
            <button
              className="o-text"
              onClick={() => updateQuery({ q: null, filter: null, page: null })}
            >
              Clear filters
            </button>
          ) : collection !== "services" ? (
            <button className="o-text" onClick={() => open("new")}>
              Add {itemName}
            </button>
          ) : (
            <p>Check that services have been imported.</p>
          )}
        </div>
      ) : (
        <div className={`o-collection o-${view} o-${collection}`}>
          {results
            .slice((page - 1) * 24, page * 24)
            .map(({ row, name, summary, visual, detail, meta }) => (
              <article key={row.id} className="o-record">
                {visual && <div className="o-visual">{visual}</div>}
                <div className="o-record-body">
                  <h2>
                    <button
                      className="o-open"
                      aria-label={`Preview ${name}`}
                      onClick={() => open(row.id, true)}
                    >
                      {name}
                    </button>
                  </h2>
                  <p className="o-muted">{summary}</p>
                  {detail && <div className="o-detail">{detail}</div>}
                </div>
                <div className="o-record-foot">
                  {collection !== "services" && (
                    <span className={row.published ? "o-published" : "o-hidden"}>
                      {row.published ? (
                        "Published"
                      ) : (
                        <>
                          <EyeOff />
                          Hidden
                        </>
                      )}
                    </span>
                  )}
                  {meta}
                  <div className="flex ml-auto">
                    <button
                      className="o-icon"
                      aria-label={`Edit ${name}`}
                      title="Edit"
                      onClick={() => open(row.id)}
                    >
                      <Pencil />
                    </button>
                    {collection !== "services" && (
                      <button
                        className="o-icon danger"
                        aria-label={`Delete ${name}`}
                        title="Delete"
                        onClick={() => setDeleting(row)}
                      >
                        <Trash2 />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
        </div>
      )}
      {pages > 1 && (
        <nav className="o-actions mt-5 justify-end" aria-label="Pagination">
          <button
            className="o-btn"
            disabled={page === 1}
            onClick={() => updateQuery({ page: String(page - 1) }, true)}
          >
            Previous
          </button>
          {page} / {pages}
          <button
            className="o-btn"
            disabled={page === pages}
            onClick={() => updateQuery({ page: String(page + 1) }, true)}
          >
            Next
          </button>
        </nav>
      )}
      {(selected || creating) && (
        <EditorShell
          key={selected?.row.id ?? "new"}
          id={selected?.row.id ?? null}
          title={selected?.name ?? `New ${itemName}`}
          collection={collection}
          spec={editor(selected?.row ?? null)}
          close={close}
        />
      )}
      {collection !== "services" && deleting && (
        <DeleteDialog
          collection={collection}
          id={deleting.id}
          name={describe(deleting).name}
          close={() => setDeleting(null)}
        />
      )}
      {collection !== "services" && order && (
        <OrderDialog
          collection={collection}
          records={records.map(({ row, name, summary }) => ({ id: row.id, name, summary }))}
          close={() => setOrder(false)}
        />
      )}
    </>
  );
}

function DeleteDialog({
  collection,
  id,
  name,
  close,
}: {
  collection: SortableCollection;
  id: number;
  name: string;
  close: () => void;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <Modal title="Delete record?" className="o-confirm" onClose={close} busy={pending}>
      <div className="p-5 o-scroll">
        <p>
          Delete <strong>{name}</strong>? You can’t undo this.
        </p>
        <p className="mt-2 o-muted">
          To hide it permanently, switch off Published instead. Built-in records can return when the
          site restarts.
        </p>
        {error && (
          <p className="o-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="o-modal-foot">
        <button disabled={pending} className="o-btn" onClick={close}>
          Keep record
        </button>
        <button
          disabled={pending}
          className="o-btn danger"
          onClick={() =>
            start(async () => {
              try {
                const result = await deleteEntry(collection, id);
                if (result.ok) {
                  toast.success("Record deleted");
                  close();
                } else setError(result.error);
              } catch {
                setError("Couldn’t delete this record. Try again.");
              }
            })
          }
        >
          {pending ? <Busy /> : <Trash2 />}Delete
        </button>
      </div>
    </Modal>
  );
}

function OrderDialog({
  collection,
  records,
  close,
}: {
  collection: SortableCollection;
  records: { id: number; name: string; summary: string }[];
  close: () => void;
}) {
  const [ordered, setOrdered] = useState(records);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const dirty = ordered.some((item, i) => item.id !== records[i]?.id);
  useUnsaved(dirty);
  function cancel() {
    if (!dirty || discard()) close();
  }
  return (
    <Modal
      title="Display order"
      subtitle="Drag a row or use the arrows. Changes apply when you save."
      onClose={cancel}
      busy={pending}
      className="o-order"
    >
      <div className="o-scroll p-4" inert={pending}>
        {collection === "projects" && (
          <p className="o-muted text-sm mb-3">
            Featured work leads the client section. Doxa products appear in their own group.
          </p>
        )}
        <Sortable
          ids={ordered.map((item) => String(item.id))}
          label="row"
          move={(from, to) => {
            setOrdered(arrayMove(ordered, from, to));
            setMessage(`${ordered[from].name} moved to ${to + 1}`);
          }}
        >
          {(i, { grip, arrows }) => (
            <div className="o-order-row">
              {grip}
              <span className="o-muted text-xs">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <strong className="block truncate">{ordered[i].name}</strong>
                <span className="block o-muted text-xs truncate">{ordered[i].summary}</span>
              </div>
              {arrows}
            </div>
          )}
        </Sortable>
        <p className="sr-only" role="status">
          {message}
        </p>
      </div>
      <div className="o-modal-foot">
        {error && (
          <p className="o-error" role="alert">
            {error}
          </p>
        )}
        <button disabled={pending} className="o-btn" onClick={cancel}>
          Cancel
        </button>
        <button
          disabled={pending}
          className="o-btn primary"
          onClick={() =>
            start(async () => {
              try {
                const result = await reorderEntries(
                  collection,
                  ordered.map((item) => item.id),
                );
                if (result.ok) {
                  toast.success("Order saved");
                  close();
                } else setError(result.error);
              } catch {
                setError("Couldn’t save the order. Try again.");
              }
            })
          }
        >
          {pending ? <Busy /> : <Save />}Save order
        </button>
      </div>
    </Modal>
  );
}
