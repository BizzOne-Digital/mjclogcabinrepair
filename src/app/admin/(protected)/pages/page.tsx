import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { getPageContentRaw } from "@/lib/data/admin";
import { PAGE_DEFAULTS, PAGE_KEYS, type PageKey } from "@/config/site";
import { AdminPageHeader } from "@/components/admin/page-header";
import { PageEditor } from "@/components/admin/page-editor";
import { cn } from "@/lib/utils";

export const metadata = { title: "Page Content" };
const LABEL: Record<PageKey, string> = { home: "Home", about: "About Us", services: "Services", testimonials: "Testimonials", contact: "Contact" };

export default async function PagesAdmin({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const page: PageKey = PAGE_KEYS.includes(sp.page as PageKey) ? (sp.page as PageKey) : "home";
  const values = await getPageContentRaw(page);
  return (
    <>
      <AdminPageHeader title="Page Content" description="Edit headlines, descriptions, CTA text, images, and SEO metadata. Changes go live immediately." />
      <nav aria-label="Pages" className="mb-6 flex gap-1 overflow-x-auto rounded-lg border border-zinc-200 bg-white p-1">
        {PAGE_KEYS.map((k) => (
          <Link key={k} href={`/admin/pages?page=${k}`} aria-current={k === page ? "page" : undefined} className={cn("shrink-0 rounded-md px-4 py-2 text-sm font-semibold", k === page ? "bg-hemi text-white" : "text-zinc-600 hover:bg-zinc-100")}>
            {LABEL[k]}
          </Link>
        ))}
      </nav>
      <PageEditor key={page} page={page} initial={values} defaults={PAGE_DEFAULTS[page] as Record<string, string>} />
    </>
  );
}
