import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Journal desk" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div className="stack">
      <PageIntro title="Journal desk" lede="Published posts appear on the public journal." />
      <Flash saved={one(query.saved)} />
      <p>
        <Link className="btn btn-ink" href="/admin/blog/new">
          New post
        </Link>
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Day</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
                </td>
                <td>{post.published ? "Published" : "Draft"}</td>
                <td>{formatDay(post.publishedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
