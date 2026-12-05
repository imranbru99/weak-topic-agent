import type { Metadata } from "next";
import Link from "next/link";
import { FiledName, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Filings" };

export default async function FilingsPage() {
  await requirePermission("sheets.read.all");
  const sheets = await prisma.topicSheet.findMany({
    where: { filedName: { not: "" } },
    include: { user: true, topics: { orderBy: { name: "asc" } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div className="stack">
      <PageIntro title="Filings" lede="The topic WEAK_TOPIC underlined, with the sentence stored on the sheet." />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Sheet</th>
              <th>Learner</th>
              <th>Filed</th>
              <th>Line</th>
            </tr>
          </thead>
          <tbody>
            {sheets.map((sheet) => (
              <tr key={sheet.id}>
                <td>{formatDay(sheet.notedOn)}</td>
                <td>
                  <Link href={`/admin/sheets/${sheet.id}`}>{sheet.title}</Link>
                </td>
                <td>{sheet.user.name}</td>
                <td>
                  <FiledName name={sheet.filedName} /> {sheet.filedScore}
                  {sheet.tieCount > 1 ? ` · tie ${sheet.tieCount}` : ""}
                </td>
                <td>{sheet.filingLine}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
