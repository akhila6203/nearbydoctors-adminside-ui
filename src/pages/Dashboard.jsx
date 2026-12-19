import { Link } from "react-router-dom";
import { Activity, ArrowRight, ArrowUpRight, CalendarDays, ClipboardList, Stethoscope, Users } from "lucide-react";
import PageTitle from "../components/PageTitle";
import StatusBadge from "../components/common/StatusBadge";
import { countOf, inMonth, monthly, snapshot } from "../utils/stats";
import { approvalOf, recordsOf, when } from "../utils/people";
import { downloadCsv } from "../utils/csv";
import useLive from "../utils/useLive";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Dashboard() {
  useLive();
  const s = snapshot();
  const pending = s.doctors.filter((d) => approvalOf(d) === "pending");
  const waiting = { appts: countOf(s.appts, "Pending"), quotes: countOf(s.quotes, "New"), ops: countOf(s.ops, "New"), blogs: s.blogs.filter((b) => b.status === "Pending").length };
  const stats = [
    { label: "Total doctors", value: s.doctors.length, note: `${pending.length} waiting for approval`, icon: Stethoscope, tint: "bg-blue-50 text-blue-700", to: "/doctors/registrations" },
    { label: "Registered patients", value: s.patients.length, note: `${inMonth(s.patients)} joined this month`, icon: Users, tint: "bg-emerald-50 text-emerald-700", to: "/patients" },
    { label: "Appointments", value: s.appts.length, note: `${waiting.appts} awaiting action`, icon: CalendarDays, tint: "bg-violet-50 text-violet-700", to: "/appointments" },
    { label: "Quote requests", value: s.quotes.length, note: `${waiting.quotes} new requests`, icon: ClipboardList, tint: "bg-amber-50 text-amber-700", to: "/quotes" },
  ];
  const bars = monthly([...s.appts, ...s.quotes, ...s.ops]);
  const top = Math.max(...bars, 1);
  const now = new Date().getMonth();
  const recent = s.doctors.flatMap((d) => recordsOf(d).log.map((l) => ({ ...l, doctor: d.name }))).filter((r) => r.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
  const summary = [["Appointments awaiting confirmation", waiting.appts, s.appts.length, "/appointments"], ["Quotes awaiting response", waiting.quotes, s.quotes.length, "/quotes"], ["Second opinions awaiting response", waiting.ops, s.ops.length, "/second-opinions"], ["Blogs under review", waiting.blogs, s.blogs.length, "/doctors/approved"]];
  const exportOverview = () => downloadCsv("overview.csv", [["Metric", "Value"], ["Doctors", s.doctors.length], ["Pending doctor approvals", pending.length], ["Patients", s.patients.length], ["Appointments", s.appts.length], ["Pending appointments", waiting.appts], ["Quote requests", s.quotes.length], ["New quote requests", waiting.quotes], ["Second opinions", s.ops.length], ["New second opinions", waiting.ops]]);

  return <div>
    <PageTitle action={<button className="admin-btn-outline flex items-center gap-2" onClick={exportOverview}><ArrowUpRight size={16} />Export overview</button>} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, note, icon: Icon, tint, to }) => <Link key={label} to={to} className="admin-card p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
        <span className={`grid h-11 w-11 place-items-center rounded-xl ${tint}`}><Icon size={21} /></span>
        <p className="mt-4 text-sm font-medium text-slate-500">{label}</p><p className="mt-1 text-3xl font-extrabold tracking-tight text-navy">{value}</p><p className="mt-1 text-sm text-slate-400">{note}</p>
      </Link>)}
    </div>

    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.9fr)]">
      <section className="admin-card p-5 sm:p-6">
        <h3 className="font-bold text-navy">Platform activity</h3><p className="mt-1 text-sm text-slate-500">Appointments, quote requests and second opinions received each month, {new Date().getFullYear()}</p>
        <div className="mt-6 flex h-52 items-end gap-2 border-b border-l border-slate-100 px-2 pb-2 sm:gap-4">
          {bars.map((n, i) => <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${MONTHS[i]}: ${n}`}><span className="text-xs text-slate-400">{n || ""}</span><div style={{ height: `${Math.max((n / top) * 85, n ? 4 : 1)}%` }} className={`w-full rounded-t-md ${i === now ? "bg-brand" : "bg-[#CFE8E1]"}`} /></div>)}
        </div>
        <div className="mt-3 flex justify-between text-xs text-slate-400">{MONTHS.map((m) => <span key={m}>{m}</span>)}</div>
      </section>
      <section className="admin-card p-5 sm:p-6">
        <div className="flex items-center justify-between"><div><h3 className="font-bold text-navy">Pending approvals</h3><p className="mt-1 text-sm text-slate-500">Doctors waiting for verification</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">{pending.length}</span></div>
        <div className="mt-5 space-y-4">{pending.slice(0, 3).map((d) => <Link key={d.id} to={`/doctors/${d.id}`} state={{ from: "/doctors/registrations" }} className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-light font-bold text-brand">{d.name.replace(/^Dr\.?\s*/, "")[0]}</span><span className="min-w-0"><b className="block truncate text-navy">{d.name}</b><span className="block truncate text-sm text-slate-500">{[d.speciality, d.city].filter(Boolean).join(" · ")}</span></span></Link>)}{!pending.length && <p className="text-slate-500">No doctors waiting.</p>}</div>
        <Link to="/doctors/registrations" className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-medical">Review registrations <ArrowRight size={16} /></Link>
      </section>
    </div>

    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
      <section className="admin-card p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between"><div><h3 className="font-bold text-navy">Recent doctor activity</h3><p className="mt-1 text-sm text-slate-500">Latest updates from doctor accounts</p></div><Link to="/doctors/activities" className="text-sm font-semibold text-medical">View all</Link></div>
        <div className="space-y-4">{recent.map((a, i) => <div key={i} className="flex gap-3"><span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500"><Activity size={16} /></span><div className="min-w-0 flex-1"><p className="truncate font-semibold text-navy">{a.doctor} · {a.type}</p><p className="truncate text-sm text-slate-500">{a.text} · {when(a.at)}</p></div><StatusBadge status={a.status || "-"} /></div>)}{!recent.length && <p className="text-slate-500">No activity yet.</p>}</div>
      </section>
      <section className="admin-card p-5 sm:p-6">
        <h3 className="font-bold text-navy">Quick summary</h3><p className="mt-1 text-sm text-slate-500">Current service request status</p>
        <div className="mt-5 space-y-4">{summary.map(([label, n, total, to]) => <Link key={label} to={to} className="block"><div className="mb-1 flex justify-between text-sm"><span className="text-slate-600">{label}</span><b className="text-navy">{n}</b></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand" style={{ width: `${total ? Math.max((n / total) * 100, n ? 6 : 0) : 0}%` }} /></div></Link>)}</div>
      </section>
    </div>
  </div>;
}









// import { ArrowUpRight, CalendarDays, ClipboardList, FileText, Stethoscope, Users, UserCheck, Clock3, Activity, ArrowRight } from "lucide-react";
// import { Link } from "react-router-dom";
// import { load } from "../utils/records";
// import PageTitle from "../components/PageTitle";
// import StatusBadge from "../components/common/StatusBadge";
// import { activities, doctors } from "../data/mockData";

// const getStats = () => [
//   { label: "Total doctors", value: load("Doctor approvals").length, change: "Saved records", icon: Stethoscope, tint: "bg-blue-50 text-blue-700" },
//   { label: "Registered patients", value: load("Patients").length, change: "Saved records", icon: Users, tint: "bg-emerald-50 text-emerald-700" },
//   { label: "Appointments", value: load("Appointments").length, change: "Saved records", icon: CalendarDays, tint: "bg-violet-50 text-violet-700" },
//   { label: "Quote requests", value: load("Quote requests").length, change: "Saved records", icon: ClipboardList, tint: "bg-amber-50 text-amber-700" },
// ];
// const bars = [38, 55, 44, 70, 58, 82, 64, 92, 73, 86, 68, 100];
// export default function Dashboard() {
//   return <div>
//     <PageTitle title="Dashboard overview" description="Welcome back. Here is what is happening across NearBy Doctors." action={<button className="admin-btn-outline"><ArrowUpRight size={16}/> Export overview</button>}/>
//     <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//       {getStats().map(({ label, value, change, icon: Icon, tint }) => <div key={label} className="admin-card p-5">
//         <div className="flex items-start justify-between"><span className={`grid h-11 w-11 place-items-center rounded-xl ${tint}`}><Icon size={21}/></span><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">Live</span></div>
//         <p className="mt-4 text-sm font-medium text-slate-500">{label}</p><p className="mt-1 text-2xl font-extrabold tracking-tight text-navy">{value}</p><p className="mt-1 text-xs text-slate-400">{change}</p>
//       </div>)}
//     </div>
//     <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.9fr)]">
//       <section className="admin-card p-5 sm:p-6">
//         <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-navy">Platform activity</h3><p className="mt-1 text-xs text-slate-500">Overview of platform requests during the year</p></div><select className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600"><option>Last 12 months</option><option>Last 30 days</option></select></div>
//         <div className="mt-7 flex h-52 items-end gap-2 border-b border-l border-slate-100 px-2 pb-2 sm:gap-4">
//           {bars.map((height, i) => <div key={i} className="flex h-full flex-1 items-end"><div style={{height: `${height}%`}} className={`w-full rounded-t-md ${i === 11 ? "bg-brand" : "bg-[#CFE8E1]"}`}/></div>)}
//         </div>
//         <div className="mt-3 flex justify-between text-xs text-slate-400 sm:text-xs">{["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map(m => <span key={m}>{m}</span>)}</div>
//       </section>
//       <section className="admin-card p-5 sm:p-6">
//         <div className="flex items-center justify-between"><div><h3 className="font-bold text-navy">Pending approvals</h3><p className="mt-1 text-xs text-slate-500">Doctors waiting for verification</p></div><span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">08 pending</span></div>
//         <div className="mt-5 space-y-4">{doctors.filter(d => d.status === "Pending").slice(0,3).map(d => <div key={d.id} className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-light text-sm font-bold text-brand-dark">{d.name.replace("Dr. ","").split(" ").map(x=>x[0]).join("")}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-navy">{d.name}</p><p className="text-xs text-slate-500">{d.speciality}</p></div><StatusBadge status={d.status}/></div>)}</div>
//         <Link to="/doctors/registrations" className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-brand-dark">Review registrations <ArrowRight size={16}/></Link>
//       </section>
//     </div>
//     <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
//       <section className="admin-card p-5 sm:p-6">
//         <div className="mb-4 flex items-center justify-between"><div><h3 className="font-bold text-navy">Recent doctor activity</h3><p className="mt-1 text-xs text-slate-500">Latest updates from doctor accounts</p></div><Link to="/doctors/activities" className="text-xs font-semibold text-brand-dark">View all</Link></div>
//         <div className="space-y-4">{activities.slice(0,4).map((a,i)=><div key={i} className="flex gap-3"><span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500"><Activity size={15}/></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-navy">{a.doctor}</p><p className="mt-0.5 text-xs text-slate-500">{a.action}</p></div><span className="whitespace-nowrap text-xs text-slate-400">{a.time}</span></div>)}</div>
//       </section>
//       <section className="admin-card p-5 sm:p-6">
//         <h3 className="font-bold text-navy">Quick summary</h3><p className="mt-1 text-xs text-slate-500">Current service request status</p>
//         <div className="mt-5 space-y-4">{[{label:"Appointments awaiting confirmation",n:"12",w:"42%"},{label:"Quotes awaiting response",n:"11",w:"35%"},{label:"Blogs under review",n:"06",w:"24%"},{label:"Second opinions in review",n:"09",w:"31%"}].map(x=><div key={x.label}><div className="mb-2 flex justify-between gap-2 text-xs"><span className="text-slate-600">{x.label}</span><b className="text-navy">{x.n}</b></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div style={{width:x.w}} className="h-full rounded-full bg-brand"/></div></div>)}</div>
//       </section>
//     </div>
//   </div>;
// }
