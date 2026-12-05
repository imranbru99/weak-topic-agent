import type { Metadata } from "next";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Quotes" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <PageIntro title="Quotes" lede="Short lines shown on the public home page. Keep them about self scores, not grades." />
      <Flash saved={one(query.saved)} error={one(query.error)} />
      {quotes.map((quote) => (
        <form key={quote.id} action={saveTestimonial} className="card form-grid">
          <input type="hidden" name="id" value={quote.id} />
          <label>
            Name
            <input name="name" defaultValue={quote.name} required />
          </label>
          <label>
            Role
            <input name="role" defaultValue={quote.role} />
          </label>
          <label>
            Quote
            <textarea name="quote" defaultValue={quote.quote} required />
          </label>
          <label>
            Order
            <input name="sortOrder" type="number" defaultValue={quote.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={quote.published} />
            Published
          </label>
          <button className="btn" type="submit">
            Save quote
          </button>
        </form>
      ))}
      {quotes.map((quote) => (
        <form key={`${quote.id}-delete`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={quote.id} />
          <button className="btn btn-small" type="submit">
            Delete {quote.name}
          </button>
        </form>
      ))}
      <form action={saveTestimonial} className="card form-grid">
        <h2>New quote</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" />
        </label>
        <label>
          Quote
          <textarea name="quote" required />
        </label>
        <label>
          Order
          <input name="sortOrder" type="number" defaultValue={quotes.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          Published
        </label>
        <button className="btn btn-ink" type="submit">
          Add quote
        </button>
      </form>
    </div>
  );
}
