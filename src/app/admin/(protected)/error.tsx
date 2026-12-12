"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-red-200 bg-white p-8 text-center">
      <h1 className="font-sans text-xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-sm text-zinc-600">The data could not be loaded. Check the database connection and try again.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-lg bg-hemi px-4 py-2 text-sm font-semibold text-white">
        Try again
      </button>
    </div>
  );
}
