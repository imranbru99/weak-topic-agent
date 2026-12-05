import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Pencil, Desk, and Studio seats for a Weak Topic install. There is no checkout.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article>
      <PageIntro
        kicker="Seats"
        title="Pricing without a card form"
        lede="These seats describe who can do what on an install. To open a staff or admin seat, write to the studio. Payment is arranged outside this site."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <section key={plan.id} className="card stack">
            <h2>{plan.name}</h2>
            <p className="stat">
              <b>{plan.price}</b>
              <span className="muted">{plan.period}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p>
        <Link href="/contact">Ask the studio</Link> if you need a Desk or Studio seat.
      </p>
    </article>
  );
}
