import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const PATHS = [
  "",
  "/about",
  "/how-it-works",
  "/method",
  "/scale",
  "/features",
  "/pricing",
  "/faq",
  "/blog",
  "/contact",
  "/login",
  "/register",
  "/privacy",
  "/terms",
  "/disclaimer",
  "/boundaries",
  "/accessibility",
  "/server-error",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  let posts: Array<{ slug: string; updatedAt: Date }> = [];
  try {
    posts = await prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    });
  } catch {
    posts = [];
  }
  return [
    ...PATHS.map((path) => ({
      url: `${base}${path || "/"}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.6,
    })),
    ...posts.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
