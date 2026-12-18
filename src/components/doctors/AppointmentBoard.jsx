import { useState } from "react";
import { Building2, ChevronRight, Search, Trash2, Video, X } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { get, put, label, HIDE } from "../../utils/storage";

const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM"];
const TABS = ["Pending", "Fixed", "Continuous", "Completed", "Rejected"];
const GROUP = { Rejected: ["Rejected", "Cancelled"] };
const STAGE = { Pending: "pending", Fixed: "fixed", Continuous: "continuous", Completed: "completed", Rejected: "rejected" };
const TYPES = ["Consultation", "Test", "Surgery", "Health check"];
const WHY = ["Consulted - needs follow-up", "Could not consult - doctor was busy"];
const KNOWN = ["slot", "consultFor", "connect", "doctor", "name", "patientName", "phone", "email", "city", "date", "time", "mode", "type", "reason", "ref", "status", "stage", "cancelled", "files", "timeline", "visits", "doctorNote", "userId", "doctorId", "doctorName", "createdAt", "id", "followUpType", "returnAfter", "nextVisit", "followUpOf", "age"];
const SIZE = 6;

const modeOf = (r) => (/tele|online|video/i.test(r.mode || r.type || "") ? "online" : "clinic");
const nameOf = (r) => r.name || r.patientName || "";
const same = (a, b) => nameOf(a).trim().toLowerCase() === nameOf(b).trim().toLowerCase() && ((a.userId && a.userId === b.userId) || (a.phone && a.phone === b.phone) || (!a.userId && !b.userId));
const addDays = (d, n) => { const x = new Date((d || new Date().toLocaleDateString("en-CA")) + "T00:00:00"); x.setDate(x.getDate() + Number(n || 0)); return x.toLocaleDateString("en-CA"); };
const stamp = (d) => new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const pretty = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-");
const ago = (d) => { const n = Math.round((Date.now() - new Date(d + "T00:00:00")) / 864e5); if (n < 0) return "upcoming"; if (n === 0) return "today"; if (n < 31) return `${n} day${n > 1 ? "s" : ""} ago`; if (n < 365) return `${Math.round(n / 30)} months ago`; const y = Math.floor(n / 365); return `${y} year${y > 1 ? "s" : ""} ago`; };
const input = "admin-input";

const Row = ({ k, v }) => v ? <div className="min-w-0"><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{k}</dt><dd className="mt-0.5 break-words font-semibold text-navy">{v}</dd></div> : null;
const Section = ({ title, children }) => <section className="border-b border-slate-100 py-4 last:border-0"><h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-brand">{title}</h4>{children}</section>;

