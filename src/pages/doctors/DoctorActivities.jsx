import { useState } from "react";
import { Search } from "lucide-react";
import DataTable from "../../components/common/DataTable";
import StatusBadge from "../../components/common/StatusBadge";
import { get } from "../../utils/storage";
import { approvalOf, recordsOf } from "../../utils/people";

const day = (d) => String(d || "").slice(0, 10);
const MODES = ["All time", "Date", "Date range", "Month", "Year"];
const TYPES = ["Registration", "Appointment", "Quote", "Second opinion", "Blog"];

export default function DoctorActivities() {
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [mode, setMode] = useState("All time");
  const [v, setV] = useState({ date: "", from: "", to: "", month: "", year: String(new Date().getFullYear()) });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const all = get("nd_users").filter((u) => u.role === "doctor").flatMap((d) => [{ doctor: d.name, type: "Registration", text: "Submitted profile for approval", at: d.createdAt, status: approvalOf(d) }, ...recordsOf(d).log.map((l) => ({ ...l, doctor: d.name }))]).filter((r) => r.at);
  const inRange = (r) => { const x = day(r.at); return mode === "Date" ? !v.date || x === v.date : mode === "Date range" ? (!v.from || x >= v.from) && (!v.to || x <= v.to) : mode === "Month" ? !v.month || x.startsWith(v.month) : mode === "Year" ? !v.year || x.startsWith(v.year) : true; };
  const rows = all.filter((r) => inRange(r) && (type === "All" || r.type === type) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.at.localeCompare(a.at)).map((r, i) => ({ ...r, id: i }));
  const inp = "admin-input lg:!w-auto";
  const cols = [
    { key: "date", label: "Date", render: (r) => <span className="whitespace-nowrap font-semibold text-navy">{new Date(r.at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span> },
    { key: "time", label: "Time", render: (r) => new Date(r.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) },
    { key: "doctor", label: "Doctor", render: (r) => <b className="text-navy">{r.doctor}</b> },
    { key: "type", label: "Activity", render: (r) => <span className="rounded-full bg-brand-light px-3 py-1 text-sm font-semibold text-brand">{r.type}</span> },
    { key: "text", label: "Details", render: (r) => <span className="block max-w-[320px] truncate">{r.text}</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "-"} /> },
  ];

  return <>
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">{TYPES.map((t) => <button key={t} onClick={() => setType(type === t ? "All" : t)} className={`rounded-2xl border p-3 text-left transition ${type === t ? "border-brand bg-brand text-white" : "border-slate-200 bg-white hover:bg-brand-light"}`}><p className="text-2xl font-extrabold">{all.filter((r) => r.type === t).length}</p><p className="text-sm">{t}</p></button>)}</div>
    <div className="admin-card mb-4 flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
      <label className="relative flex-1"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="admin-input pl-10" placeholder="Search doctor or activity..." value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <select aria-label="Filter by" className={inp} value={mode} onChange={(e) => setMode(e.target.value)}>{MODES.map((m) => <option key={m}>{m}</option>)}</select>
      {mode === "Date" && <input type="date" aria-label="Date" className={inp} value={v.date} onChange={set("date")} />}
      {mode === "Date range" && <><input type="date" aria-label="From" className={inp} value={v.from} onChange={set("from")} /><input type="date" aria-label="To" className={inp} value={v.to} onChange={set("to")} /></>}
      {mode === "Month" && <input type="month" aria-label="Month" className={inp} value={v.month} onChange={set("month")} />}
      {mode === "Year" && <select aria-label="Year" className={inp} value={v.year} onChange={set("year")}>{Array.from({ length: 6 }, (_, i) => String(new Date().getFullYear() - i)).map((y) => <option key={y}>{y}</option>)}</select>}
    </div>
    <DataTable columns={cols} rows={rows} />
  </>;
}
