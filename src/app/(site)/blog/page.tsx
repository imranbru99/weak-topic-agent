import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on self scores, alphabetical ties, and the red line under a weak topic.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <article>
      <PageIntro kicker="Journal" title="Notes from the studio" lede="Essays about how to read a self score, and how a tie is filed." />
      <div className="stack">
        {posts.map((post) => (
          <section key={post.id} className="card">
            <p className="kicker">
              {formatDay(post.publishedAt)} · {post.authorName}
            </p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </section>
        ))}
        {posts.length === 0 ? <p className="empty">The journal is empty.</p> : null}
      </div>
    </article>
  );
}
