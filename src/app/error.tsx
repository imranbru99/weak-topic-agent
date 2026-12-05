"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap prose">
      <p className="kicker">Weak Topic</p>
      <h1>This page did not finish</h1>
      <p>The install hit a problem while drawing the page. Your saved sheets are still in the database.</p>
      {error.digest ? <p>Reference {error.digest}.</p> : null}
      <button className="btn btn-ink" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
