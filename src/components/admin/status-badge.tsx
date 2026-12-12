import { cn } from "@/lib/utils";

export const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  in_progress: "In Progress",
  completed: "Completed",
  archived: "Archived",
};

const STYLES: Record<string, string> = {
  new: "bg-orange-50 text-orange-700 ring-orange-200",
  contacted: "bg-blue-50 text-blue-700 ring-blue-200",
  in_progress: "bg-amber-50 text-amber-800 ring-amber-200",
  completed: "bg-green-50 text-green-700 ring-green-200",
  archived: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", STYLES[status] ?? STYLES.archived)}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
