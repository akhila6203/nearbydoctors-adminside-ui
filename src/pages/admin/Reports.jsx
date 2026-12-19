import { useState } from "react";
import { Download } from "lucide-react";
import { countOf, monthly, snapshot } from "../../utils/stats";
import { downloadCsv } from "../../utils/csv";
import { approvalOf } from "../../utils/people";
import useLive from "../../utils/useLive";

const RANGES = { "Last 7 days": 7, "Last 30 days": 30, "Last 90 days": 90, "This year": "year", "All time": 0 };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const STATES = { appts: ["Pending", "Fixed", "Continuous", "Completed", "Rejected", "Cancelled"], quotes: ["New", "Quoted", "Accepted", "Confirmed", "Completed", "Closed"], ops: ["New", "Quoted", "Accepted", "Scheduled", "Completed", "Closed"] };

export default function Reports() {
  useLive(10000);
  const [range, setRange] = useState("Last 30 days");
  const s = snapshot();
  const r = RANGES[range];
  const from = r === "year" ? new Date(new Date().getFullYear(), 0, 1) : r ? new Date(Date.now() - r * 864e5) : null;
  const within = (rows) => rows.filter((x) => !from || (x.createdAt && new Date(x.createdAt) >= from));
  const appts = within(s.appts), quotes = within(s.quotes), ops = within(s.ops), blogs = within(s.blogs);
  const done = (rows, st) => (rows.length ? Math.round((countOf(rows, st) / rows.length) * 100) : 0);
  const bars = monthly([...s.appts, ...s.quotes, ...s.ops]);
  const top = Math.max(...bars, 1);

  const perDoctor = s.doctors.filter((d) => approvalOf(d) === "approved").map((d) => {
    const a = appts.filter((x) => (x.doctor || x.doctorId) === d.id), q = quotes.filter((x) => x.doctorId === d.id), o = ops.filter((x) => x.doctorId === d.id);
    return { name: d.name, speciality: d.speciality || "-", appts: a.length, completed: countOf(a, "Completed"), quotes: q.length, opinions: o.length, blogs: blogs.filter((b) => b.doctorId === d.id).length };
  }).sort((x, y) => y.appts + y.quotes + y.opinions - (x.appts + x.quotes + x.opinions));
  const bySpeciality = Object.entries(perDoctor.reduce((m, d) => ({ ...m, [d.speciality]: (m[d.speciality] || 0) + d.appts + d.quotes + d.opinions }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxSpec = Math.max(...bySpeciality.map((x) => x[1]), 1);
  const exportCsv = () => downloadCsv("doctor-report.csv", [["Doctor", "Speciality", "Appointments", "Completed", "Quote requests", "Second opinions", "Blogs"], ...perDoctor.map((d) => [d.name, d.speciality, d.appts, d.completed, d.quotes, d.opinions, d.blogs])]);

  const Block = ({ title, rows, states, cur }) => <section className="admin-card p-5">
    <div className="mb-3 flex items-baseline justify-between"><h3 className="font-bold text-navy">{title}</h3><b className="text-2xl text-brand">{rows.length}</b></div>
    {states.map((x) => <div key={x} className="mb-2"><div className="mb-1 flex justify-between text-sm"><span className="text-slate-600">{x}</span><b className="text-navy">{countOf(rows, x)}</b></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand" style={{ width: `${rows.length ? (countOf(rows, x) / rows.length) * 100 : 0}%` }} /></div></div>)}
    <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-500">{done(rows, cur)}% {cur.toLowerCase()}</p>
  </section>;

  return <div className="space-y-5">
    <div className="admin-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <label className="flex items-center gap-3 font-semibold text-navy">Period<select className="admin-input sm:!w-48" value={range} onChange={(e) => setRange(e.target.value)}>{Object.keys(RANGES).map((x) => <option key={x}>{x}</option>)}</select></label>
      <div className="flex items-center gap-4"><span className="flex items-center gap-2 text-sm text-slate-500"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />Live data</span><button className="admin-btn-outline flex items-center gap-2" onClick={exportCsv}><Download size={16} />Export doctors CSV</button></div>
    </div>
    <div className="grid gap-5 lg:grid-cols-3"><Block title="Appointments" rows={appts} states={STATES.appts} cur="Completed" /><Block title="Quote requests" rows={quotes} states={STATES.quotes} cur="Completed" /><Block title="Second opinions" rows={ops} states={STATES.ops} cur="Completed" /></div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
      <section className="admin-card p-5"><h3 className="font-bold text-navy">Monthly requests, {new Date().getFullYear()}</h3>
        <div className="mt-5 flex h-44 items-end gap-2 border-b border-l border-slate-100 px-2 pb-2">{bars.map((n, i) => <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${MONTHS[i]}: ${n}`}><span className="text-xs text-slate-400">{n || ""}</span><div style={{ height: `${Math.max((n / top) * 85, n ? 4 : 1)}%` }} className={`w-full rounded-t-md ${i === new Date().getMonth() ? "bg-brand" : "bg-[#CFE8E1]"}`} /></div>)}</div>
        <div className="mt-2 flex justify-between text-xs text-slate-400">{MONTHS.map((m) => <span key={m}>{m}</span>)}</div></section>
      <section className="admin-card p-5"><h3 className="mb-3 font-bold text-navy">Busiest specialities</h3>{bySpeciality.map(([n, v]) => <div key={n} className="mb-3"><div className="mb-1 flex justify-between text-sm"><span className="text-slate-600">{n}</span><b className="text-navy">{v}</b></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-medical" style={{ width: `${(v / maxSpec) * 100}%` }} /></div></div>)}{!bySpeciality.length && <p className="text-slate-500">No data yet.</p>}</section>
    </div>
    <section className="admin-card overflow-hidden"><h3 className="p-5 pb-3 font-bold text-navy">Doctor performance</h3>
      <div className="overflow-x-auto"><table className="min-w-full text-left"><thead className="bg-brand-light"><tr>{["Doctor", "Speciality", "Appointments", "Completed", "Quotes", "Second opinions", "Blogs"].map((h) => <th key={h} className="table-th">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">{perDoctor.map((d) => <tr key={d.name} className="hover:bg-slate-50"><td className="table-td font-bold text-navy">{d.name}</td><td className="table-td">{d.speciality}</td><td className="table-td">{d.appts}</td><td className="table-td">{d.completed}</td><td className="table-td">{d.quotes}</td><td className="table-td">{d.opinions}</td><td className="table-td">{d.blogs}</td></tr>)}{!perDoctor.length && <tr><td colSpan="7" className="p-8 text-center text-slate-500">No doctors yet.</td></tr>}</tbody></table></div></section>
  </div>;
}









// import { Download } from "lucide-react";
// import PageTitle from "../../components/PageTitle";
// export default function Reports(){return <><PageTitle title="Reports" description="High-level reporting for platform activity and service requests." action={<button className="admin-btn-outline"><Download size={16}/> Export report</button>}/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[{t:"Doctor registrations",v:"248",d:"Total doctor accounts"},{t:"Patient registrations",v:"3,842",d:"Total patient accounts"},{t:"Appointments",v:"186",d:"Current month"},{t:"Quote requests",v:"74",d:"Current month"},{t:"Second opinions",v:"52",d:"Current month"},{t:"Doctor blogs",v:"31",d:"Submitted this month"}].map(x=><div key={x.t} className="admin-card p-5"><p className="text-sm text-slate-500">{x.t}</p><p className="mt-2 text-3xl font-extrabold text-navy">{x.v}</p><p className="mt-1 text-xs text-slate-400">{x.d}</p></div>)}</div></>;}
