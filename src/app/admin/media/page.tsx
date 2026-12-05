import type { Metadata } from "next";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Media register" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="stack">
      <PageIntro title="Media register" lede="Paths already on this install. The form does not upload a file." />
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <div className="grid-2">
        {assets.map((asset) => (
          <article key={asset.id} className="card stack">
            <p>
              <a href={asset.path}>{asset.path}</a>
            </p>
            <form action={saveMedia} className="form-grid">
              <input type="hidden" name="id" value={asset.id} />
              <label>
                Name
                <input name="name" defaultValue={asset.name} required />
              </label>
              <label>
                Path
                <input name="path" defaultValue={asset.path} required />
              </label>
              <label>
                MIME
                <input name="mime" defaultValue={asset.mime} />
              </label>
              <label>
                Note
                <textarea name="note" defaultValue={asset.note} />
              </label>
              <button className="btn" type="submit">
                Save
              </button>
            </form>
            <form action={deleteMedia}>
              <input type="hidden" name="id" value={asset.id} />
              <button className="btn btn-small" type="submit">
                Remove from register
              </button>
            </form>
          </article>
        ))}
      </div>
      <form action={saveMedia} className="card form-grid">
        <h2>Add a path</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" placeholder="/pencil-rule.svg" required />
        </label>
        <label>
          MIME
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <textarea name="note" />
        </label>
        <button className="btn btn-ink" type="submit">
          Add to the register
        </button>
      </form>
    </div>
  );
}
