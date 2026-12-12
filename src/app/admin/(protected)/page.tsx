import Link from "next/link";
import { FileText, HelpCircle, Images, Inbox, MessageSquareQuote, Settings, Wrench } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getDashboardStats } from "@/lib/data/admin";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { CleanupButton } from "@/components/admin/cleanup-button";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const s = await getDashboardStats();
  const cards = [
    { label: "New quote requests", value: s.newInquiries, href: "/admin/inquiries?status=new", icon: Inbox, highlight: s.newInquiries > 0 },
    { label: "Total quote requests", value: s.totalInquiries, href: "/admin/inquiries", icon: Inbox },
    { label: "Published services", value: s.services, href: "/admin/services", icon: Wrench },
    { label: "Published testimonials", value: s.testimonials, href: "/admin/testimonials", icon: MessageSquareQuote, note: s.pendingTestimonials ? `${s.pendingTestimonials} draft` : undefined },
  ];
  const actions = [
    { href: "/admin/pages", label: "Edit page content", icon: FileText },
    { href: "/admin/gallery", label: "Manage gallery", icon: Images },
    { href: "/admin/testimonials", label: "Add a testimonial", icon: MessageSquareQuote },
    { href: "/admin/faqs", label: "Edit FAQs", icon: HelpCircle },
    { href: "/admin/settings", label: "Contact info & logo", icon: Settings },
  ];
  return (
    <>
      <AdminPageHeader title="Dashboard" description={`Signed in as ${admin.email}`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, href, icon: Icon, highlight, note }) => (
          <Link key={label} href={href} className={`rounded-xl border bg-white p-5 transition-shadow hover:shadow-md ${highlight ? "border-hemi/40 ring-1 ring-hemi/20" : "border-zinc-200"}`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-600">{label}</p>
              <Icon className={`h-5 w-5 ${highlight ? "text-hemi" : "text-zinc-400"}`} aria-hidden="true" />
            </div>
            <p className="mt-3 text-3xl font-bold">{value}</p>
            {note && <p className="mt-1 text-xs text-zinc-500">{note}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-xl border border-zinc-200 bg-white" aria-labelledby="recent-title">
          <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
            <h2 id="recent-title" className="font-sans font-bold">Recent quote requests</h2>
            <Link href="/admin/inquiries" className="text-sm font-semibold text-hemi">View all</Link>
          </div>
          {s.recent.length === 0 ? (
            <p className="p-8 text-center text-sm text-zinc-500">No quote requests yet. New submissions from the Contact page will appear here.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {s.recent.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/inquiries?id=${r.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-zinc-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{r.name}</p>
                      <p className="truncate text-sm text-zinc-500">{r.service} · {r.location}</p>
                    </div>
                    <StatusBadge status={r.status} />
                    <span className="hidden text-xs text-zinc-500 sm:block">{formatDate(r.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5" aria-labelledby="qa-title">
          <h2 id="qa-title" className="font-sans font-bold">Quick actions</h2>
          <ul className="mt-4 space-y-2">
            {actions.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 text-sm font-semibold hover:border-hemi hover:text-hemi">
                  <Icon className="h-4 w-4" aria-hidden="true" /> {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-zinc-100 pt-5">
            <p className="text-sm text-zinc-600">{s.uploads} stored image uploads · {s.gallery} gallery images · {s.faqs} FAQs</p>
            <CleanupButton />
          </div>
        </section>
      </div>
    </>
  );
}
