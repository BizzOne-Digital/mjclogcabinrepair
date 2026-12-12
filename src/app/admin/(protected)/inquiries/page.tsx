import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { listInquiries } from "@/lib/data/admin";
import { connectDB } from "@/lib/db/connect";
import { Inquiry } from "@/models";
import { SERVICE_OPTIONS } from "@/config/site";
import { AdminPageHeader } from "@/components/admin/page-header";
import { InquiryDetail } from "@/components/admin/inquiry-detail";
import { STATUS_LABELS, StatusBadge } from "@/components/admin/status-badge";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Quote Requests" };

type SP = { q?: string; status?: string; service?: string; page?: string; id?: string };

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const filters = { q: sp.q?.slice(0, 80), status: sp.status, service: sp.service, page: Number(sp.page) || 1 };
  const data = await listInquiries(filters);

  let selected = data.items.find((i) => i.id === sp.id);
  if (!selected && sp.id && /^[a-f0-9]{24}$/i.test(sp.id)) {
    await connectDB();
    const d = await Inquiry.findById(sp.id).select("-__v").lean();
    if (d)
      selected = {
        id: String(d._id), name: d.name, email: d.email, phone: d.phone, location: d.location, service: d.service,
        contactMethod: d.contactMethod, message: d.message, status: d.status, notes: d.notes ?? "",
        createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : "",
      };
  }

  const qs = (over: Partial<SP>) => {
    const p = new URLSearchParams();
    const merged = { q: filters.q, status: filters.status, service: filters.service, page: String(data.page), ...over };
    for (const [k, v] of Object.entries(merged)) if (v && !(k === "page" && v === "1")) p.set(k, String(v));
    const s = p.toString();
    return `/admin/inquiries${s ? `?${s}` : ""}`;
  };
  const exportQs = new URLSearchParams(Object.entries({ q: filters.q, status: filters.status, service: filters.service }).filter(([, v]) => v) as [string, string][]).toString();
  const cls = "rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm";

  return (
    <>
      <AdminPageHeader title="Quote Requests" description={`${data.total} total matching request${data.total === 1 ? "" : "s"}`}>
        <a href={`/api/admin/inquiries/export${exportQs ? `?${exportQs}` : ""}`} className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold hover:border-hemi hover:text-hemi">
          <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
        </a>
      </AdminPageHeader>

      <form method="get" action="/admin/inquiries" className="mb-5 flex flex-col gap-2 lg:flex-row" role="search">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
          <input name="q" type="search" defaultValue={filters.q} placeholder="Search name, email, phone, town, or message" aria-label="Search inquiries" className={cn(cls, "w-full pl-9")} />
        </div>
        <select name="status" defaultValue={filters.status ?? ""} aria-label="Filter by status" className={cls}>
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select name="service" defaultValue={filters.service ?? ""} aria-label="Filter by service" className={cls}>
          <option value="">All services</option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-charcoal px-4 py-2 text-sm font-semibold text-white">Apply</button>
        {(filters.q || filters.status || filters.service) && (
          <Link href="/admin/inquiries" className="self-center px-2 text-sm font-semibold text-zinc-600 hover:text-hemi">Clear</Link>
        )}
      </form>

      <div className={cn("grid gap-6", selected && "xl:grid-cols-[1.3fr_1fr]")}>
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          {data.items.length === 0 ? (
            <p className="p-12 text-center text-sm text-zinc-500">No quote requests match these filters.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {data.items.map((i) => (
                <li key={i.id}>
                  <Link href={qs({ id: i.id })} aria-current={selected?.id === i.id ? "true" : undefined} className={cn("flex items-center gap-4 px-5 py-4 hover:bg-zinc-50", selected?.id === i.id && "bg-orange-50/60")}>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{i.name}</p>
                      <p className="truncate text-sm text-zinc-500">{i.service} · {i.location}</p>
                      <p className="mt-0.5 truncate text-xs text-zinc-400">{i.email} · {i.phone}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <StatusBadge status={i.status} />
                      <span className="text-xs text-zinc-500">{formatDate(i.createdAt)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {data.pages > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-between border-t border-zinc-100 px-5 py-3 text-sm">
              {data.page > 1 ? (
                <Link href={qs({ page: String(data.page - 1), id: undefined })} className="inline-flex items-center gap-1 font-semibold hover:text-hemi"><ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous</Link>
              ) : <span />}
              <span className="text-zinc-500">Page {data.page} of {data.pages}</span>
              {data.page < data.pages ? (
                <Link href={qs({ page: String(data.page + 1), id: undefined })} className="inline-flex items-center gap-1 font-semibold hover:text-hemi">Next <ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>
              ) : <span />}
            </nav>
          )}
        </div>
        {selected && <InquiryDetail key={selected.id} inquiry={selected} closeHref={qs({ id: undefined })} />}
      </div>
    </>
  );
}
