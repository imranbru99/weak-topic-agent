"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f3ead7", color: "#2a2118", fontFamily: "Georgia, serif", padding: "2rem" }}>
        <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", fontSize: "0.78rem" }}>Weak Topic</p>
        <h1>The page could not be drawn</h1>
        <p>Something failed before the paper page could finish.</p>
        {error.digest ? <p>Reference {error.digest}.</p> : null}
        <button type="button" onClick={() => reset()} style={{ padding: "0.5rem 0.8rem" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
