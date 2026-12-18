import { useState } from "react";
import { Eye, Pencil, Trash2, X } from "lucide-react";
import DataTable from "../common/DataTable";
import StatusBadge from "../common/StatusBadge";
import { Info } from "../common/Tabs";
import { get, put, label, HIDE } from "../../utils/storage";
import { when } from "../../utils/people";

const CFG = {
  appointments: { key: "nd_appointments", one: "Appointment", states: ["Pending", "Fixed", "Continuous", "Completed", "Cancelled", "Rejected"], ongoing: ["Pending", "Fixed", "Continuous"] },
  quotes: { key: "nd_quote_requests", one: "Quote request", states: ["awaiting", "quoted", "accepted", "declined"], ongoing: ["awaiting", "quoted"] },
  opinions: { key: "nd_second_opinions", one: "Second opinion", states: ["Submitted", "Reviewing", "Completed"], ongoing: ["Submitted", "Reviewing"] },
};
const STAGE = { Pending: { stage: "pending", cancelled: false }, Fixed: { stage: "fixed", cancelled: false }, Continuous: { stage: "continuous", cancelled: false }, Completed: { stage: "completed", cancelled: false }, Cancelled: { cancelled: true }, Rejected: { stage: "rejected", cancelled: false } };
const flat = (o, p = "") => Object.entries(o || {}).flatMap(([k, v]) => HIDE.test(k) || k === "files" ? [] : Array.isArray(v) ? [[p + label(k), v.map((x) => typeof x === "object" ? x.name || x.text || JSON.stringify(x) : x).join(", ")]] : v && typeof v === "object" ? flat(v, label(k) + " - ") : [[p + label(k), String(v ?? "")]]);
const statusOf = (k, r) => r.status || (k === "quotes" ? "awaiting" : "Submitted");
const nameOf = (r) => r.name || r.patientName || r.patient?.name || "";
const phoneOf = (r) => r.phone || r.patient?.phone || "";
const same = (a, b) => (a.userId && a.userId === b.userId) || (phoneOf(a) && phoneOf(a) === phoneOf(b)) || (nameOf(a) && nameOf(a) === nameOf(b));
const small = "admin-btn-outline !px-3 !py-1";

