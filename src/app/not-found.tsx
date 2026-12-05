import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap prose">
      <p className="kicker">Missing page</p>
      <h1>That page is not on this desk</h1>
      <p>The address does not match a public page, a sheet, or a studio screen.</p>
      <p>
        <Link href="/">Return to Weak Topic</Link>
      </p>
    </main>
  );
}
