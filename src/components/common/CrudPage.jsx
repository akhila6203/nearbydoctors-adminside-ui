import { useState } from "react";
import { Eye, Pencil, Trash2, Check, X } from "lucide-react";
import DataTable from "./DataTable";
import Toolbar from "./Toolbar";
import StatusBadge from "./StatusBadge";
import Field from "./Field";
import DetailsView from "./DetailsView";
import { get, put, label, isImg, HIDE } from "../../utils/storage";
import { load, keyOf } from "../../utils/records";

export default function CrudPage({ page, columns, fields, addLabel, approval }) {
  const [, setTick] = useState(0);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const [panel, setPanel] = useState(null);
  const rows = load(page), key = keyOf(page);
  const status = (r) => label(r.approval || r.status || (approval ? "pending" : "active"));
  const shown = rows.filter((r) => (filter === "All" || status(r) === filter) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const change = (row, next) => {
    if (row._src) {
      const [id, k, i] = row._src;
      put("nd_users", get("nd_users").map((u) => u.id !== id ? u : { ...u, extra: { ...u.extra, [k]: u.extra[k].filter((_, n) => n !== i) } }));
    } else {
      const same = (r) => row.id ? r.id === row.id : JSON.stringify(r) === JSON.stringify(row);
      put(key, next ? get(key).map((r) => same(r) ? next : r) : get(key).filter((r) => !same(r)));
    }
    setTick((n) => n + 1);
  };
  const save = (e) => {
    e.preventDefault();
    if (panel.mode === "add") { if (!put(key, [{ ...panel.row, id: "a" + Date.now() }, ...get(key)])) return; }
    else change(panel.original, panel.row);
    setPanel(null);
  };
  const actions = { key: "actions", label: "Actions", render: (r) => <div className="flex gap-1">
    <button title="View" className="icon-btn" onClick={() => setPanel({ mode: "view", row: r })}><Eye size={17} /></button>
    {!r._src && <button title="Edit" className="icon-btn" onClick={() => setPanel({ mode: "edit", row: { ...r }, original: r })}><Pencil size={17} /></button>}
    <button title="Delete" className="icon-btn text-[#E64B36]" onClick={() => confirm("Delete this record?") && change(r)}><Trash2 size={17} /></button>
    {approval && <><button title="Approve" className="icon-btn text-brand" onClick={() => change(r, { ...r, approval: "approved" })}><Check size={17} /></button><button title="Reject" className="icon-btn text-[#E64B36]" onClick={() => change(r, { ...r, approval: "rejected" })}><X size={17} /></button></>}
  </div> };
  const cols = [...columns.map((k) => ({ key: k, label: label(k), render: (r) => k === "status" ? <StatusBadge status={status(r)} /> : isImg(r[k]) ? <img src={r[k]} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="block max-w-[240px] truncate">{r[k] || "-"}</span> })), actions];
  const editable = fields || Object.keys(panel?.row || {}).filter((k) => !HIDE.test(k) && !["role", "approval"].includes(k) && typeof panel.row[k] === "string");

  return <>
    <Toolbar search={q} onSearch={setQ} filter={filter} onFilter={setFilter} options={[...new Set(rows.map(status))]}>
      {addLabel && <button className="admin-btn" onClick={() => setPanel({ mode: "add", row: { status: "Active", ...(fields.includes("rating") && { rating: "5" }) } })}>+ {addLabel}</button>}
    </Toolbar>
    <DataTable columns={cols} rows={shown} />
    {panel && <div className="fixed inset-0 z-[60] flex justify-end bg-navy/50">
      <form onSubmit={save} className="h-full w-full max-w-xl space-y-3 overflow-y-auto bg-white p-5">
        <div className="flex justify-between"><b className="text-lg text-navy">{label(panel.mode)}</b><button type="button" aria-label="Close" onClick={() => setPanel(null)}><X /></button></div>
        {panel.mode === "view" ? <DetailsView row={panel.row} withHistory={page === "Patients" || approval} />
          : <>{editable.map((k) => <Field key={k} k={k} value={panel.row[k]} onChange={(v) => setPanel((p) => ({ ...p, row: { ...p.row, [k]: v } }))} />)}<button className="admin-btn w-full">Save</button></>}
      </form>
    </div>}
  </>;
}
