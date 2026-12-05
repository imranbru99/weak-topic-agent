import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  await requirePermission("blog.write");
  return (
    <div className="stack">
      <PageIntro title="New post" lede="Write about self scores in plain language. Leave the model out of it." />
      <PostForm />
    </div>
  );
}
