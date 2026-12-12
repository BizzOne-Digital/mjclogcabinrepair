"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImageOff, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { RESOURCES, type FieldDef, type ResourceKey } from "@/config/admin-resources";
import { deleteResource, reorderResource, saveResource, togglePublished } from "@/actions/admin";
import { discardUpload } from "@/lib/uploads/client";
import { ImageUpload } from "./image-upload";
import { ConfirmDialog } from "./confirm-dialog";
import { useToast } from "./toast";
import { cn } from "@/lib/utils";

export type ResourceItem = { id: string } & Record<string, unknown>;

const inputCls =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-hemi focus:ring-2 focus:ring-hemi/20 focus:outline-none aria-[invalid=true]:border-red-500";

function FieldInput({ f, value, error, onChange, onUploaded }: { f: FieldDef; value: unknown; error?: string; onChange: (v: unknown) => void; onUploaded: (u: string) => void }) {
  const id = `fld-${f.name}`;
  const common = { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-err` : f.help ? `${id}-help` : undefined };
  let control: React.ReactNode;
  switch (f.type) {
    case "image":
      return (
        <div>
          <ImageUpload value={String(value ?? "")} onChange={onChange} onUploaded={onUploaded} folder={f.folder} label={f.label} />
          {error && <p id={`${id}-err`} className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
      );
    case "boolean":
      return (
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-zinc-200 p-3">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#F86A00]" />
          <span>
            <span className="block text-sm font-semibold">{f.label}</span>
            {f.help && <span className="block text-xs text-zinc-500">{f.help}</span>}
          </span>
        </label>
      );
    case "textarea":
      control = <textarea {...common} rows={f.rows ?? 4} maxLength={f.max} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
      break;
    case "list":
      control = (
        <textarea
          {...common}
          rows={4}
          value={Array.isArray(value) ? value.join("\n") : String(value ?? "")}
          onChange={(e) => onChange(e.target.value.split("\n"))}
          className={inputCls}
        />
      );
      break;
    case "number":
      control = <input {...common} type="number" min={f.min} max={f.max} step={f.step} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
      break;
    case "date":
      control = <input {...common} type="date" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
      break;
    case "select":
      control = (
        <select {...common} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={inputCls}>
          {f.options.map((o) => (
            <option key={o} value={o}>
              {o || "None"}
            </option>
          ))}
        </select>
      );
      break;
    default:
      control = <input {...common} type="text" maxLength={f.max} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-zinc-800">
        {f.label} {"required" in f && f.required && <span className="text-hemi">*</span>}
      </label>
      {control}
      {f.help && !error && <p id={`${id}-help`} className="mt-1 text-xs text-zinc-500">{f.help}</p>}
      {error && <p id={`${id}-err`} className="mt-1 text-xs font-medium text-red-600" role="alert">{error}</p>}
    </div>
  );
}

export function ResourceManager({ resource, items: initial }: { resource: ResourceKey; items: ResourceItem[] }) {
  const def = RESOURCES[resource];
  const toast = useToast();
  const [items, setItems] = useState(initial);
  const [lastInitial, setLastInitial] = useState(initial);
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setItems(initial);
  }
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ id: string | null; values: Record<string, unknown> } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<ResourceItem | null>(null);
  const [pending, start] = useTransition();
  const sessionUploads = useRef<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (editing && !d.open) d.showModal();
    if (!editing && d.open) d.close();
  }, [editing]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => def.fields.some((f) => String(i[f.name] ?? "").toLowerCase().includes(q)));
  }, [items, query, def.fields]);

  const closeEditor = (saved: boolean, keep?: unknown[]) => {
    // Clean up images uploaded in this session that did not end up saved.
    const kept = new Set((keep ?? []).map(String));
    for (const u of sessionUploads.current) if (!saved || !kept.has(u)) discardUpload(u);
    sessionUploads.current = [];
    setEditing(null);
    setErrors({});
  };

  const save = () => {
    if (!editing) return;
    const values = { ...editing.values };
    for (const f of def.fields) if (f.type === "list" && Array.isArray(values[f.name])) values[f.name] = (values[f.name] as string[]).map((s) => s.trim()).filter(Boolean);
    start(async () => {
      const res = await saveResource(resource, editing.id, values);
      if (res.ok) {
        toast("success", `${def.singular} saved.`);
        closeEditor(true, def.fields.filter((f) => f.type === "image").map((f) => values[f.name]));
      } else {
        setErrors(res.fieldErrors ?? {});
        toast("error", res.error);
      }
    });
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...items];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    setItems(next);
    start(async () => {
      const res = await reorderResource(resource, next.map((i) => i.id));
      if (!res.ok) {
        toast("error", res.error);
        setItems(items);
      }
    });
  };

  const imgField = def.imageField;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${def.title.toLowerCase()}`} aria-label={`Search ${def.title}`} className={cn(inputCls, "pl-9")} />
        </div>
        <button type="button" onClick={() => setEditing({ id: null, values: { ...def.defaults } })} className="inline-flex items-center justify-center gap-2 rounded-lg bg-hemi px-4 py-2.5 text-sm font-semibold text-white hover:bg-hemi-hover">
          <Plus className="h-4 w-4" aria-hidden="true" /> Add {def.singular}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="font-semibold text-zinc-800">{query ? "No matches found." : `No ${def.title.toLowerCase()} yet.`}</p>
          <p className="mt-1 text-sm text-zinc-500">{query ? "Try a different search." : `Click "Add ${def.singular}" to create the first one.`}</p>
        </div>
      ) : (
        <ul className={cn("mt-6 divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200 bg-white", pending && "opacity-80")}>
          {filtered.map((item) => {
            const index = items.indexOf(item);
            const img = imgField ? String(item[imgField] ?? "") : "";
            return (
              <li key={item.id} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
                {imgField && (
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-zinc-100">
                    {img ? (
                      <Image src={img} alt="" fill sizes="80px" className="object-cover" unoptimized={img.startsWith("/api/uploads/")} />
                    ) : (
                      <ImageOff className="absolute inset-0 m-auto h-5 w-5 text-zinc-400" aria-hidden="true" />
                    )}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-zinc-900">{String(item[def.titleField] ?? "")}</p>
                  {def.subtitleField && <p className="truncate text-sm text-zinc-500">{String(item[def.subtitleField] ?? "")}</p>}
                </div>
                <span className={cn("hidden rounded-full px-2.5 py-0.5 text-xs font-semibold sm:inline", item.published ? "bg-green-50 text-green-700" : "bg-zinc-100 text-zinc-600")}>
                  {item.published ? "Published" : "Draft"}
                </span>
                <div className="flex shrink-0 items-center gap-0.5">
                  {!query && (
                    <>
                      <button type="button" onClick={() => move(index, -1)} disabled={index === 0 || pending} aria-label="Move up" className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30">
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1 || pending} aria-label="Move down" className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30">
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    aria-label={item.published ? "Unpublish" : "Publish"}
                    onClick={() =>
                      start(async () => {
                        const res = await togglePublished(resource, item.id, !item.published);
                        toast(res.ok ? "success" : "error", res.ok ? (item.published ? "Unpublished." : "Published.") : res.error);
                      })
                    }
                    className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100"
                  >
                    {item.published ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                  <button type="button" aria-label="Edit" onClick={() => setEditing({ id: item.id, values: { ...def.defaults, ...item } })} className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100">
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" aria-label="Delete" onClick={() => setDeleting(item)} className="rounded-md p-2 text-red-500 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          if (!pending) closeEditor(false);
        }}
        aria-labelledby="editor-title"
        className="m-auto max-h-[92dvh] w-[min(96vw,720px)] rounded-xl p-0 shadow-2xl backdrop:bg-black/50"
      >
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
            className="flex max-h-[92dvh] flex-col"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
              <h2 id="editor-title" className="font-sans text-lg font-bold">
                {editing.id ? "Edit" : "Add"} {def.singular}
              </h2>
              <button type="button" onClick={() => closeEditor(false)} aria-label="Close" className="rounded-md p-1.5 hover:bg-zinc-100">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid gap-5 overflow-y-auto px-6 py-5">
              {def.fields.map((f) => (
                <FieldInput
                  key={f.name}
                  f={f}
                  value={editing.values[f.name]}
                  error={errors[f.name]}
                  onUploaded={(u) => sessionUploads.current.push(u)}
                  onChange={(v) => setEditing((e) => (e ? { ...e, values: { ...e.values, [f.name]: v } } : e))}
                />
              ))}
            </div>
            <div className="flex justify-end gap-2 border-t border-zinc-200 bg-zinc-50 px-6 py-4">
              <button type="button" onClick={() => closeEditor(false)} disabled={pending} className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-zinc-50">
                Cancel
              </button>
              <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-hemi px-5 py-2 text-sm font-semibold text-white hover:bg-hemi-hover disabled:opacity-60">
                {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Save
              </button>
            </div>
          </form>
        )}
      </dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete this ${def.singular.toLowerCase()}?`}
        message="This cannot be undone. Any uploaded image that is not used elsewhere will also be removed."
        busy={pending}
        onCancel={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          start(async () => {
            const res = await deleteResource(resource, deleting.id);
            toast(res.ok ? "success" : "error", res.ok ? `${def.singular} deleted.` : res.error);
            setDeleting(null);
          })
        }
      />
    </div>
  );
}
