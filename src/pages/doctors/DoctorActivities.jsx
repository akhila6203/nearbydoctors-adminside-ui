import { useState } from "react";
import { Search } from "lucide-react";
import StatusBadge from "../../components/common/StatusBadge";
import { get } from "../../utils/storage";
import { approvalOf, recordsOf } from "../../utils/people";

const day = (d) => String(d || "").slice(0, 10);
const MODES = ["All time", "Date", "Date range", "Month", "Year"];

export default function DoctorActivities() {
  const [q, setQ] = useState("");
  const [mode, setMode] = useState("All time");
  const [v, setV] = useState({ date: "", from: "", to: "", month: "", year: String(new Date().getFullYear()) });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const doctors = get("nd_users").filter((u) => u.role === "doctor");
  const all = doctors.flatMap((d) => [{ doctor: d.name, type: "Registration", text: "Submitted profile for approval", at: d.createdAt, status: approvalOf(d) }, ...recordsOf(d).log.map((l) => ({ ...l, doctor: d.name }))]).filter((r) => r.at);
  const inRange = (r) => { const x = day(r.at);
    return mode === "Date" ? !v.date || x === v.date : mode === "Date range" ? (!v.from || x >= v.from) && (!v.to || x <= v.to) : mode === "Month" ? !v.month || x.startsWith(v.month) : mode === "Year" ? !v.year || x.startsWith(v.year) : true; };
  const rows = all.filter((r) => inRange(r) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.at.localeCompare(a.at));
  const days = [...new Set(rows.map((r) => day(r.at)))];
  const inp = "admin-input sm:!w-auto";

  return <>
    <div className="admin-card mb-4 flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
      <label className="relative flex-1"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="admin-input pl-10" placeholder="Search doctor or activity..." value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <select aria-label="Filter by" className={inp} value={mode} onChange={(e) => setMode(e.target.value)}>{MODES.map((m) => <option key={m}>{m}</option>)}</select>
      {mode === "Date" && <input type="date" aria-label="Date" className={inp} value={v.date} onChange={set("date")} />}
      {mode === "Date range" && <><input type="date" aria-label="From" className={inp} value={v.from} onChange={set("from")} /><input type="date" aria-label="To" className={inp} value={v.to} onChange={set("to")} /></>}
      {mode === "Month" && <input type="month" aria-label="Month" className={inp} value={v.month} onChange={set("month")} />}
      {mode === "Year" && <select aria-label="Year" className={inp} value={v.year} onChange={set("year")}>{Array.from({ length: 6 }, (_, i) => String(new Date().getFullYear() - i)).map((y) => <option key={y}>{y}</option>)}</select>}
    </div>
    <p className="mb-3 text-slate-500">{rows.length} activities across {days.length} day(s)</p>
    <div className="space-y-4">{days.map((d) => { const list = rows.filter((r) => day(r.at) === d); return (
      <section key={d} className="admin-card overflow-hidden">
        <h3 className="flex items-center justify-between bg-brand-light px-4 py-3 font-bold text-navy"><span>{new Date(d + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</span><span className="text-sm text-brand">{list.length} activities</span></h3>
        <div className="divide-y divide-slate-100">{list.map((r, i) => <div key={i} className="grid items-center gap-2 px-4 py-3 sm:grid-cols-[90px_1.2fr_1fr_1.5fr_auto]">
          <span className="text-sm text-slate-500">{new Date(r.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span><b className="truncate text-navy">{r.doctor}</b><span className="font-semibold text-medical">{r.type}</span><span className="truncate text-slate-600">{r.text}</span><StatusBadge status={r.status || "-"} /></div>)}</div>
      </section>); })}
      {!days.length && <p className="admin-card p-10 text-center text-slate-500">No activities for this filter.</p>}
    </div>
  </>;
}
