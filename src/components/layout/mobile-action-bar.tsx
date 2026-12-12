import Link from "next/link";
import { FileText, Phone } from "lucide-react";
import { telHref } from "@/lib/utils";

/** Mobile-only fixed bar. The website layout adds bottom padding so it never covers content. */
export function MobileActionBar({ phone }: { phone: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-charcoal/95 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="grid grid-cols-2 gap-2.5">
        <a href={telHref(phone)} className="btn btn-outline-light !min-h-12 !px-3 !text-sm">
          <Phone className="h-4 w-4" aria-hidden="true" /> Call Now
        </a>
        <Link href="/contact#quote-form" className="btn btn-primary !min-h-12 !px-3 !text-sm">
          <FileText className="h-4 w-4" aria-hidden="true" /> Request a Quote
        </Link>
      </div>
    </div>
  );
}
