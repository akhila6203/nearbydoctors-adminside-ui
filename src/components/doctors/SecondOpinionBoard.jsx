import { useState } from "react";
import { ChevronRight, Search, Trash2 } from "lucide-react";
import CaseShell from "../common/CaseShell";
import StatusBadge from "../common/StatusBadge";
import { Grid, Section, money, pretty, stamp } from "../common/DetailParts";
import { get, put } from "../../utils/storage";

const KEY = "nd_second_opinions";
const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM"];
const TABS = ["New", "Quoted", "Accepted", "Scheduled", "Completed", "Closed"];
const INCLUDES = ["Review of all records", "Written report", "Video / phone discussion", "Follow-up questions"];
const VERDICTS = ["Agree with current diagnosis", "Partly agree", "Disagree"];
const SIZE = 6;
const input = "admin-input";

export const stageOf = (r) => ({ Quoted: "Quoted", Accepted: "Accepted", Scheduled: "Scheduled", Completed: "Completed", Closed: "Closed", Declined: "Closed" })[r.status] || "New";
const formatOf = (r) => (/video/i.test(r.mode || "") ? "video" : /phone|tele|call/i.test(r.mode || "") ? "phone" : "written");
const btn = (primary) => (primary ? "admin-btn" : "admin-btn-outline");

