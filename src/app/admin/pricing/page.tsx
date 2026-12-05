import type { Metadata } from "next";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Pricing desk" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PricingAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <PageIntro title="Pricing copy" lede="These words describe seats. They do not charge a card." />
      <Flash saved={one(query.saved)} error={one(query.error)} />
      {plans.map((plan) => (
        <form key={plan.id} action={savePlan} className="card form-grid">
          <input type="hidden" name="id" value={plan.id} />
          <label>
            Name
            <input name="name" defaultValue={plan.name} required />
          </label>
          <label>
            Price
            <input name="price" defaultValue={plan.price} required />
          </label>
          <label>
            Period
            <input name="period" defaultValue={plan.period} />
          </label>
          <label>
            Description
            <textarea name="description" defaultValue={plan.description} />
          </label>
          <label>
            Features, one per line
            <textarea name="features" defaultValue={plan.features} required />
          </label>
          <label>
            Order
            <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
            Highlight on the public page
          </label>
          <button className="btn" type="submit">
            Save plan
          </button>
        </form>
      ))}
      {plans.map((plan) => (
        <form key={`${plan.id}-delete`} action={deletePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="btn btn-small" type="submit">
            Delete {plan.name}
          </button>
        </form>
      ))}
    </div>
  );
}
