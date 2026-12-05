import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";

export const metadata: Metadata = {
  title: "Open an account",
  description: "Create a learner account and start a self-score sheet.",
};

export default function RegisterPage() {
  return (
    <article className="grid-2">
      <div>
        <PageIntro
          kicker="Learners"
          title="Open a sheet"
          lede="Registration creates a USER account. It cannot create a staff or admin seat."
        />
        <p>
          Already have a seat? <Link href="/login">Sign in</Link>.
        </p>
      </div>
      <RegisterForm />
    </article>
  );
}
