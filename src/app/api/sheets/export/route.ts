import { NextResponse } from "next/server";
import { sheetInclude } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  const scope = new URL(request.url).searchParams.get("scope");
  const all = scope === "all";
  if (all && !can(user, "export.sheets")) return new NextResponse("Forbidden.", { status: 403 });

  const sheets = await prisma.topicSheet.findMany({
    where: all ? {} : { userId: user.id },
    include: sheetInclude,
    orderBy: [{ notedOn: "desc" }, { title: "asc" }],
  });

  const rows: Array<Array<string | number | boolean | null>> = [
    [
      "noted_on",
      "title",
      "course",
      "learner",
      "email",
      "topic",
      "self_score",
      "topic_filed",
      "sheet_filed_name",
      "sheet_filed_score",
      "tie_count",
      "filing_line",
    ],
  ];
  for (const sheet of sheets) {
    for (const topic of sheet.topics) {
      rows.push([
        isoDate(sheet.notedOn),
        sheet.title,
        sheet.course,
        sheet.user.name,
        sheet.user.email,
        topic.name,
        topic.selfScore,
        topic.filed,
        sheet.filedName,
        sheet.filedScore,
        sheet.tieCount,
        sheet.filingLine,
      ]);
    }
  }

  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="weak-topic-sheets.csv"',
    },
  });
}
