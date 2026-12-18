import { useState } from "react";
export default function DataTable({ columns, rows }) {
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(page, pages);
  const start = (current - 1) * size;
  const btn = "rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40";
  return <div className="admin-card overflow-hidden">
    <div className="overflow-x-auto"><table className="min-w-full divide-y divide-slate-100">
      <thead className="bg-brand-light"><tr>{columns.map((c) => <th key={c.key} className="table-th">{c.label}</th>)}</tr></thead>
      <tbody className="divide-y divide-slate-100">
        {rows.slice(start, start + size).map((r, i) => <tr key={r.id || i} className="hover:bg-slate-50">{columns.map((c) => <td key={c.key} className="table-td">{c.render ? c.render(r) : r[c.key] || "-"}</td>)}</tr>)}
        {!rows.length && <tr><td colSpan={columns.length} className="p-10 text-center text-slate-500">No records found.</td></tr>}
      </tbody>
    </table></div>
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-3 text-sm">
      <label>Rows per page <select className="rounded-lg border border-slate-200 p-1" value={size} onChange={(e) => { setSize(+e.target.value); setPage(1); }}>{[5, 10, 25, 50].map((n) => <option key={n}>{n}</option>)}</select></label>
      <span>{rows.length ? start + 1 : 0}-{Math.min(start + size, rows.length)} of {rows.length}</span>
      <div className="flex items-center gap-2"><button className={btn} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><span>Page {current} of {pages}</span><button className={btn} disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></div>
    </div>
  </div>;
}
