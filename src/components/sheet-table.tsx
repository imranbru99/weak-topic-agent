import Link from "next/link";
import { FiledName } from "@/components/bits";
import { formatDay } from "@/lib/format";
import type { SheetFilters } from "@/lib/types";

export type SheetRow = {
  id: string;
  title: string;
  course: string;
  notedOn: Date;
  filedName: string;
  filedScore: number | null;
  tieCount: number;
  user: { name: string; email: string };
  topics: Array<{ name: string; selfScore: number; filed: boolean }>;
};

export function SheetFiltersForm({
  action,
  filters,
  people,
}: {
  action: string;
  filters: SheetFilters;
  people?: Array<{ id: string; name: string }>;
}) {
  return (
    <form className="filters" action={action} method="get">
      <label>
        Search
        <input name="q" defaultValue={filters.q} placeholder="fractions" />
      </label>
      <label>
        Course
        <input name="course" defaultValue={filters.course} />
      </label>
      <label>
        From
        <input name="from" type="date" defaultValue={filters.from} />
      </label>
      <label>
        To
        <input name="to" type="date" defaultValue={filters.to} />
      </label>
      <label>
        Filing
        <select name="filed" defaultValue={filters.filed}>
          <option value="">Any</option>
          <option value="yes">Filed</option>
          <option value="no">Waiting</option>
        </select>
      </label>
      {filters.ties === "yes" ? <input type="hidden" name="ties" value="yes" /> : null}
      {people ? (
        <label>
          Learner
          <select name="ownerId" defaultValue={filters.ownerId}>
            <option value="">Everyone</option>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <button className="btn" type="submit">
        Filter
      </button>
    </form>
  );
}

export function SheetTable({ rows, hrefBase, showPerson }: { rows: SheetRow[]; hrefBase: string; showPerson: boolean }) {
  if (!rows.length) return <p className="empty">No sheets match this view.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Sheet</th>
            {showPerson ? <th>Learner</th> : null}
            <th>Scores</th>
            <th>Filed topic</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDay(row.notedOn)}</td>
              <td>
                <Link href={`${hrefBase}/${row.id}`}>{row.title}</Link>
                {row.course ? <div className="muted">{row.course}</div> : null}
              </td>
              {showPerson ? <td>{row.user.name}</td> : null}
              <td>
                {row.topics.map((topic) => (
                  <div key={topic.name}>
                    {topic.name} {topic.selfScore}
                  </div>
                ))}
              </td>
              <td>
                <FiledName name={row.filedName} />
                {row.filedScore !== null && row.filedScore !== undefined ? (
                  <div className="muted">
                    Self score {row.filedScore}
                    {row.tieCount > 1 ? ` · tie of ${row.tieCount}` : ""}
                  </div>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
