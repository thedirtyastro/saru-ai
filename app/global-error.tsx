"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#04050a", color: "#eef2fb", fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100dvh", textAlign: "center", padding: 24 }}>
        <div>
          <h1 style={{ fontWeight: 500, fontSize: 28 }}>Something went wrong loading the site.</h1>
          <p style={{ color: "#a3a1b8" }}>Please try again.</p>
          <button onClick={reset} style={{ marginTop: 16, padding: "10px 20px", borderRadius: 12, border: "1px solid rgba(255,255,255,.2)", background: "transparent", color: "inherit", cursor: "pointer" }}>
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