export default function RequestsTab({ kind, all, onChange }) {
  const [pop, setPop] = useState(null);
  const [edit, setEdit] = useState(null);
  const c = CFG[kind];
  const rows = [...all[kind]].sort((a, b) => Number(c.ongoing.includes(statusOf(kind, b))) - Number(c.ongoing.includes(statusOf(kind, a))));
  const write = (k, list) => { put(CFG[k].key, list); onChange(); };
  const patch = (k, r, p) => write(k, get(CFG[k].key).map((x) => x.ref === r.ref ? { ...x, ...p } : x));
  const del = (k, r) => { if (confirm("Delete this record?")) { write(k, get(CFG[k].key).filter((x) => x.ref !== r.ref)); setPop(null); } };
  const openEdit = (k, r, followUp) => setEdit({ kind: k, row: r, followUp, status: statusOf(k, r), date: r.date || "", time: r.time || "", mode: r.mode || "online", note: r.adminNote || "" });
  const saveEdit = () => {
    const { kind: k, row, followUp } = edit;
    if (followUp) write(k, [{ ...row, ref: "ND" + Date.now().toString().slice(-6), reason: "Follow-up", followUpOf: row.ref, ...STAGE.Fixed, date: edit.date, time: edit.time, mode: edit.mode, createdAt: new Date().toISOString() }, ...get(CFG[k].key)]);
    else patch(k, row, { adminNote: edit.note, ...(k === "appointments" ? { date: edit.date, time: edit.time, mode: edit.mode, ...STAGE[edit.status] } : { status: edit.status }) });
    setEdit(null); setPop(null);
  };

  const cols = [
    { key: "p", label: "Patient", render: (r) => <span className="font-bold text-navy">{nameOf(r) || "-"}</span> },
    { key: "ref", label: "Ref" },
    { key: "d", label: "Date", render: (r) => kind === "appointments" ? `${r.date || "-"} ${r.time || ""}` : when(r.createdAt) },
    ...(kind === "appointments" ? [{ key: "m", label: "Mode", render: (r) => /online/i.test(r.mode || r.type || "") ? "Online" : "In-person" }] : []),
    { key: "s", label: "Status", render: (r) => <StatusBadge status={statusOf(kind, r)} /> },
    { key: "a", label: "Actions", render: (r) => <div className="flex flex-wrap items-center gap-1">
      <button title="View" className="icon-btn" onClick={() => setPop({ kind, row: r })}><Eye size={17} /></button>
      <button title="Edit" className="icon-btn" onClick={() => openEdit(kind, r)}><Pencil size={17} /></button>
      <button title="Delete" className="icon-btn text-[#E64B36]" onClick={() => del(kind, r)}><Trash2 size={17} /></button>
      {kind === "appointments" && r.status === "Pending" && <button className={small} onClick={() => patch(kind, r, STAGE.Fixed)}>Approve</button>}
      {kind === "appointments" && r.status === "Fixed" && <button className={small} onClick={() => patch(kind, r, STAGE.Completed)}>Complete</button>}
      {kind === "appointments" && r.status === "Completed" && <button className={small} onClick={() => openEdit(kind, r, true)}>Follow-up</button>}
    </div> },
  ];

  const history = pop ? Object.keys(CFG).flatMap((k) => all[k].filter((r) => same(r, pop.row) && !(k === pop.kind && r.ref === pop.row.ref)).map((r) => ({ k, r }))) : [];
  const ongoing = history.filter(({ k, r }) => CFG[k].ongoing.includes(statusOf(k, r)));
  const past = history.filter((h) => !ongoing.includes(h));
  const box = ({ k, r }) => <button key={k + r.ref} onClick={() => setPop({ kind: k, row: r })} className="rounded-2xl border border-slate-200 bg-white p-3 text-left hover:border-brand hover:bg-brand-light">
    <p className="text-sm font-bold text-navy">{CFG[k].one}</p><p className="text-xs text-slate-500">{r.ref} · {k === "appointments" ? r.date : when(r.createdAt)}</p><div className="mt-2"><StatusBadge status={statusOf(k, r)} /></div></button>;
  const docs = pop && (pop.row.files || pop.row.documents || pop.row.reports || []);
  const inp = "admin-input";

  return <>
    <DataTable columns={cols} rows={rows} />
    {pop && <div className="fixed inset-0 z-[70] grid place-items-start overflow-y-auto bg-navy/60 p-4" onClick={() => setPop(null)}><div className="mx-auto my-6 w-full max-w-3xl space-y-4 rounded-3xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase text-brand">{CFG[pop.kind].one} · {pop.row.ref}</p><h3 className="text-xl font-extrabold text-navy">{nameOf(pop.row) || "Patient"}</h3></div><span className="flex items-center gap-2"><StatusBadge status={statusOf(pop.kind, pop.row)} /><button aria-label="Close" onClick={() => setPop(null)}><X /></button></span></div>
      <Info items={[...flat(pop.row), ["Admin note", pop.row.adminNote]]} />
      <div className="rounded-2xl border border-slate-200 p-3"><b className="text-navy">Documents shared with this doctor ({docs.length})</b>{docs.map((f, i) => <p key={i} className="mt-1 text-sm">📄 {f.name || f}{f.size ? ` · ${Math.round(f.size / 1024)} KB` : ""}</p>)}{!docs.length && <p className="text-sm text-slate-400">No documents uploaded.</p>}<p className="mt-2 text-xs text-slate-400">Only this patient and the doctor(s) chosen on the request can see these.</p></div>
      <div className="flex gap-2"><button className="admin-btn flex items-center gap-2" onClick={() => openEdit(pop.kind, pop.row)}><Pencil size={16} />Edit</button><button className="admin-btn-outline flex items-center gap-2 !text-[#E64B36]" onClick={() => del(pop.kind, pop.row)}><Trash2 size={16} />Delete</button></div>
      {ongoing.length > 0 && <div><b className="text-navy">Ongoing with this patient</b><div className="mt-2 grid gap-2 sm:grid-cols-3">{ongoing.map(box)}</div></div>}
      <div><b className="text-navy">History with this patient ({past.length})</b><div className="mt-2 grid gap-2 sm:grid-cols-3">{past.map(box)}</div>{!past.length && <p className="mt-1 text-sm text-slate-400">No earlier records.</p>}</div>
    </div></div>}
    {edit && <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-navy/50 p-4"><div className="w-full max-w-lg space-y-3 rounded-2xl bg-white p-5">
      <b className="text-lg text-navy">{edit.followUp ? "Schedule follow-up consultation" : "Edit " + CFG[edit.kind].one.toLowerCase()}</b>
      {!edit.followUp && <select aria-label="Status" className={inp} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>{CFG[edit.kind].states.map((s) => <option key={s}>{s}</option>)}</select>}
      {edit.kind === "appointments" && <><input type="date" className={inp} value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /><input type="time" className={inp} value={edit.time} onChange={(e) => setEdit({ ...edit, time: e.target.value })} />
        <select className={inp} value={edit.mode} onChange={(e) => setEdit({ ...edit, mode: e.target.value })}><option value="online">Online</option><option value="clinic">In-person (clinic)</option></select></>}
      {!edit.followUp && <textarea rows="3" placeholder="Admin note / reply" className={inp} value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} />}
      <div className="flex gap-2"><button className="admin-btn" onClick={saveEdit}>Save</button><button className="admin-btn-outline" onClick={() => setEdit(null)}>Cancel</button></div>
    </div></div>}
  </>;
}
