import { Star } from "lucide-react";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  const r = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className={className} role="img" aria-label={`${r} out of 5 stars`}>
      <span className="flex gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} className={`h-4 w-4 ${i < r ? "fill-hemi text-hemi" : "text-beige"}`} aria-hidden="true" />
        ))}
      </span>
    </span>
  );
}
