"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Mail, Phone, Save, Trash2, X } from "lucide-react";
import type { AdminInquiry } from "@/lib/data/admin";
import { deleteInquiry, updateInquiry } from "@/actions/admin";
import { ConfirmDialog } from "./confirm-dialog";
import { STATUS_LABELS } from "./status-badge";
import { useToast } from "./toast";
import { formatDate, telHref } from "@/lib/utils";

export function InquiryDetail({ inquiry, closeHref }: { inquiry: AdminInquiry; closeHref: string }) {
  const toast = useToast();
  const router = useRouter();
  const [status, setStatus] = useState(inquiry.status);
  const [notes, setNotes] = useState(inquiry.notes);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const row = (label: string, value: React.ReactNode) => (
    <div className="grid grid-cols-[130px_1fr] gap-2 py-2 text-sm">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="font-medium break-words">{value}</dd>
    </div>
  );
  return (
    <section aria-labelledby="inq-title" className="rounded-xl border border-zinc-200 bg-white">
      <div className="flex items-start justify-between border-b border-zinc-100 p-5">
        <div>
          <h2 id="inq-title" className="font-sans text-lg font-bold">{inquiry.name}</h2>
          <p className="text-sm text-zinc-500">Received {formatDate(inquiry.createdAt)}</p>
        </div>
        <button type="button" onClick={() => router.push(closeHref)} aria-label="Close details" className="rounded-md p-1.5 hover:bg-zinc-100">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="p-5">
        <div className="mb-4 flex flex-wrap gap-2">
          <a href={telHref(inquiry.phone)} className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-semibold hover:border-hemi hover:text-hemi">
            <Phone className="h-4 w-4" aria-hidden="true" /> Call
          </a>
          <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent("Your log home quote request")}`} className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-semibold hover:border-hemi hover:text-hemi">
            <Mail className="h-4 w-4" aria-hidden="true" /> Email
          </a>
        </div>
        <dl className="divide-y divide-zinc-100">
          {row("Email", inquiry.email)}
          {row("Phone", inquiry.phone)}
          {row("Location", inquiry.location)}
          {row("Service", inquiry.service)}
          {row("Preferred contact", inquiry.contactMethod)}
        </dl>
        <h3 className="mt-5 text-sm font-semibold text-zinc-500">Project description</h3>
        <p className="mt-2 rounded-lg bg-zinc-50 p-4 text-sm leading-relaxed whitespace-pre-wrap">{inquiry.message}</p>

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const res = await updateInquiry(inquiry.id, { status, notes });
              toast(res.ok ? "success" : "error", res.ok ? "Inquiry updated." : res.error);
            });
          }}
        >
          <div>
            <label htmlFor="inq-status" className="mb-1.5 block text-sm font-semibold">Status</label>
            <select id="inq-status" value={status} onChange={(e) => setStatus(e.target.value as AdminInquiry["status"])} className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="inq-notes" className="mb-1.5 block text-sm font-semibold">Internal notes</label>
            <textarea id="inq-notes" rows={4} maxLength={4000} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" placeholder="Visible only to admins." />
          </div>
          <div className="flex justify-between gap-2">
            <button type="button" onClick={() => setConfirm(true)} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
            </button>
            <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-hemi px-4 py-2 text-sm font-semibold text-white hover:bg-hemi-hover disabled:opacity-60">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />} Save
            </button>
          </div>
        </form>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Delete this quote request?"
        message="The inquiry and its notes will be permanently removed."
        busy={pending}
        onCancel={() => setConfirm(false)}
        onConfirm={() =>
          start(async () => {
            const res = await deleteInquiry(inquiry.id);
            setConfirm(false);
            if (res.ok) {
              toast("success", "Inquiry deleted.");
              router.push(closeHref);
            } else toast("error", res.error);
          })
        }
      />
    </section>
  );
}
