import { useState } from "react";
import { ChevronRight, Search, Trash2 } from "lucide-react";
import CaseShell from "../common/CaseShell";
import StatusBadge from "../common/StatusBadge";
import { Grid, Section, entries, money, pretty, stamp } from "../common/DetailParts";
import { get, put } from "../../utils/storage";

const KEY = "nd_quote_requests";
const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM"];
const TABS = ["New", "Quoted", "Accepted", "Confirmed", "Completed", "Closed"];
const INCLUDES = ["Tests", "Scans", "Hospital stay", "Surgery / procedure", "Medicines", "Recovery & follow-up"];
const SIZE = 6;
const input = "admin-input";

/** Stage of one request for one doctor. */
export const stageOf = (q = {}) => q.closed || q.status === "declined" ? "Closed" : q.completed ? "Completed" : q.confirmed ? "Confirmed" : q.status === "accepted" ? "Accepted" : q.status === "quoted" ? "Quoted" : "New";
const badge = (q) => (q.status === "declined" ? "Declined" : stageOf(q));
const personOf = (r) => r.patient?.name || r.details?.person?.name || "Patient";
const blank = () => ({ inc: {}, amount: "", note: "", stay: "", recovery: "", date: "", time: "", msg: "" });

export default function QuoteBoard({ doctor, requests, onChange }) {
  const [tab, setTab] = useState("New");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState("");
  const [drafts, setDrafts] = useState({});
  const rows = requests.map((r) => ({ ...r, mine: r.quotes?.[doctor.id] || { status: "awaiting" } }));
  const inTab = (r, t) => stageOf(r.mine) === t;
  const list = rows.filter((r) => inTab(r, tab) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / SIZE));
  const current = Math.min(page, pages);
  const shown = list.slice((current - 1) * SIZE, current * SIZE);
  const cur = rows.find((r) => r.ref === open);
  const draft = (r) => drafts[r.ref] || { ...blank(), amount: r.mine.amount || "", note: r.mine.note || "", stay: r.mine.stay || "", recovery: r.mine.recovery || "", inc: Object.fromEntries((r.mine.breakdown || []).map((b) => [b.item, { on: true, amt: b.amount }])) };
  const setD = (r, p) => setDrafts({ ...drafts, [r.ref]: { ...draft(r), ...p } });
  const total = (d) => { const s = INCLUDES.reduce((n, k) => n + (d.inc[k]?.on ? Number(d.inc[k].amt || 0) : 0), 0); return s || Number(d.amount || 0); };
  const slotsFor = (date) => get("nd_availability", {})[doctor.id]?.[date] ?? SLOTS;

  const save = (r, patch, text, note = "") => {
    put(KEY, get(KEY).map((x) => x.ref !== r.ref ? x : { ...x, quotes: { ...x.quotes, [doctor.id]: { ...x.quotes?.[doctor.id], ...patch, timeline: [...(x.quotes?.[doctor.id]?.timeline || []), { at: new Date().toISOString(), action: text, note }] } } }));
    setDrafts(({ [r.ref]: _, ...rest }) => rest); onChange();
  };
  const sendQuote = (r) => {
    const d = draft(r), amount = total(d);
    if (!amount || !d.note.trim()) return alert("Enter the amount (or item amounts) and explain what the quote includes");
    save(r, { status: "quoted", amount, note: d.note.trim(), stay: d.stay, recovery: d.recovery, breakdown: INCLUDES.filter((k) => d.inc[k]?.on).map((k) => ({ item: k, amount: Number(d.inc[k].amt || 0) })), quotedAt: new Date().toISOString(), validTill: new Date(Date.now() + 14 * 864e5).toISOString() }, r.mine.status === "quoted" ? "Quote revised" : "Quote sent to patient", d.note);
  };
  const confirm = (r) => {
    const d = draft(r), p = r.patient || {};
    if (!d.date || !d.time) return alert("Select the treatment / consultation date and time");
    const visit = { ref: "ND" + Date.now().toString().slice(-6), userId: r.userId, doctor: doctor.id, doctorName: doctor.name, name: p.name, phone: p.phone, email: p.email, city: p.city, age: r.details?.person?.age, consultFor: r.details?.quotationFor || "Myself", reason: `Quote ${r.ref}: ${(r.items || []).join(", ")}`, date: d.date, slot: d.time, mode: "in-person", type: "Clinic visit", stage: "fixed", status: "Fixed", quoteRef: r.ref, createdAt: new Date().toISOString() };
    put("nd_appointments", [visit, ...get("nd_appointments")]);
    save(r, { confirmed: true, confirmedAt: new Date().toISOString(), visitRef: visit.ref, visitDate: d.date, visitSlot: d.time }, `Confirmed for ${pretty(d.date)} ${d.time}`, d.msg);
  };
  const remove = (r) => { if (!confirm2("Remove this request from this doctor?")) return; const keys = Object.keys(r.quotes || {}).filter((k) => k !== doctor.id); put(KEY, keys.length ? get(KEY).map((x) => x.ref === r.ref ? { ...x, doctors: (x.doctors || []).filter((y) => y.key !== doctor.id), quotes: Object.fromEntries(keys.map((k) => [k, x.quotes[k]])) } : x) : get(KEY).filter((x) => x.ref !== r.ref)); setOpen(""); onChange(); };
  const confirm2 = (t) => window.confirm(t);
  const btn = (primary) => primary ? "admin-btn" : "admin-btn-outline";

  const popup = () => {
    const r = cur, d = draft(r), m = r.mine, stage = stageOf(m), det = r.details || {}, v = det.vitals || {};
    const field = (k, label, ph, type = "text") => <input type={type} aria-label={label} placeholder={ph || label} className={input} value={d[k]} onChange={(e) => setD(r, { [k]: e.target.value })} />;
    const times = [...new Set([...slotsFor(d.date), d.time].filter(Boolean))];
    return <CaseShell onBack={() => setOpen("")} backLabel="Back to quote requests" title={personOf(r)} subtitle={`${r.ref} · requested ${stamp(r.createdAt)} · ${(r.items || []).join(", ")}`} badge={<StatusBadge status={badge(m)} />} start={["New", "Quoted", "Accepted", "Confirmed", "Completed"].includes(stage) ? "Quote" : "Patient"} tabs={[
      { name: "Patient", node: <div><Section title="Patient"><Grid items={[["Quotation for", det.quotationFor], ...entries(det.person)]} /></Section><Section title="Notes from patient"><Grid items={[["Notes", r.notes], ...entries(det.other, ["notes"])]} /></Section></div> },
      { name: "Treatment", node: <div><Section title="Treatment requested"><Grid items={[["Surgery / tests", (r.items || []).join(", ")], ...entries(det.treatment, ["items"]), ["Preferred date", r.date && pretty(r.date)]]} /></Section><Section title="Previous and current treatment"><Grid items={entries(det.current)} /></Section></div> },
      { name: "Health and vitals", node: <div><Section title="Health history"><Grid items={entries(det.health)} /></Section><Section title="Vitals"><Grid items={[["Height", v.height && v.height + " cm"], ["Weight", v.weight && v.weight + " kg"], ["BMI", v.bmi], ["Blood pressure", v.systolic && `${v.systolic}/${v.diastolic} mmHg`], ["Pulse", v.pulse && v.pulse + " bpm"], ["Sugar", v.sugar && `${v.sugar} mg/dL (${v.sugarType})`], ["SpO2", v.spo2 && v.spo2 + " %"], ["Temperature", v.temp]]} /></Section></div> },
      { name: "Documents", node: <div><Section title="Documents"><ul className="space-y-1 text-sm">{(r.files || []).map((f, i) => <li key={i} className="rounded-lg bg-slate-50 px-3 py-2">📄 {f.name}{f.size ? ` · ${Math.round(f.size / 1024)} KB` : ""}</li>)}</ul>{!r.files?.length && <p className="text-sm text-slate-400">No documents uploaded.</p>}<p className="mt-2 text-xs text-slate-400">Only the doctor(s) chosen by the patient can see these.</p></Section></div> },
      { name: "Quote", node: <div className="mx-auto max-w-3xl space-y-5">
            {m.amount && <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200"><p className="text-xs font-semibold uppercase text-slate-400">Quote sent</p><p className="text-2xl font-extrabold text-brand">{money(m.amount)}</p>
              {m.breakdown?.length > 0 && <ul className="mt-2 divide-y divide-slate-100 text-sm">{m.breakdown.map((b) => <li key={b.item} className="flex justify-between py-1.5"><span>{b.item}</span><b>{b.amount ? money(b.amount) : "Included"}</b></li>)}</ul>}
              <p className="mt-2 text-sm text-slate-600">{m.note}</p><p className="mt-1 text-xs text-slate-400">{[m.stay && `Stay: ${m.stay}`, m.recovery && `Recovery: ${m.recovery}`, m.validTill && `Valid till ${pretty(m.validTill)}`].filter(Boolean).join(" · ")}</p></div>}

            {["New", "Quoted"].includes(stage) && <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><h4 className="font-bold text-navy">{stage === "New" ? "Send quote" : "Revise quote"}</h4>
              <p className="text-sm text-slate-500">Tick what the quote includes. Add an amount for each (optional).</p>
              {INCLUDES.map((k) => <div key={k} className="flex items-center gap-2"><label className="flex flex-1 items-center gap-2 text-sm"><input type="checkbox" checked={!!d.inc[k]?.on} onChange={(e) => setD(r, { inc: { ...d.inc, [k]: { ...d.inc[k], on: e.target.checked } } })} />{k}</label>{d.inc[k]?.on && <input type="number" min="0" aria-label={k + " amount"} placeholder="₹" className={input + " !w-32"} value={d.inc[k].amt || ""} onChange={(e) => setD(r, { inc: { ...d.inc, [k]: { ...d.inc[k], amt: e.target.value } } })} />}</div>)}
              <div className="grid gap-3 sm:grid-cols-2">{field("stay", "Hospital stay", "Stay (e.g. 3 days)")}{field("recovery", "Recovery", "Recovery (e.g. 2 weeks)")}</div>
              {!INCLUDES.some((k) => d.inc[k]?.on && d.inc[k].amt) && field("amount", "Total amount", "Total amount ₹", "number")}
              <p className="text-right font-bold text-navy">Total: {money(total(d))}</p>
              <textarea rows="4" aria-label="Explanation" className={input} placeholder="Explain what is included: tests, scans, stay, recovery..." value={d.note} onChange={(e) => setD(r, { note: e.target.value })} />
              <div className="flex flex-wrap gap-2"><button className={btn(true)} onClick={() => sendQuote(r)}>{stage === "New" ? "Send quote" : "Send revised quote"}</button>{stage === "New" && <button className={btn() + " !text-[#E64B36]"} onClick={() => save(r, { status: "declined", note: d.msg || "Not able to take up this case" }, "Request declined", d.msg)}>Decline request</button>}</div>
              {stage === "New" && <input aria-label="Reason" placeholder="Reason (if declining)" className={input} value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} />}
              {stage === "Quoted" && <div className="rounded-xl bg-slate-50 p-3 text-sm"><p className="mb-2 text-slate-500">The patient accepts or declines on the website. If they told you directly, you can mark it here.</p><div className="flex gap-2"><button className={btn()} onClick={() => save(r, { status: "accepted", acceptedAt: new Date().toISOString() }, "Patient accepted the quote")}>Mark accepted</button><button className={btn() + " !text-[#E64B36]"} onClick={() => save(r, { status: "declined" }, "Patient declined the quote")}>Mark declined</button></div></div>}</div>}

            {stage === "Accepted" && <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><h4 className="font-bold text-navy">Patient accepted. Confirm the date</h4><div className="grid gap-3 sm:grid-cols-2">{field("date", "Date", "", "date")}<select aria-label="Time" className={input} value={d.time} onChange={(e) => setD(r, { time: e.target.value })}><option value="">Select time</option>{times.map((t) => <option key={t}>{t}</option>)}</select></div><textarea rows="2" aria-label="Message" className={input} placeholder="Message for the patient (what to bring, fasting, etc.)" value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} /><button className={btn(true)} onClick={() => confirm(r)}>Confirm and fix appointment</button></div>}
            {stage === "Confirmed" && <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><h4 className="font-bold text-navy">Confirmed for {pretty(m.visitDate)} {m.visitSlot}</h4><textarea rows="2" aria-label="Outcome" className={input} placeholder="Treatment outcome / notes (optional)" value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} /><button className={btn(true)} onClick={() => save(r, { completed: true, completedAt: new Date().toISOString() }, "Treatment completed", d.msg)}>Mark treatment completed</button></div>}
            {stage === "Completed" && <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><h4 className="font-bold text-navy">Treatment completed</h4><textarea rows="2" aria-label="Closing note" className={input} placeholder="Closing note (optional)" value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} /><button className={btn(true)} onClick={() => save(r, { closed: true, closedAt: new Date().toISOString() }, "Case closed", d.msg)}>Close case</button></div>}

            {m.timeline?.length > 0 && <div><h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-brand">Progress</h4><ul className="space-y-2 border-l-4 border-brand pl-3 text-sm">{[...m.timeline].reverse().map((t, i) => <li key={i}><b className="text-navy">{t.action}</b> <span className="text-slate-400">{stamp(t.at)}</span>{t.note && <p className="text-slate-600">{t.note}</p>}</li>)}</ul></div>}
            <div className="text-right"><button className="inline-flex items-center gap-2 text-sm font-semibold text-[#E64B36]" onClick={() => remove(r)}><Trash2 size={16} />Remove from this doctor</button></div>
      </div> },
    ]} />;
  };

  if (cur) return popup();

  return <div>
    <div className="mb-4 flex flex-wrap gap-2">{TABS.map((t) => <button key={t} onClick={() => { setTab(t); setPage(1); }} className={`rounded-full px-5 py-2.5 font-semibold transition ${t === tab ? "bg-brand text-white" : "bg-white text-navy ring-1 ring-slate-200 hover:bg-brand-light"}`}>{t} ({rows.filter((r) => inTab(r, t)).length})</button>)}</div>
    <label className="relative mb-4 block max-w-xl"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input className={input + " !rounded-full pl-11"} placeholder="Search patient, treatment or ID" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label>
    <div className="space-y-2">{shown.map((r) => <button key={r.ref} onClick={() => setOpen(r.ref)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-brand hover:bg-brand-light/40"><span className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-light font-extrabold text-brand">{personOf(r)[0]}</span><span className="min-w-0"><b className="block truncate text-navy">{personOf(r)} <small className="font-normal text-slate-400">· {r.ref}</small></b><span className="block truncate text-sm text-slate-500">{(r.items || []).join(", ")} · {pretty(r.createdAt)}{r.mine.amount ? ` · ${money(r.mine.amount)}` : ""}</span></span></span><span className="flex shrink-0 items-center gap-2"><StatusBadge status={badge(r.mine)} /><ChevronRight size={18} className="text-slate-400" /></span></button>)}
      {!shown.length && <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">No {tab.toLowerCase()} requests.</p>}</div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"><span>Showing {list.length ? (current - 1) * SIZE + 1 : 0}-{Math.min(current * SIZE, list.length)} of {list.length}</span><span className="flex items-center gap-2"><button className="admin-btn-outline" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><b>{current}/{pages}</b><button className="admin-btn-outline" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></span></div>
  </div>;
}











// import { useState } from "react";
// import { ChevronRight, Search, Trash2, X } from "lucide-react";
// import StatusBadge from "../common/StatusBadge";
// import { Grid, Section, entries, money, pretty, stamp } from "../common/DetailParts";
// import { get, put } from "../../utils/storage";

// const KEY = "nd_quote_requests";
// const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM"];
// const TABS = ["New", "Quoted", "Accepted", "Confirmed", "Completed", "Closed"];
// const INCLUDES = ["Tests", "Scans", "Hospital stay", "Surgery / procedure", "Medicines", "Recovery & follow-up"];
// const SIZE = 6;
// const input = "admin-input";

// /** Stage of one request for one doctor. */
// export const stageOf = (q = {}) => q.closed || q.status === "declined" ? "Closed" : q.completed ? "Completed" : q.confirmed ? "Confirmed" : q.status === "accepted" ? "Accepted" : q.status === "quoted" ? "Quoted" : "New";
// const badge = (q) => (q.status === "declined" ? "Declined" : stageOf(q));
// const personOf = (r) => r.patient?.name || r.details?.person?.name || "Patient";
// const blank = () => ({ inc: {}, amount: "", note: "", stay: "", recovery: "", date: "", time: "", msg: "" });

// export default function QuoteBoard({ doctor, requests, onChange }) {
//   const [tab, setTab] = useState("New");
//   const [q, setQ] = useState("");
//   const [page, setPage] = useState(1);
//   const [open, setOpen] = useState("");
//   const [drafts, setDrafts] = useState({});
//   const rows = requests.map((r) => ({ ...r, mine: r.quotes?.[doctor.id] || { status: "awaiting" } }));
//   const inTab = (r, t) => stageOf(r.mine) === t;
//   const list = rows.filter((r) => inTab(r, tab) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
//   const pages = Math.max(1, Math.ceil(list.length / SIZE));
//   const current = Math.min(page, pages);
//   const shown = list.slice((current - 1) * SIZE, current * SIZE);
//   const cur = rows.find((r) => r.ref === open);
//   const draft = (r) => drafts[r.ref] || { ...blank(), amount: r.mine.amount || "", note: r.mine.note || "", stay: r.mine.stay || "", recovery: r.mine.recovery || "", inc: Object.fromEntries((r.mine.breakdown || []).map((b) => [b.item, { on: true, amt: b.amount }])) };
//   const setD = (r, p) => setDrafts({ ...drafts, [r.ref]: { ...draft(r), ...p } });
//   const total = (d) => { const s = INCLUDES.reduce((n, k) => n + (d.inc[k]?.on ? Number(d.inc[k].amt || 0) : 0), 0); return s || Number(d.amount || 0); };
//   const slotsFor = (date) => get("nd_availability", {})[doctor.id]?.[date] ?? SLOTS;

//   const save = (r, patch, text, note = "") => {
//     put(KEY, get(KEY).map((x) => x.ref !== r.ref ? x : { ...x, quotes: { ...x.quotes, [doctor.id]: { ...x.quotes?.[doctor.id], ...patch, timeline: [...(x.quotes?.[doctor.id]?.timeline || []), { at: new Date().toISOString(), action: text, note }] } } }));
//     setDrafts(({ [r.ref]: _, ...rest }) => rest); onChange();
//   };
//   const sendQuote = (r) => {
//     const d = draft(r), amount = total(d);
//     if (!amount || !d.note.trim()) return alert("Enter the amount (or item amounts) and explain what the quote includes");
//     save(r, { status: "quoted", amount, note: d.note.trim(), stay: d.stay, recovery: d.recovery, breakdown: INCLUDES.filter((k) => d.inc[k]?.on).map((k) => ({ item: k, amount: Number(d.inc[k].amt || 0) })), quotedAt: new Date().toISOString(), validTill: new Date(Date.now() + 14 * 864e5).toISOString() }, r.mine.status === "quoted" ? "Quote revised" : "Quote sent to patient", d.note);
//   };
//   const confirm = (r) => {
//     const d = draft(r), p = r.patient || {};
//     if (!d.date || !d.time) return alert("Select the treatment / consultation date and time");
//     const visit = { ref: "ND" + Date.now().toString().slice(-6), userId: r.userId, doctor: doctor.id, doctorName: doctor.name, name: p.name, phone: p.phone, email: p.email, city: p.city, age: r.details?.person?.age, consultFor: r.details?.quotationFor || "Myself", reason: `Quote ${r.ref}: ${(r.items || []).join(", ")}`, date: d.date, slot: d.time, mode: "in-person", type: "Clinic visit", stage: "fixed", status: "Fixed", quoteRef: r.ref, createdAt: new Date().toISOString() };
//     put("nd_appointments", [visit, ...get("nd_appointments")]);
//     save(r, { confirmed: true, confirmedAt: new Date().toISOString(), visitRef: visit.ref, visitDate: d.date, visitSlot: d.time }, `Confirmed for ${pretty(d.date)} ${d.time}`, d.msg);
//   };
//   const remove = (r) => { if (!confirm2("Remove this request from this doctor?")) return; const keys = Object.keys(r.quotes || {}).filter((k) => k !== doctor.id); put(KEY, keys.length ? get(KEY).map((x) => x.ref === r.ref ? { ...x, doctors: (x.doctors || []).filter((y) => y.key !== doctor.id), quotes: Object.fromEntries(keys.map((k) => [k, x.quotes[k]])) } : x) : get(KEY).filter((x) => x.ref !== r.ref)); setOpen(""); onChange(); };
//   const confirm2 = (t) => window.confirm(t);
//   const btn = (primary) => primary ? "admin-btn" : "admin-btn-outline";

//   const popup = () => {
//     const r = cur, d = draft(r), m = r.mine, stage = stageOf(m), det = r.details || {}, v = det.vitals || {};
//     const field = (k, label, ph, type = "text") => <input type={type} aria-label={label} placeholder={ph || label} className={input} value={d[k]} onChange={(e) => setD(r, { [k]: e.target.value })} />;
//     const times = [...new Set([...slotsFor(d.date), d.time].filter(Boolean))];
//     return <div className="fixed inset-0 z-[70] overflow-y-auto bg-navy/50 p-3 sm:p-6" onClick={() => setOpen("")}>
//       <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
//         <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4"><div className="min-w-0"><h3 className="truncate text-lg font-extrabold text-navy">{personOf(r)}</h3><p className="truncate text-sm text-slate-500">{r.ref} · requested {stamp(r.createdAt)} · {(r.items || []).join(", ")}</p></div><div className="flex items-center gap-3"><StatusBadge status={badge(m)} /><button aria-label="Close" className="rounded-full p-2 hover:bg-slate-100" onClick={() => setOpen("")}><X size={18} /></button></div></header>
//         <div className="grid lg:grid-cols-[1.15fr_1fr]">
//           <div className="min-w-0 px-5 pb-5">
//             <Section title="Patient"><Grid items={[["Name", r.patient?.name], ["Quotation for", det.quotationFor], ["Age", det.person?.age], ["Gender", det.person?.gender], ["Mobile", r.patient?.phone], ["Email", r.patient?.email], ["City", r.patient?.city]]} /></Section>
//             <Section title="Treatment requested"><Grid items={[["Surgery / tests", (r.items || []).join(", ")], ...entries(det.treatment, ["items"]), ["Preferred date", r.date && pretty(r.date)]]} /></Section>
//             <Section title="Previous and current treatment"><Grid items={entries(det.current)} /></Section>
//             <Section title="Health history"><Grid items={entries(det.health)} /></Section>
//             <Section title="Vitals"><Grid items={[["Height", v.height && v.height + " cm"], ["Weight", v.weight && v.weight + " kg"], ["BMI", v.bmi], ["Blood pressure", v.systolic && `${v.systolic}/${v.diastolic} mmHg`], ["Pulse", v.pulse && v.pulse + " bpm"], ["Sugar", v.sugar && `${v.sugar} mg/dL (${v.sugarType})`], ["SpO2", v.spo2 && v.spo2 + " %"], ["Temperature", v.temp]]} /></Section>
//             <Section title="Documents"><ul className="space-y-1 text-sm">{(r.files || []).map((f, i) => <li key={i} className="rounded-lg bg-slate-50 px-3 py-2">📄 {f.name}{f.size ? ` · ${Math.round(f.size / 1024)} KB` : ""}</li>)}</ul>{!r.files?.length && <p className="text-sm text-slate-400">No documents uploaded.</p>}<p className="mt-2 text-xs text-slate-400">Only the doctor(s) chosen by the patient can see these.</p></Section>
//             <Section title="Notes from patient"><Grid items={[["Notes", r.notes], ...entries(det.other, ["notes"])]} /></Section>
//           </div>

//           <aside className="min-w-0 space-y-5 border-t border-slate-200 bg-slate-50 p-5 lg:border-l lg:border-t-0">
//             {m.amount && <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200"><p className="text-xs font-semibold uppercase text-slate-400">Quote sent</p><p className="text-2xl font-extrabold text-brand">{money(m.amount)}</p>
//               {m.breakdown?.length > 0 && <ul className="mt-2 divide-y divide-slate-100 text-sm">{m.breakdown.map((b) => <li key={b.item} className="flex justify-between py-1.5"><span>{b.item}</span><b>{b.amount ? money(b.amount) : "Included"}</b></li>)}</ul>}
//               <p className="mt-2 text-sm text-slate-600">{m.note}</p><p className="mt-1 text-xs text-slate-400">{[m.stay && `Stay: ${m.stay}`, m.recovery && `Recovery: ${m.recovery}`, m.validTill && `Valid till ${pretty(m.validTill)}`].filter(Boolean).join(" · ")}</p></div>}

//             {["New", "Quoted"].includes(stage) && <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><h4 className="font-bold text-navy">{stage === "New" ? "Send quote" : "Revise quote"}</h4>
//               <p className="text-sm text-slate-500">Tick what the quote includes. Add an amount for each (optional).</p>
//               {INCLUDES.map((k) => <div key={k} className="flex items-center gap-2"><label className="flex flex-1 items-center gap-2 text-sm"><input type="checkbox" checked={!!d.inc[k]?.on} onChange={(e) => setD(r, { inc: { ...d.inc, [k]: { ...d.inc[k], on: e.target.checked } } })} />{k}</label>{d.inc[k]?.on && <input type="number" min="0" aria-label={k + " amount"} placeholder="₹" className={input + " !w-32"} value={d.inc[k].amt || ""} onChange={(e) => setD(r, { inc: { ...d.inc, [k]: { ...d.inc[k], amt: e.target.value } } })} />}</div>)}
//               <div className="grid gap-3 sm:grid-cols-2">{field("stay", "Hospital stay", "Stay (e.g. 3 days)")}{field("recovery", "Recovery", "Recovery (e.g. 2 weeks)")}</div>
//               {!INCLUDES.some((k) => d.inc[k]?.on && d.inc[k].amt) && field("amount", "Total amount", "Total amount ₹", "number")}
//               <p className="text-right font-bold text-navy">Total: {money(total(d))}</p>
//               <textarea rows="4" aria-label="Explanation" className={input} placeholder="Explain what is included: tests, scans, stay, recovery..." value={d.note} onChange={(e) => setD(r, { note: e.target.value })} />
//               <div className="flex flex-wrap gap-2"><button className={btn(true)} onClick={() => sendQuote(r)}>{stage === "New" ? "Send quote" : "Send revised quote"}</button>{stage === "New" && <button className={btn() + " !text-[#E64B36]"} onClick={() => save(r, { status: "declined", note: d.msg || "Not able to take up this case" }, "Request declined", d.msg)}>Decline request</button>}</div>
//               {stage === "New" && <input aria-label="Reason" placeholder="Reason (if declining)" className={input} value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} />}
//               {stage === "Quoted" && <div className="rounded-xl bg-slate-50 p-3 text-sm"><p className="mb-2 text-slate-500">The patient accepts or declines on the website. If they told you directly, you can mark it here.</p><div className="flex gap-2"><button className={btn()} onClick={() => save(r, { status: "accepted", acceptedAt: new Date().toISOString() }, "Patient accepted the quote")}>Mark accepted</button><button className={btn() + " !text-[#E64B36]"} onClick={() => save(r, { status: "declined" }, "Patient declined the quote")}>Mark declined</button></div></div>}</div>}

//             {stage === "Accepted" && <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><h4 className="font-bold text-navy">Patient accepted. Confirm the date</h4><div className="grid gap-3 sm:grid-cols-2">{field("date", "Date", "", "date")}<select aria-label="Time" className={input} value={d.time} onChange={(e) => setD(r, { time: e.target.value })}><option value="">Select time</option>{times.map((t) => <option key={t}>{t}</option>)}</select></div><textarea rows="2" aria-label="Message" className={input} placeholder="Message for the patient (what to bring, fasting, etc.)" value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} /><button className={btn(true)} onClick={() => confirm(r)}>Confirm and fix appointment</button></div>}
//             {stage === "Confirmed" && <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><h4 className="font-bold text-navy">Confirmed for {pretty(m.visitDate)} {m.visitSlot}</h4><textarea rows="2" aria-label="Outcome" className={input} placeholder="Treatment outcome / notes (optional)" value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} /><button className={btn(true)} onClick={() => save(r, { completed: true, completedAt: new Date().toISOString() }, "Treatment completed", d.msg)}>Mark treatment completed</button></div>}
//             {stage === "Completed" && <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><h4 className="font-bold text-navy">Treatment completed</h4><textarea rows="2" aria-label="Closing note" className={input} placeholder="Closing note (optional)" value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} /><button className={btn(true)} onClick={() => save(r, { closed: true, closedAt: new Date().toISOString() }, "Case closed", d.msg)}>Close case</button></div>}

//             {m.timeline?.length > 0 && <div><h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-brand">Progress</h4><ul className="space-y-2 border-l-4 border-brand pl-3 text-sm">{[...m.timeline].reverse().map((t, i) => <li key={i}><b className="text-navy">{t.action}</b> <span className="text-slate-400">{stamp(t.at)}</span>{t.note && <p className="text-slate-600">{t.note}</p>}</li>)}</ul></div>}
//             <div className="text-right"><button className="inline-flex items-center gap-2 text-sm font-semibold text-[#E64B36]" onClick={() => remove(r)}><Trash2 size={16} />Remove from this doctor</button></div>
//           </aside>
//         </div>
//       </div>
//     </div>;
//   };

//   return <div>
//     <div className="mb-4 flex flex-wrap gap-2">{TABS.map((t) => <button key={t} onClick={() => { setTab(t); setPage(1); }} className={`rounded-full px-5 py-2.5 font-semibold transition ${t === tab ? "bg-brand text-white" : "bg-white text-navy ring-1 ring-slate-200 hover:bg-brand-light"}`}>{t} ({rows.filter((r) => inTab(r, t)).length})</button>)}</div>
//     <label className="relative mb-4 block max-w-xl"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input className={input + " !rounded-full pl-11"} placeholder="Search patient, treatment or ID" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label>
//     <div className="space-y-2">{shown.map((r) => <button key={r.ref} onClick={() => setOpen(r.ref)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-brand hover:bg-brand-light/40"><span className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-light font-extrabold text-brand">{personOf(r)[0]}</span><span className="min-w-0"><b className="block truncate text-navy">{personOf(r)} <small className="font-normal text-slate-400">· {r.ref}</small></b><span className="block truncate text-sm text-slate-500">{(r.items || []).join(", ")} · {pretty(r.createdAt)}{r.mine.amount ? ` · ${money(r.mine.amount)}` : ""}</span></span></span><span className="flex shrink-0 items-center gap-2"><StatusBadge status={badge(r.mine)} /><ChevronRight size={18} className="text-slate-400" /></span></button>)}
//       {!shown.length && <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">No {tab.toLowerCase()} requests.</p>}</div>
//     <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"><span>Showing {list.length ? (current - 1) * SIZE + 1 : 0}-{Math.min(current * SIZE, list.length)} of {list.length}</span><span className="flex items-center gap-2"><button className="admin-btn-outline" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><b>{current}/{pages}</b><button className="admin-btn-outline" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></span></div>
//     {cur && popup()}
//   </div>;
// }