export default function AppointmentBoard({ doctor, rows, onChange }) {
  const [tab, setTab] = useState("Pending");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState("");
  const [drafts, setDrafts] = useState({});
  const [page, setPage] = useState(1);
  const count = (t) => rows.filter((r) => (GROUP[t] || [t]).includes(r.status)).length;
  const list = rows.filter((r) => (GROUP[tab] || [tab]).includes(r.status) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / SIZE));
  const current = Math.min(page, pages);
  const shown = list.slice((current - 1) * SIZE, current * SIZE);
  const cur = rows.find((x) => x.ref === open);

  const draft = (r) => drafts[r.ref] || { date: r.status === "Continuous" && r.nextVisit ? r.nextVisit : r.date || "", time: r.slot || "", mode: modeOf(r), note: "", type: r.followUpType || "Consultation", days: r.returnAfter || 7, why: WHY[0] };
  const setD = (r, p) => setDrafts({ ...drafts, [r.ref]: { ...draft(r), ...p } });
  const slotsFor = (date) => get("nd_availability", {})[doctor.id]?.[date] ?? SLOTS;

  const act = (r, status, text, extra = {}, needNote = false, visit = false) => {
    const d = draft(r);
    const changed = d.date !== r.date || d.time !== (r.slot || "") || d.mode !== modeOf(r);
    if ((needNote || changed) && !d.note.trim()) return alert(needNote ? "Write the reason / information for the patient first" : "You changed the date, time or mode. Write a short message for the patient.");
    if (["Fixed", "Continuous"].includes(status) && !d.date) return alert("Select a date");
    put("nd_appointments", get("nd_appointments").map((x) => x.ref !== r.ref ? x : { ...x, stage: STAGE[status], status, cancelled: false, date: d.date, slot: d.time, ...(d.mode !== modeOf(r) ? { mode: d.mode === "online" ? "video" : "in-person", type: d.mode === "online" ? "Video consultation" : "Clinic visit" } : {}), doctorNote: d.note || x.doctorNote, ...extra,
      visits: [...(x.visits || []), ...(visit ? [{ date: x.date, slot: x.slot, mode: modeOf(x), outcome: text, note: d.note }] : [])],
      timeline: [...(x.timeline || []), { at: new Date().toISOString(), action: text, note: d.note }] }));
    setDrafts(({ [r.ref]: _, ...rest }) => rest); onChange();
  };
  const remove = (r) => { if (confirm("Delete this appointment?")) { put("nd_appointments", get("nd_appointments").filter((x) => x.ref !== r.ref)); setOpen(""); onChange(); } };
  const btn = (primary) => primary ? "admin-btn" : "admin-btn-outline";

  const popup = () => {
    const r = cur, d = draft(r), online = modeOf(r) === "online";
    const times = [...new Set([...slotsFor(d.date), d.time].filter(Boolean))];
    const past = rows.filter((x) => x.ref !== r.ref && same(x, r)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const everyone = [...new Set([r, ...past].map((x) => x.date).filter(Boolean))].sort();
    const holder = get("nd_users").find((u) => u.id === r.userId);
    const family = [...new Set(rows.filter((x) => x.userId && x.userId === r.userId && !same(x, r)).map((x) => `${nameOf(x)} (${x.consultFor || "Myself"})`))];
    const extras = Object.entries(r).filter(([k, v]) => !KNOWN.includes(k) && !HIDE.test(k) && typeof v !== "object" && v !== "").map(([k, v]) => [label(k), String(v)]);
    const act2 = (s, t, e, n, v) => act(r, s, t, e, n, v);
    const continueTreatment = () => act2("Continuous", `${d.why}. Continue: ${d.type}, return after ${d.days} days`, { followUpType: d.type, returnAfter: d.days, nextVisit: addDays(d.date, d.days) }, d.why !== WHY[0], true);
    return <div className="fixed inset-0 z-[70] overflow-y-auto bg-navy/50 p-3 sm:p-6" onClick={() => setOpen("")}>
      <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
          <div className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-light text-lg font-extrabold text-brand">{nameOf(r)[0]}</span><div className="min-w-0"><h3 className="truncate text-lg font-extrabold text-navy">{nameOf(r)}</h3><p className="truncate text-sm text-slate-500">{r.ref} · booked {r.createdAt ? stamp(r.createdAt) : ""}</p></div></div>
          <div className="flex items-center gap-3"><StatusBadge status={r.status} /><button aria-label="Close" className="rounded-full p-2 hover:bg-slate-100" onClick={() => setOpen("")}><X size={18} /></button></div>
        </header>
        <div className="grid lg:grid-cols-[1.25fr_1fr]">
          <div className="min-w-0 px-5 pb-5">
            <Section title="Patient"><dl className="grid gap-4 sm:grid-cols-2"><Row k="Patient name" v={nameOf(r)} /><Row k="Consultation for" v={r.consultFor || "Myself"} /><Row k="Mobile" v={r.phone} /><Row k="Email" v={r.email} /><Row k="City" v={r.city} /></dl>
              {holder && <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">Booked from the account of <b className="text-navy">{holder.name}</b> ({holder.phone || holder.email}).{family.length > 0 && <> Also booked from this account: <b className="text-navy">{family.join(", ")}</b>.</>}</p>}</Section>
            <Section title="Appointment"><dl className="grid gap-4 sm:grid-cols-2"><Row k="Preferred date" v={pretty(r.date)} /><Row k="Preferred time" v={r.slot} /><Row k="Mode" v={online ? "Online (teleconsultation)" : "Clinic visit"} />{online && <Row k="Connect via" v={r.connect} />}<Row k="Reason for visit" v={r.reason || "Not given"} />{r.status === "Continuous" && <Row k="Next visit" v={`${pretty(r.nextVisit)} · ${r.followUpType}, after ${r.returnAfter} days`} />}<Row k="Doctor message to patient" v={r.doctorNote} />{extras.map(([k, v]) => <Row key={k} k={k} v={v} />)}</dl>
              {r.files?.length > 0 && <p className="mt-3 text-sm text-slate-600">📄 {r.files.map((f) => f.name).join(", ")}</p>}</Section>
            {!["Rejected", "Cancelled"].includes(r.status) && <Section title={r.status === "Completed" ? "Need another visit?" : r.status === "Continuous" ? "Fix the next visit" : "Decision"}>
              <div className="grid gap-3 sm:grid-cols-3"><input type="date" aria-label="Date" className={input} value={d.date} onChange={(e) => setD(r, { date: e.target.value })} /><select aria-label="Time" className={input} value={d.time} onChange={(e) => setD(r, { time: e.target.value })}><option value="">Select time</option>{times.map((t) => <option key={t}>{t}</option>)}</select><select aria-label="Mode" className={input} value={d.mode} onChange={(e) => setD(r, { mode: e.target.value })}><option value="clinic">Clinic visit</option><option value="online">Teleconsultation (online)</option></select></div>
              <textarea rows="3" className={input + " mt-3"} placeholder="Message / information for the patient (required if you change date, time or mode, or reject)" value={d.note} onChange={(e) => setD(r, { note: e.target.value })} />
              {["Fixed", "Completed"].includes(r.status) && <div className="mt-3 space-y-3 rounded-xl bg-slate-50 p-3"><p className="text-sm font-semibold text-navy">To continue treatment</p>{r.status === "Fixed" && <select aria-label="Why continuing" className={input} value={d.why} onChange={(e) => setD(r, { why: e.target.value })}>{WHY.map((w) => <option key={w}>{w}</option>)}</select>}<div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_100px_auto]"><select aria-label="Treatment type" className={input} value={d.type} onChange={(e) => setD(r, { type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select><span className="text-sm text-slate-500">Return after</span><input type="number" min="1" aria-label="Days" className={input} value={d.days} onChange={(e) => setD(r, { days: e.target.value })} /><span className="text-sm text-slate-500">days</span></div></div>}
              <div className="mt-4 flex flex-wrap gap-2">
                {r.status === "Pending" && <><button className={btn(true)} onClick={() => act2("Fixed", "Appointment accepted and fixed")}>Accept and fix</button><button className={btn() + " !text-[#E64B36]"} onClick={() => act2("Rejected", "Appointment rejected", {}, true)}>Reject</button></>}
                {r.status === "Fixed" && <><button className={btn(true)} onClick={() => act2("Fixed", "Rescheduled", {}, true)}>Reschedule</button><button className={btn()} onClick={continueTreatment}>Continue treatment</button><button className={btn()} onClick={() => act2("Completed", "Visit completed", {}, false, true)}>Complete</button></>}
                {r.status === "Continuous" && <><button className={btn(true)} onClick={() => act2("Fixed", "Next visit fixed")}>Fix next visit</button><button className={btn()} onClick={() => act2("Completed", "Treatment completed", {}, false, true)}>Complete</button></>}
                {r.status === "Completed" && <button className={btn(true)} onClick={continueTreatment}>Continue treatment</button>}
              </div></Section>}
            <div className="pt-2 text-right"><button className="inline-flex items-center gap-2 text-sm font-semibold text-[#E64B36]" onClick={() => remove(r)}><Trash2 size={16} />Delete appointment</button></div>
          </div>

          <aside className="min-w-0 space-y-5 border-t border-slate-200 bg-slate-50 p-5 lg:border-l lg:border-t-0">
            <div className="grid grid-cols-3 gap-2 text-center">{[["Appointments", past.length + 1], ["First visit", pretty(everyone[0]).replace(/ 20/, " '")], ["Last visit", past[0] ? ago(past[0].date) : "-"]].map(([k, v]) => <div key={k} className="rounded-xl bg-white p-2 ring-1 ring-slate-200"><b className="block text-navy">{v}</b><span className="text-xs text-slate-500">{k}</span></div>)}</div>
            <div><h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-brand">Visits in this appointment</h4>
              {[...(r.visits || []), ...(r.timeline?.length ? [] : [])].map((v, i) => <div key={i} className="mb-2 rounded-xl bg-white p-3 text-sm ring-1 ring-slate-200"><b className="text-navy">{pretty(v.date)} {v.slot}</b> <span className="text-slate-400">· {ago(v.date)}</span><p className="text-slate-600">{v.outcome}</p>{v.note && <p className="mt-1 rounded-lg bg-brand-light p-2 text-navy">{v.note}</p>}</div>)}
              {!(r.visits || []).length && <p className="text-sm text-slate-400">No visit completed yet.</p>}
              {r.timeline?.length > 0 && <ul className="mt-2 space-y-1 border-l-4 border-brand pl-3 text-sm">{[...r.timeline].reverse().map((t, i) => <li key={i}><b className="text-navy">{t.action}</b> <span className="text-slate-400">{stamp(t.at)}</span>{t.note && <p className="text-slate-600">{t.note}</p>}</li>)}</ul>}</div>
            <div><h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-brand">Earlier appointments ({past.length})</h4>
              {past.map((x) => <button key={x.ref} onClick={() => setOpen(x.ref)} className="mb-2 block w-full rounded-xl bg-white p-3 text-left text-sm ring-1 ring-slate-200 hover:ring-brand"><span className="flex items-center justify-between gap-2"><b className="text-navy">{pretty(x.date)} {x.slot}</b><StatusBadge status={x.status} /></span><span className="text-xs text-slate-400">{ago(x.date)} · {modeOf(x) === "online" ? "Online" : "Clinic visit"}</span>{x.reason && <span className="mt-1 block text-slate-600">{x.reason}</span>}{(x.visits || []).slice(-1).map((v, i) => <span key={i} className="mt-1 block rounded-lg bg-brand-light p-2 text-navy">{v.note || v.outcome}</span>)}</button>)}
              {!past.length && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-sm text-slate-500">First visit. No earlier appointments.</p>}</div>
          </aside>
        </div>
      </div>
    </div>;
  };

  return <div>
    <div className="mb-4 flex flex-wrap gap-2">{TABS.map((t) => <button key={t} onClick={() => { setTab(t); setPage(1); }} className={`rounded-full px-5 py-2.5 font-semibold transition ${t === tab ? "bg-brand text-white" : "bg-white text-navy ring-1 ring-slate-200 hover:bg-brand-light"}`}>{t} ({count(t)})</button>)}</div>
    <label className="relative mb-4 block max-w-xl"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input className={input + " !rounded-full pl-11"} placeholder="Search patient name, mobile or ID" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label>
    <div className="space-y-2">{shown.map((r) => <button key={r.ref} onClick={() => setOpen(r.ref)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-brand hover:bg-brand-light/40">
      <span className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-light font-extrabold text-brand">{nameOf(r)[0]}</span><span className="min-w-0"><b className="block truncate text-navy">{nameOf(r)} <small className="font-normal text-slate-400">· for {r.consultFor || "Myself"}</small></b><span className="block truncate text-sm text-slate-500">{pretty(r.date)} {r.slot} · {r.phone} · {r.reason || "No reason"}</span></span></span>
      <span className="flex shrink-0 items-center gap-2"><span className="hidden items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600 sm:flex">{modeOf(r) === "online" ? <Video size={14} /> : <Building2 size={14} />}{modeOf(r) === "online" ? "Online" : "Clinic"}</span><StatusBadge status={r.status} /><ChevronRight size={18} className="text-slate-400" /></span></button>)}
      {!shown.length && <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">No {tab.toLowerCase()} appointments.</p>}</div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"><span>Showing {list.length ? (current - 1) * SIZE + 1 : 0}-{Math.min(current * SIZE, list.length)} of {list.length}</span><span className="flex items-center gap-2"><button className="admin-btn-outline" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><b>{current}/{pages}</b><button className="admin-btn-outline" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></span></div>
    {cur && popup()}
  </div>;
}
