import { cn } from "@/lib/utils";

type Props = {
  label: string;
  title: string;
  text?: string;
  align?: "center" | "left";
  tone?: "light" | "dark";
  className?: string;
  as?: "h1" | "h2";
  id?: string;
};

export function SectionHeading({ label, title, text, align = "center", tone = "light", className, as: Tag = "h2", id }: Props) {
  const dark = tone === "dark";
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl", className)}>
      <p className={cn("eyebrow", dark ? "text-hemi" : "text-hemi-text", align === "center" && "justify-center")}>
        <span className="accent-line" aria-hidden="true" />
        {label}
        {align === "center" && <span className="accent-line" aria-hidden="true" />}
      </p>
      <Tag
        id={id}
        className={cn(
          "mt-4 text-[2rem] leading-[1.12] font-bold sm:text-4xl lg:text-[2.85rem]",
          dark ? "text-warm-white" : "text-ink",
        )}
      >
        {title}
      </Tag>
      {text && (
        <p className={cn("mt-5 text-base leading-relaxed sm:text-lg", dark ? "text-white/75" : "text-warm-gray")}>{text}</p>
      )}
    </div>
  );
}