export default function SecondOpinionBoard({ doctor, requests, onChange }) {
  const [tab, setTab] = useState("New");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState("");
  const [drafts, setDrafts] = useState({});
  const list = requests.filter((r) => stageOf(r) === tab && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / SIZE));
  const current = Math.min(page, pages);
  const shown = list.slice((current - 1) * SIZE, current * SIZE);
  const cur = requests.find((r) => r.ref === open);
  const draft = (r) => drafts[r.ref] || { inc: Object.fromEntries((r.quote?.includes || []).map((k) => [k, true])), amount: r.quote?.amount || "", days: r.quote?.days || 3, note: r.quote?.note || "", date: r.schedule?.date || "", time: r.schedule?.slot || "", link: r.schedule?.note || "", verdict: r.opinion?.verdict || VERDICTS[0], recommendation: r.opinion?.recommendation || "", report: r.opinion?.report || "", nextSteps: r.opinion?.nextSteps || "", msg: "" };
  const setD = (r, p) => setDrafts({ ...drafts, [r.ref]: { ...draft(r), ...p } });
  const slotsFor = (date) => get("nd_availability", {})[doctor.id]?.[date] ?? SLOTS;

  const save = (r, patch, text, note = "") => {
    put(KEY, get(KEY).map((x) => x.ref !== r.ref ? x : { ...x, ...patch, timeline: [...(x.timeline || []), { at: new Date().toISOString(), action: text, note }] }));
    setDrafts(({ [r.ref]: _, ...rest }) => rest); onChange();
  };
  const sendQuote = (r) => {
    const d = draft(r);
    if (!Number(d.amount) || !d.note.trim()) return alert("Enter the fee and explain what it covers");
    save(r, { status: "Quoted", quote: { status: "quoted", amount: Number(d.amount), days: d.days, note: d.note.trim(), includes: INCLUDES.filter((k) => d.inc[k]), quotedAt: new Date().toISOString(), validTill: new Date(Date.now() + 7 * 864e5).toISOString() } }, r.status === "Quoted" ? "Fee quote revised" : "Fee quote sent to patient", d.note);
  };
  const schedule = (r) => { const d = draft(r); if (!d.date || !d.time) return alert("Select the date and time"); save(r, { status: "Scheduled", schedule: { date: d.date, slot: d.time, note: d.link } }, `${r.status === "Scheduled" ? "Rescheduled" : "Scheduled"} ${formatOf(r) === "video" ? "video" : "phone"} discussion for ${pretty(d.date)} ${d.time}`, d.link); };
  const giveOpinion = (r) => { const d = draft(r); if (!d.recommendation.trim()) return alert("Write your recommendation for the patient"); save(r, { status: "Completed", opinion: { verdict: d.verdict, recommendation: d.recommendation.trim(), report: d.report, nextSteps: d.nextSteps, givenAt: new Date().toISOString() } }, "Second opinion delivered", d.recommendation); };
  const remove = (r) => { if (window.confirm("Delete this second opinion request?")) { put(KEY, get(KEY).filter((x) => x.ref !== r.ref)); setOpen(""); onChange(); } };

  const view = () => {
    const r = cur, d = draft(r), stage = stageOf(r), fmt = formatOf(r), times = [...new Set([...slotsFor(d.date), d.time].filter(Boolean))];
    const f = (k, label, ph, type = "text") => <input type={type} aria-label={label} placeholder={ph || label} className={input} value={d[k]} onChange={(e) => setD(r, { [k]: e.target.value })} />;
    const t = (k, label, rows = 3) => <textarea rows={rows} aria-label={label} placeholder={label} className={input} value={d[k]} onChange={(e) => setD(r, { [k]: e.target.value })} />;
    const opinionForm = <div className="space-y-3 rounded-2xl bg-slate-50 p-4"><h4 className="font-bold text-navy">Write the second opinion</h4><select aria-label="Verdict" className={input} value={d.verdict} onChange={(e) => setD(r, { verdict: e.target.value })}>{VERDICTS.map((v) => <option key={v}>{v}</option>)}</select>{t("recommendation", "Recommendation for the patient (required)", 4)}{t("report", "Detailed findings / report", 5)}{f("nextSteps", "Next steps", "Next steps (e.g. review after 6 weeks)")}<button className={btn(true)} onClick={() => giveOpinion(r)}>Deliver opinion and complete</button></div>;
    const scheduleForm = <div className="space-y-3 rounded-2xl bg-slate-50 p-4"><h4 className="font-bold text-navy">{stage === "Scheduled" ? "Reschedule the" : "Schedule the"} {fmt === "video" ? "video discussion" : "phone call"}</h4><div className="grid gap-3 sm:grid-cols-2">{f("date", "Date", "", "date")}<select aria-label="Time" className={input} value={d.time} onChange={(e) => setD(r, { time: e.target.value })}><option value="">Select time</option>{times.map((x) => <option key={x}>{x}</option>)}</select></div>{f("link", "Meeting link / phone number", fmt === "video" ? "Meeting link (Google Meet / Zoom)" : "Phone number the doctor will call from")}<button className={btn(true)} onClick={() => schedule(r)}>{stage === "Scheduled" ? "Reschedule" : "Schedule and notify patient"}</button></div>;

    const action = <div className="mx-auto max-w-3xl space-y-5">
      {r.quote?.amount && <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-400">Fee quoted</p><p className="text-2xl font-extrabold text-brand">{money(r.quote.amount)}</p><p className="mt-1 text-sm text-slate-600">{r.quote.note}</p><p className="mt-1 text-xs text-slate-400">{[(r.quote.includes || []).join(", "), r.quote.days && `Delivery in ${r.quote.days} days`].filter(Boolean).join(" · ")}</p></div>}
      {["New", "Quoted"].includes(stage) && <div className="space-y-3 rounded-2xl bg-slate-50 p-4"><h4 className="font-bold text-navy">{stage === "New" ? "Send fee quote" : "Revise fee quote"}</h4>
        <div className="grid gap-2 sm:grid-cols-2">{INCLUDES.map((k) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!d.inc[k]} onChange={(e) => setD(r, { inc: { ...d.inc, [k]: e.target.checked } })} />{k}</label>)}</div>
        <div className="grid gap-3 sm:grid-cols-2">{f("amount", "Fee amount", "Fee ₹", "number")}{f("days", "Delivery days", "Opinion in (days)", "number")}</div>{t("note", "Explain what the fee covers and what you need from the patient")}
        <div className="flex flex-wrap gap-2"><button className={btn(true)} onClick={() => sendQuote(r)}>{stage === "New" ? "Send quote" : "Send revised quote"}</button>{stage === "New" && <><button className={btn()} onClick={() => d.msg.trim() ? save(r, {}, "More records requested", d.msg) : alert("Write what is missing in the box below")}>Ask for more records</button><button className={btn() + " !text-[#E64B36]"} onClick={() => save(r, { status: "Declined" }, "Request declined", d.msg)}>Decline</button></>}</div>
        {stage === "New" && <input aria-label="Message" placeholder="Message to patient (missing records / reason for declining)" className={input} value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} />}
        {stage === "Quoted" && <div className="rounded-xl bg-white p-3 text-sm"><p className="mb-2 text-slate-500">The patient accepts or declines on the website. Mark it here only if they told you directly.</p><div className="flex gap-2"><button className={btn()} onClick={() => save(r, { status: "Accepted", quote: { ...r.quote, status: "accepted" } }, "Patient accepted the quote")}>Mark accepted</button><button className={btn() + " !text-[#E64B36]"} onClick={() => save(r, { status: "Declined", quote: { ...r.quote, status: "declined" } }, "Patient declined the quote")}>Mark declined</button></div></div>}</div>}
      {stage === "Accepted" && (fmt === "written" ? opinionForm : scheduleForm)}
      {stage === "Scheduled" && <><div className="rounded-2xl bg-slate-50 p-4"><p className="font-bold text-navy">{fmt === "video" ? "Video discussion" : "Phone call"} on {pretty(r.schedule?.date)} {r.schedule?.slot}</p><p className="text-sm text-slate-600">{r.schedule?.note}</p></div>{scheduleForm}{opinionForm}</>}
      {["Completed", "Closed"].includes(stage) && r.opinion && <div className="space-y-2 rounded-2xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-400">Opinion delivered {stamp(r.opinion.givenAt)}</p><p className="font-bold text-navy">{r.opinion.verdict}</p><p className="text-sm">{r.opinion.recommendation}</p>{r.opinion.report && <p className="text-sm text-slate-600">{r.opinion.report}</p>}{r.opinion.nextSteps && <p className="text-sm text-slate-600"><b>Next steps:</b> {r.opinion.nextSteps}</p>}</div>}
      {stage === "Completed" && <button className={btn(true)} onClick={() => save(r, { status: "Closed" }, "Case closed")}>Close case</button>}
      {r.timeline?.length > 0 && <div><h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-brand">Progress</h4><ul className="space-y-2 border-l-4 border-brand pl-3 text-sm">{[...r.timeline].reverse().map((x, i) => <li key={i}><b className="text-navy">{x.action}</b> <span className="text-slate-400">{stamp(x.at)}</span>{x.note && <p className="text-slate-600">{x.note}</p>}</li>)}</ul></div>}
      <div className="text-right"><button className="inline-flex items-center gap-2 text-sm font-semibold text-[#E64B36]" onClick={() => remove(r)}><Trash2 size={16} />Delete request</button></div></div>;

    return <CaseShell onBack={() => setOpen("")} backLabel="Back to second opinions" title={r.name} subtitle={`${r.ref} · ${r.service} · ${r.mode} · sent ${stamp(r.createdAt)}`} badge={<StatusBadge status={r.status === "Submitted" ? "New" : r.status} />} start={stage === "Closed" ? "Patient" : "Fee and opinion"} tabs={[
      { name: "Patient", node: <Section title="Patient"><Grid items={[["Name", r.name], ["Age", r.age], ["Gender", r.gender], ["Mobile", r.phone], ["Email", r.email], ["Medical service", r.service], ["Doctor chosen", r.doctorName], ["Preferred language", r.language], ["Opinion format", r.mode]]} /></Section> },
      { name: "Case", node: <div><Section title="Current diagnosis / condition"><p className="whitespace-pre-wrap text-navy">{r.condition || "-"}</p></Section><Section title="Question for the specialist"><p className="whitespace-pre-wrap text-navy">{r.question || "-"}</p></Section></div> },
      { name: "Medical records", node: <Section title="Medical records"><ul className="space-y-1 text-sm">{(r.files || []).map((x, i) => <li key={i} className="rounded-lg bg-slate-50 px-3 py-2">📄 {x.name}{x.size ? ` · ${Math.round(x.size / 1024)} KB` : ""}</li>)}</ul>{!r.files?.length && <p className="text-sm text-slate-400">No records uploaded.</p>}<p className="mt-2 text-xs text-slate-400">Only the doctor chosen by the patient can see these.</p></Section> },
      { name: "Fee and opinion", node: action },
    ]} />;
  };

  if (cur) return view();
  return <div>
    <div className="mb-4 flex flex-wrap gap-2">{TABS.map((x) => <button key={x} onClick={() => { setTab(x); setPage(1); }} className={`rounded-full px-5 py-2.5 font-semibold transition ${x === tab ? "bg-brand text-white" : "bg-white text-navy ring-1 ring-slate-200 hover:bg-brand-light"}`}>{x} ({requests.filter((r) => stageOf(r) === x).length})</button>)}</div>
    <label className="relative mb-4 block max-w-xl"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input className={input + " !rounded-full pl-11"} placeholder="Search patient, service or ID" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label>
    <div className="space-y-2">{shown.map((r) => <button key={r.ref} onClick={() => setOpen(r.ref)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-brand hover:bg-brand-light/40"><span className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-light font-extrabold text-brand">{r.name?.[0]}</span><span className="min-w-0"><b className="block truncate text-navy">{r.name} <small className="font-normal text-slate-400">· {r.ref}</small></b><span className="block truncate text-sm text-slate-500">{r.service} · {r.mode} · {pretty(r.createdAt)}{r.quote?.amount ? ` · ${money(r.quote.amount)}` : ""}</span></span></span><span className="flex shrink-0 items-center gap-2"><StatusBadge status={r.status === "Submitted" ? "New" : r.status} /><ChevronRight size={18} className="text-slate-400" /></span></button>)}
      {!shown.length && <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">No {tab.toLowerCase()} second opinions.</p>}</div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"><span>Showing {list.length ? (current - 1) * SIZE + 1 : 0}-{Math.min(current * SIZE, list.length)} of {list.length}</span><span className="flex items-center gap-2"><button className="admin-btn-outline" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><b>{current}/{pages}</b><button className="admin-btn-outline" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></span></div>
  </div>;
}












// import { useState } from "react";
// import { ChevronRight, Search, Trash2 } from "lucide-react";
// import CaseShell from "../common/CaseShell";
// import StatusBadge from "../common/StatusBadge";
// import { Grid, Section, money, pretty, stamp } from "../common/DetailParts";
// import { get, put } from "../../utils/storage";

// const KEY = "nd_second_opinions";
// const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM"];
// const TABS = ["New", "Quoted", "Accepted", "Scheduled", "Completed", "Closed"];
// const INCLUDES = ["Review of all records", "Written report", "Video / phone discussion", "Follow-up questions"];
// const VERDICTS = ["Agree with current diagnosis", "Partly agree", "Disagree"];
// const SIZE = 6;
// const input = "admin-input";

// export const stageOf = (r) => ({ Quoted: "Quoted", Accepted: "Accepted", Scheduled: "Scheduled", Completed: "Completed", Closed: "Closed", Declined: "Closed" })[r.status] || "New";
// const formatOf = (r) => (/video/i.test(r.mode || "") ? "video" : /phone|tele|call/i.test(r.mode || "") ? "phone" : "written");
// const btn = (primary) => (primary ? "admin-btn" : "admin-btn-outline");

// export default function SecondOpinionBoard({ doctor, requests, onChange }) {
//   const [tab, setTab] = useState("New");
//   const [q, setQ] = useState("");
//   const [page, setPage] = useState(1);
//   const [open, setOpen] = useState("");
//   const [drafts, setDrafts] = useState({});
//   const list = requests.filter((r) => stageOf(r) === tab && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
//   const pages = Math.max(1, Math.ceil(list.length / SIZE));
//   const current = Math.min(page, pages);
//   const shown = list.slice((current - 1) * SIZE, current * SIZE);
//   const cur = requests.find((r) => r.ref === open);
//   const draft = (r) => drafts[r.ref] || { inc: Object.fromEntries((r.quote?.includes || []).map((k) => [k, true])), amount: r.quote?.amount || "", days: r.quote?.days || 3, note: r.quote?.note || "", date: r.schedule?.date || "", time: r.schedule?.slot || "", link: r.schedule?.note || "", verdict: r.opinion?.verdict || VERDICTS[0], recommendation: r.opinion?.recommendation || "", report: r.opinion?.report || "", nextSteps: r.opinion?.nextSteps || "", msg: "" };
//   const setD = (r, p) => setDrafts({ ...drafts, [r.ref]: { ...draft(r), ...p } });
//   const slotsFor = (date) => get("nd_availability", {})[doctor.id]?.[date] ?? SLOTS;

//   const save = (r, patch, text, note = "") => {
//     put(KEY, get(KEY).map((x) => x.ref !== r.ref ? x : { ...x, ...patch, timeline: [...(x.timeline || []), { at: new Date().toISOString(), action: text, note }] }));
//     setDrafts(({ [r.ref]: _, ...rest }) => rest); onChange();
//   };
//   const sendQuote = (r) => {
//     const d = draft(r);
//     if (!Number(d.amount) || !d.note.trim()) return alert("Enter the fee and explain what it covers");
//     save(r, { status: "Quoted", quote: { status: "quoted", amount: Number(d.amount), days: d.days, note: d.note.trim(), includes: INCLUDES.filter((k) => d.inc[k]), quotedAt: new Date().toISOString(), validTill: new Date(Date.now() + 7 * 864e5).toISOString() } }, r.status === "Quoted" ? "Fee quote revised" : "Fee quote sent to patient", d.note);
//   };
//   const schedule = (r) => { const d = draft(r); if (!d.date || !d.time) return alert("Select the date and time"); save(r, { status: "Scheduled", schedule: { date: d.date, slot: d.time, note: d.link } }, `${r.status === "Scheduled" ? "Rescheduled" : "Scheduled"} ${formatOf(r) === "video" ? "video" : "phone"} discussion for ${pretty(d.date)} ${d.time}`, d.link); };
//   const giveOpinion = (r) => { const d = draft(r); if (!d.recommendation.trim()) return alert("Write your recommendation for the patient"); save(r, { status: "Completed", opinion: { verdict: d.verdict, recommendation: d.recommendation.trim(), report: d.report, nextSteps: d.nextSteps, givenAt: new Date().toISOString() } }, "Second opinion delivered", d.recommendation); };
//   const remove = (r) => { if (window.confirm("Delete this second opinion request?")) { put(KEY, get(KEY).filter((x) => x.ref !== r.ref)); setOpen(""); onChange(); } };

//   const view = () => {
//     const r = cur, d = draft(r), stage = stageOf(r), fmt = formatOf(r), times = [...new Set([...slotsFor(d.date), d.time].filter(Boolean))];
//     const f = (k, label, ph, type = "text") => <input type={type} aria-label={label} placeholder={ph || label} className={input} value={d[k]} onChange={(e) => setD(r, { [k]: e.target.value })} />;
//     const t = (k, label, rows = 3) => <textarea rows={rows} aria-label={label} placeholder={label} className={input} value={d[k]} onChange={(e) => setD(r, { [k]: e.target.value })} />;
//     const opinionForm = <div className="space-y-3 rounded-2xl bg-slate-50 p-4"><h4 className="font-bold text-navy">Write the second opinion</h4><select aria-label="Verdict" className={input} value={d.verdict} onChange={(e) => setD(r, { verdict: e.target.value })}>{VERDICTS.map((v) => <option key={v}>{v}</option>)}</select>{t("recommendation", "Recommendation for the patient (required)", 4)}{t("report", "Detailed findings / report", 5)}{f("nextSteps", "Next steps", "Next steps (e.g. review after 6 weeks)")}<button className={btn(true)} onClick={() => giveOpinion(r)}>Deliver opinion and complete</button></div>;
//     const scheduleForm = <div className="space-y-3 rounded-2xl bg-slate-50 p-4"><h4 className="font-bold text-navy">{stage === "Scheduled" ? "Reschedule the" : "Schedule the"} {fmt === "video" ? "video discussion" : "phone call"}</h4><div className="grid gap-3 sm:grid-cols-2">{f("date", "Date", "", "date")}<select aria-label="Time" className={input} value={d.time} onChange={(e) => setD(r, { time: e.target.value })}><option value="">Select time</option>{times.map((x) => <option key={x}>{x}</option>)}</select></div>{f("link", "Meeting link / phone number", fmt === "video" ? "Meeting link (Google Meet / Zoom)" : "Phone number the doctor will call from")}<button className={btn(true)} onClick={() => schedule(r)}>{stage === "Scheduled" ? "Reschedule" : "Schedule and notify patient"}</button></div>;

//     const action = <div className="mx-auto max-w-3xl space-y-5">
//       {r.quote?.amount && <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-400">Fee quoted</p><p className="text-2xl font-extrabold text-brand">{money(r.quote.amount)}</p><p className="mt-1 text-sm text-slate-600">{r.quote.note}</p><p className="mt-1 text-xs text-slate-400">{[(r.quote.includes || []).join(", "), r.quote.days && `Delivery in ${r.quote.days} days`].filter(Boolean).join(" · ")}</p></div>}
//       {["New", "Quoted"].includes(stage) && <div className="space-y-3 rounded-2xl bg-slate-50 p-4"><h4 className="font-bold text-navy">{stage === "New" ? "Send fee quote" : "Revise fee quote"}</h4>
//         <div className="grid gap-2 sm:grid-cols-2">{INCLUDES.map((k) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!d.inc[k]} onChange={(e) => setD(r, { inc: { ...d.inc, [k]: e.target.checked } })} />{k}</label>)}</div>
//         <div className="grid gap-3 sm:grid-cols-2">{f("amount", "Fee amount", "Fee ₹", "number")}{f("days", "Delivery days", "Opinion in (days)", "number")}</div>{t("note", "Explain what the fee covers and what you need from the patient")}
//         <div className="flex flex-wrap gap-2"><button className={btn(true)} onClick={() => sendQuote(r)}>{stage === "New" ? "Send quote" : "Send revised quote"}</button>{stage === "New" && <><button className={btn()} onClick={() => d.msg.trim() ? save(r, {}, "More records requested", d.msg) : alert("Write what is missing in the box below")}>Ask for more records</button><button className={btn() + " !text-[#E64B36]"} onClick={() => save(r, { status: "Declined" }, "Request declined", d.msg)}>Decline</button></>}</div>
//         {stage === "New" && <input aria-label="Message" placeholder="Message to patient (missing records / reason for declining)" className={input} value={d.msg} onChange={(e) => setD(r, { msg: e.target.value })} />}
//         {stage === "Quoted" && <div className="rounded-xl bg-white p-3 text-sm"><p className="mb-2 text-slate-500">The patient accepts or declines on the website. Mark it here only if they told you directly.</p><div className="flex gap-2"><button className={btn()} onClick={() => save(r, { status: "Accepted", quote: { ...r.quote, status: "accepted" } }, "Patient accepted the quote")}>Mark accepted</button><button className={btn() + " !text-[#E64B36]"} onClick={() => save(r, { status: "Declined", quote: { ...r.quote, status: "declined" } }, "Patient declined the quote")}>Mark declined</button></div></div>}</div>}
//       {stage === "Accepted" && (fmt === "written" ? opinionForm : scheduleForm)}
//       {stage === "Scheduled" && <><div className="rounded-2xl bg-slate-50 p-4"><p className="font-bold text-navy">{fmt === "video" ? "Video discussion" : "Phone call"} on {pretty(r.schedule?.date)} {r.schedule?.slot}</p><p className="text-sm text-slate-600">{r.schedule?.note}</p></div>{scheduleForm}{opinionForm}</>}
//       {["Completed", "Closed"].includes(stage) && r.opinion && <div className="space-y-2 rounded-2xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-400">Opinion delivered {stamp(r.opinion.givenAt)}</p><p className="font-bold text-navy">{r.opinion.verdict}</p><p className="text-sm">{r.opinion.recommendation}</p>{r.opinion.report && <p className="text-sm text-slate-600">{r.opinion.report}</p>}{r.opinion.nextSteps && <p className="text-sm text-slate-600"><b>Next steps:</b> {r.opinion.nextSteps}</p>}</div>}
//       {stage === "Completed" && <button className={btn(true)} onClick={() => save(r, { status: "Closed" }, "Case closed")}>Close case</button>}
//       {r.timeline?.length > 0 && <div><h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-brand">Progress</h4><ul className="space-y-2 border-l-4 border-brand pl-3 text-sm">{[...r.timeline].reverse().map((x, i) => <li key={i}><b className="text-navy">{x.action}</b> <span className="text-slate-400">{stamp(x.at)}</span>{x.note && <p className="text-slate-600">{x.note}</p>}</li>)}</ul></div>}
//       <div className="text-right"><button className="inline-flex items-center gap-2 text-sm font-semibold text-[#E64B36]" onClick={() => remove(r)}><Trash2 size={16} />Delete request</button></div></div>;

//     return <CaseShell onBack={() => setOpen("")} backLabel="Back to second opinions" title={r.name} subtitle={`${r.ref} · ${r.service} · ${r.mode} · sent ${stamp(r.createdAt)}`} badge={<StatusBadge status={r.status === "Submitted" ? "New" : r.status} />} start={stage === "Closed" ? "Patient" : "Fee and opinion"} tabs={[
//       { name: "Patient", node: <Section title="Patient"><Grid items={[["Name", r.name], ["Age", r.age], ["Gender", r.gender], ["Mobile", r.phone], ["Email", r.email], ["Medical service", r.service], ["Doctor chosen", r.doctorName], ["Preferred language", r.language], ["Opinion format", r.mode]]} /></Section> },
//       { name: "Case", node: <div><Section title="Current diagnosis / condition"><p className="whitespace-pre-wrap text-navy">{r.condition || "-"}</p></Section><Section title="Question for the specialist"><p className="whitespace-pre-wrap text-navy">{r.question || "-"}</p></Section></div> },
//       { name: "Medical records", node: <Section title="Medical records"><ul className="space-y-1 text-sm">{(r.files || []).map((x, i) => <li key={i} className="rounded-lg bg-slate-50 px-3 py-2">📄 {x.name}{x.size ? ` · ${Math.round(x.size / 1024)} KB` : ""}</li>)}</ul>{!r.files?.length && <p className="text-sm text-slate-400">No records uploaded.</p>}<p className="mt-2 text-xs text-slate-400">Only the doctor chosen by the patient can see these.</p></Section> },
//       { name: "Fee and opinion", node: action },
//     ]} />;
//   };

//   if (cur) return view();
//   return <div>
//     <div className="mb-4 flex flex-wrap gap-2">{TABS.map((x) => <button key={x} onClick={() => { setTab(x); setPage(1); }} className={`rounded-full px-5 py-2.5 font-semibold transition ${x === tab ? "bg-brand text-white" : "bg-white text-navy ring-1 ring-slate-200 hover:bg-brand-light"}`}>{x} ({requests.filter((r) => stageOf(r) === x).length})</button>)}</div>
//     <label className="relative mb-4 block max-w-xl"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input className={input + " !rounded-full pl-11"} placeholder="Search patient, service or ID" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label>
//     <div className="space-y-2">{shown.map((r) => <button key={r.ref} onClick={() => setOpen(r.ref)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-brand hover:bg-brand-light/40"><span className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-light font-extrabold text-brand">{r.name?.[0]}</span><span className="min-w-0"><b className="block truncate text-navy">{r.name} <small className="font-normal text-slate-400">· {r.ref}</small></b><span className="block truncate text-sm text-slate-500">{r.service} · {r.mode} · {pretty(r.createdAt)}{r.quote?.amount ? ` · ${money(r.quote.amount)}` : ""}</span></span></span><span className="flex shrink-0 items-center gap-2"><StatusBadge status={r.status === "Submitted" ? "New" : r.status} /><ChevronRight size={18} className="text-slate-400" /></span></button>)}
//       {!shown.length && <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">No {tab.toLowerCase()} second opinions.</p>}</div>
//     <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"><span>Showing {list.length ? (current - 1) * SIZE + 1 : 0}-{Math.min(current * SIZE, list.length)} of {list.length}</span><span className="flex items-center gap-2"><button className="admin-btn-outline" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><b>{current}/{pages}</b><button className="admin-btn-outline" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></span></div>
//   </div>;
// }
