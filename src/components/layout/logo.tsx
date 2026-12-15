import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Uses the admin-uploaded logo when set; otherwise a temporary branded text mark. */
export function Logo({ logoUrl, name, className, imageClassName }: { logoUrl?: string; name: string; className?: string; imageClassName?: string }) {
  const hasLogo = logoUrl && (logoUrl.startsWith("/api/uploads/") || logoUrl.startsWith("/images/"));
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-3", className)} aria-label={`${name} home`}>
      {hasLogo ? (
        <Image src={logoUrl} alt={name} width={441} height={400} className={cn("h-12 w-auto rounded-md bg-white object-contain p-1 sm:h-14", imageClassName)} priority />
      ) : (
        <span className="flex items-center gap-3">
          <svg viewBox="0 0 48 40" className="h-10 w-12 shrink-0 sm:h-11" aria-hidden="true">
            <path d="M24 3 3 22h6v15h30V22h6L24 3Z" fill="none" stroke="#F86A00" strokeWidth="3" strokeLinejoin="round" />
            <path d="M13 26h22M13 31h22M13 36h22" stroke="#FAF8F4" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M30 6.5V3h5v8" fill="none" stroke="#FAF8F4" strokeWidth="2.4" strokeLinejoin="round" />
          </svg>
          <span className="flex flex-col leading-none">
            <span className="font-serif text-2xl font-extrabold tracking-wide text-hemi sm:text-[1.7rem]">MJC</span>
            <span className="mt-1 text-[0.62rem] font-bold tracking-[0.22em] text-warm-white uppercase sm:text-[0.68rem]">
              Log Cabin Repair
            </span>
          </span>
        </span>
      )}
    </Link>
  );
}
