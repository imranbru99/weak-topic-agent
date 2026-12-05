import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="brand">
      <span className="brand-mark" aria-hidden="true" />
      <strong>Weak Topic</strong>
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker?: string; title: string; lede?: string }) {
  return (
    <header className="stack" style={{ marginBottom: "1rem" }}>
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Flash({
  saved,
  error,
  processed,
  completed,
  failed,
}: {
  saved?: string;
  error?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  const errors: Record<string, string> = {
    confirm: "Tick the confirm box before deleting.",
    self: "You cannot delete the account you are signed in with.",
    "last-admin": "Keep at least one active admin.",
    description: "Write a longer role description.",
    email: "Enter a valid support email.",
    sheet: "That sheet was not found.",
    duplicate: "WEAK_TOPIC is already queued for that sheet.",
    fields: "Check the fields and try again.",
    "admin-empty": "The admin role needs at least one permission.",
  };
  if (error && errors[error]) {
    return (
      <p className="flash flash-bad" role="alert">
        {errors[error]}
      </p>
    );
  }
  if (error) {
    return (
      <p className="flash flash-bad" role="alert">
        That action could not be finished.
      </p>
    );
  }
  if (saved) {
    const job =
      processed !== undefined
        ? ` Jobs processed: ${processed}. Completed: ${completed || "0"}. Failed: ${failed || "0"}.`
        : "";
    return (
      <p className="flash flash-ok" role="status">
        Saved.{job}
      </p>
    );
  }
  return null;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="empty">{children}</p>;
}

export function FiledName({ name }: { name: string }) {
  if (!name) return <span className="muted">Not filed yet</span>;
  return <span className="red-line">{name}</span>;
}
