"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#111110", color: "#FAF8F4", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, textAlign: "center", padding: 24 }}>
        <div>
          <h1>Something went wrong</h1>
          <p>Please try again or call (207) 631-7411.</p>
          <button type="button" onClick={reset} style={{ background: "#F86A00", color: "#fff", border: 0, borderRadius: 8, padding: "12px 24px", fontWeight: 700, cursor: "pointer" }}>
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
