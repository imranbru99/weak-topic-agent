import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/forms";
import { safeNext } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to a Weak Topic account.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = safeNext(Array.isArray(params.next) ? params.next[0] : params.next || "/dashboard");
  return (
    <article className="grid-2">
      <div>
        <PageIntro kicker="Accounts" title="Sign in" lede="Use the email and password an admin gave you, or the learner account you opened." />
        <p>
          Sample seats live in the README: admin, staff, and a learner. New here? <Link href="/register">Open a learner account</Link>.
        </p>
      </div>
      <LoginForm next={next} />
    </article>
  );
}
