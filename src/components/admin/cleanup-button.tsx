"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { useToast } from "./toast";

export function CleanupButton() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const res = await fetch("/api/admin/uploads/cleanup", { method: "POST" });
        const body = await res.json().catch(() => ({}));
        setBusy(false);
        if (res.ok && body.success) toast("success", `Cleanup complete: removed ${body.removed} unused image(s).`);
        else toast("error", body.error || "Cleanup failed.");
      }}
      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-semibold hover:bg-zinc-50"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
      Remove unused uploads
    </button>
  );
}
