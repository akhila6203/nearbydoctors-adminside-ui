import { useEffect, useState } from "react";
import StatusBadge from "../common/StatusBadge";
import { get, put } from "../../utils/storage";

const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM"];
const pad = (n) => String(n).padStart(2, "0");
const dayOf = (r) => String(r.createdAt || "").slice(0, 10);

export default function DoctorCalendar({ doctor, appointments, quotes, opinions }) {
  const [m, setM] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [day, setDay] = useState(new Date().toLocaleDateString("en-CA"));
  const key = (n) => `${m.getFullYear()}-${pad(m.getMonth() + 1)}-${pad(n)}`;
  const total = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const cells = [...Array(m.getDay()).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const count = (d) => appointments.filter((a) => a.date === d).length + quotes.filter((q) => dayOf(q) === d).length + opinions.filter((o) => dayOf(o) === d).length;
  const shift = (x) => setM(new Date(m.getFullYear(), m.getMonth() + x, 1));
  const custom = get("nd_availability", {})[doctor.id]?.[day];
  const slots = custom ?? SLOTS;
  const [picked, setPicked] = useState(slots);
  const [msg, setMsg] = useState("");
  useEffect(() => { setPicked(get("nd_availability", {})[doctor.id]?.[day] ?? SLOTS); setMsg(""); }, [day, doctor.id]);
  const saveDay = (next, text) => {
    const all = get("nd_availability", {}), mine = { ...(all[doctor.id] || {}) };
    if (next === undefined) delete mine[day]; else mine[day] = next;
    if (put("nd_availability", { ...all, [doctor.id]: mine })) { setPicked(next ?? SLOTS); setMsg(text); }
  };
  const toggle = (t) => setPicked(picked.includes(t) ? picked.filter((x) => x !== t) : SLOTS.filter((x) => x === t || picked.includes(x)));
  const booked = appointments.filter((a) => a.date === day).map((a) => a.slot || a.time);
  const list = (title, rows, line) => <div className="rounded-xl border border-slate-200 p-3"><b className="text-navy">{title} ({rows.length})</b>{rows.map((r, i) => <div key={i} className="mt-2 flex items-center justify-between gap-2"><span className="min-w-0 truncate">{line(r)}</span><StatusBadge status={r.status || "-"} /></div>)}{!rows.length && <p className="text-sm text-slate-400">None on this day.</p>}</div>;
  const who = (r) => r.name || r.patientName || r.patient?.name || r.ref;

  return <div className="grid gap-5 xl:grid-cols-2">
    <div>
      <div className="mb-3 flex items-center justify-between"><button className="admin-btn-outline" onClick={() => shift(-1)}>Prev</button><b className="text-navy">{m.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b><button className="admin-btn-outline" onClick={() => shift(1)}>Next</button></div>
      <div className="grid grid-cols-7 gap-1 text-center">{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((w) => <b key={w} className="py-1 text-slate-500">{w}</b>)}
        {cells.map((n, i) => n ? <button key={i} onClick={() => setDay(key(n))} className={`min-h-14 rounded-xl border p-1 ${day === key(n) ? "border-brand bg-brand text-white" : "border-slate-200 hover:bg-brand-light"}`}>{n}{count(key(n)) > 0 && <span className={`mt-1 block rounded px-1 text-xs ${day === key(n) ? "bg-white text-brand" : "bg-brand text-white"}`}>{count(key(n))}</span>}</button> : <span key={i} />)}</div>
    </div>
    <div className="space-y-3">
      <div className="rounded-2xl border border-slate-200 p-4">
        <h3 className="text-lg font-bold text-navy">{doctor.name} · availability on {day}</h3>
        <p className="mb-3 text-sm text-slate-500">Select the times this doctor is available. Patients see these slots on the public page.</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{SLOTS.map((t) => <button type="button" key={t} onClick={() => toggle(t)} className={`rounded-xl px-2 py-2.5 font-semibold ${booked.includes(t) ? "bg-amber-100 text-amber-700" : picked.includes(t) ? "bg-brand text-white" : "bg-slate-100 text-slate-500 line-through"}`}>{t}{booked.includes(t) && <small className="block no-underline">Booked</small>}</button>)}</div>
        {!picked.length && <p className="mt-3 rounded-xl bg-red-50 p-3 font-semibold text-[#E64B36]">Day off - doctor is not available on this day.</p>}
        <div className="mt-4 flex flex-wrap gap-2"><button type="button" className="admin-btn" onClick={() => saveDay(picked, "Availability saved.")}>Save</button><button type="button" className="admin-btn-outline" onClick={() => saveDay([], "Marked as day off.")}>Day off</button><button type="button" className="admin-btn-outline" onClick={() => saveDay(undefined, "Reset to default slots.")}>Delete custom slots</button></div>
        {msg && <p className="mt-2 text-sm font-semibold text-brand">{msg}</p>}
      </div>
      {list("Appointments", appointments.filter((a) => a.date === day), (a) => `${a.slot || a.time || ""} ${who(a)}`)}
      {list("Quote requests", quotes.filter((q) => dayOf(q) === day), who)}
      {list("Second opinions", opinions.filter((o) => dayOf(o) === day), who)}
    </div>
  </div>;
}










// import { useEffect, useState } from "react";
// import StatusBadge from "../common/StatusBadge";
// import { get, put } from "../../utils/storage";

// const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM"];
// const pad = (n) => String(n).padStart(2, "0");
// const dayOf = (r) => String(r.createdAt || "").slice(0, 10);

// export default function DoctorCalendar({ doctor, appointments, quotes, opinions }) {
//   const [m, setM] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
//   const [day, setDay] = useState(new Date().toLocaleDateString("en-CA"));
//   const key = (n) => `${m.getFullYear()}-${pad(m.getMonth() + 1)}-${pad(n)}`;
//   const total = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
//   const cells = [...Array(m.getDay()).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
//   const count = (d) => appointments.filter((a) => a.date === d).length + quotes.filter((q) => dayOf(q) === d).length + opinions.filter((o) => dayOf(o) === d).length;
//   const shift = (x) => setM(new Date(m.getFullYear(), m.getMonth() + x, 1));
//   const custom = get("nd_availability", {})[doctor.id]?.[day];
//   const slots = custom ?? SLOTS;
//   const [picked, setPicked] = useState(slots);
//   const [msg, setMsg] = useState("");
//   useEffect(() => { setPicked(get("nd_availability", {})[doctor.id]?.[day] ?? SLOTS); setMsg(""); }, [day, doctor.id]);
//   const saveDay = (next, text) => {
//     const all = get("nd_availability", {}), mine = { ...(all[doctor.id] || {}) };
//     if (next === undefined) delete mine[day]; else mine[day] = next;
//     if (put("nd_availability", { ...all, [doctor.id]: mine })) { setPicked(next ?? SLOTS); setMsg(text); }
//   };
//   const toggle = (t) => setPicked(picked.includes(t) ? picked.filter((x) => x !== t) : SLOTS.filter((x) => x === t || picked.includes(x)));
//   const booked = appointments.filter((a) => a.date === day).map((a) => a.time);
//   const list = (title, rows, line) => <div className="rounded-xl border border-slate-200 p-3"><b className="text-navy">{title} ({rows.length})</b>{rows.map((r, i) => <div key={i} className="mt-2 flex items-center justify-between gap-2"><span className="min-w-0 truncate">{line(r)}</span><StatusBadge status={r.status || "-"} /></div>)}{!rows.length && <p className="text-sm text-slate-400">None on this day.</p>}</div>;
//   const who = (r) => r.name || r.patientName || r.patient?.name || r.ref;

//   return <div className="grid gap-5 xl:grid-cols-2">
//     <div>
//       <div className="mb-3 flex items-center justify-between"><button className="admin-btn-outline" onClick={() => shift(-1)}>Prev</button><b className="text-navy">{m.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b><button className="admin-btn-outline" onClick={() => shift(1)}>Next</button></div>
//       <div className="grid grid-cols-7 gap-1 text-center">{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((w) => <b key={w} className="py-1 text-slate-500">{w}</b>)}
//         {cells.map((n, i) => n ? <button key={i} onClick={() => setDay(key(n))} className={`min-h-14 rounded-xl border p-1 ${day === key(n) ? "border-brand bg-brand text-white" : "border-slate-200 hover:bg-brand-light"}`}>{n}{count(key(n)) > 0 && <span className={`mt-1 block rounded px-1 text-xs ${day === key(n) ? "bg-white text-brand" : "bg-brand text-white"}`}>{count(key(n))}</span>}</button> : <span key={i} />)}</div>
//     </div>
//     <div className="space-y-3">
//       <div className="rounded-2xl border border-slate-200 p-4">
//         <h3 className="text-lg font-bold text-navy">{doctor.name} · availability on {day}</h3>
//         <p className="mb-3 text-sm text-slate-500">Select the times this doctor is available. Patients see these slots on the public page.</p>
//         <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{SLOTS.map((t) => <button type="button" key={t} onClick={() => toggle(t)} className={`rounded-xl px-2 py-2.5 font-semibold ${booked.includes(t) ? "bg-amber-100 text-amber-700" : picked.includes(t) ? "bg-brand text-white" : "bg-slate-100 text-slate-500 line-through"}`}>{t}{booked.includes(t) && <small className="block no-underline">Booked</small>}</button>)}</div>
//         {!picked.length && <p className="mt-3 rounded-xl bg-red-50 p-3 font-semibold text-[#E64B36]">Day off - doctor is not available on this day.</p>}
//         <div className="mt-4 flex flex-wrap gap-2"><button type="button" className="admin-btn" onClick={() => saveDay(picked, "Availability saved.")}>Save</button><button type="button" className="admin-btn-outline" onClick={() => saveDay([], "Marked as day off.")}>Day off</button><button type="button" className="admin-btn-outline" onClick={() => saveDay(undefined, "Reset to default slots.")}>Delete custom slots</button></div>
//         {msg && <p className="mt-2 text-sm font-semibold text-brand">{msg}</p>}
//       </div>
//       {list("Appointments", appointments.filter((a) => a.date === day), (a) => `${a.time || ""} ${who(a)}`)}
//       {list("Quote requests", quotes.filter((q) => dayOf(q) === day), who)}
//       {list("Second opinions", opinions.filter((o) => dayOf(o) === day), who)}
//     </div>
//   </div>;
// }
