import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer } from "@/components/disclaimer";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "File the topic you feel least sure about",
  description:
    "Give each topic a self score from 0 to 10. Weak Topic files the lowest. A tie files the name that comes first alphabetically.",
};

export default async function HomePage() {
  const [posts, quotes, plans] = await Promise.all([
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  return (
    <div className="stack">
      <section className="hero">
        <div>
          <p className="kicker">Paper, and one red pencil line</p>
          <h1>File the topic you feel least sure about.</h1>
          <p className="lede">
            A learner writes a self score from 0 to 10 beside each topic. WEAK_TOPIC files the lowest score. When two
            topics share that score, the name that comes first alphabetically is filed. The number is not an exam result.
          </p>
          <div className="actions">
            <Link className="btn btn-ink" href="/register">
              Open a sheet
            </Link>
            <Link className="btn" href="/method">
              See the rule
            </Link>
          </div>
        </div>
        <aside className="card example">
          <p className="kicker">Saturday study list</p>
          <ul>
            <li>
              <span className="red-line">fractions</span>
              <span>4</span>
            </li>
            <li>
              <span>essays</span>
              <span>7</span>
            </li>
            <li>
              <span>graphs</span>
              <span>4</span>
            </li>
          </ul>
          <p>
            Filed topic: <strong className="red-line">fractions</strong>. Graphs is also a 4. Fractions comes first in the
            alphabet, so the line sits there.
          </p>
        </aside>
      </section>

      <section className="grid-3">
        <article className="card">
          <h2>Write the scores</h2>
          <p>One sheet, up to twelve topics, each with a whole number from 0 to 10 and a short margin note.</p>
        </article>
        <article className="card">
          <h2>Queue WEAK_TOPIC</h2>
          <p>Saving a sheet queues the job. An admin can also run due jobs from the studio, or with npm run jobs.</p>
        </article>
        <article className="card">
          <h2>Study the underlined name</h2>
          <p>The red line marks one topic. The other scores stay on the page so you can see why that name was filed.</p>
        </article>
      </section>

      <section className="grid-2">
        <div>
          <h2>From the journal</h2>
          <div className="stack">
            {posts.map((post) => (
              <article key={post.id} className="card">
                <h3>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p>{post.excerpt}</p>
              </article>
            ))}
          </div>
        </div>
        <div>
          <h2>What learners say</h2>
          <div className="stack">
            {quotes.map((quote) => (
              <blockquote key={quote.id} className="card">
                <p>{quote.quote}</p>
                <p className="muted">
                  {quote.name}, {quote.role}
                </p>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2>Seats on this install</h2>
        <div className="grid-3">
          {plans.map((plan) => (
            <article key={plan.id} className="card">
              <h3>{plan.name}</h3>
              <p className="stat">
                <b>{plan.price}</b>
                <span className="muted">{plan.period}</span>
              </p>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
        <p>
          <Link href="/pricing">Read the seats</Link>. There is no checkout on this site.
        </p>
      </section>
      <Disclaimer />
    </div>
  );
}
