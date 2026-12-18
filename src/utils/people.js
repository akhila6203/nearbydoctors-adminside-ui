import { get, put } from "./storage";

const today = () => new Date().toLocaleDateString("en-CA");
const has = (r, u) => { const s = JSON.stringify(r); return (u.id && s.includes(`"${u.id}"`)) || (u.name && s.includes(u.name)) || (u.email && s.includes(u.email)); };
export const section = (u, k) => u[k] || u.extra?.[k] || [];
export const apptStatus = (a) => a.cancelled ? "Cancelled" : a.stage === "rejected" ? "Rejected" : a.stage === "completed" || (a.date && a.date < today()) ? "Completed" : a.stage === "pending" ? "Pending" : "Upcoming";
export const approvalOf = (u) => u.approval || "pending";

export const unseen = (u, rec = recordsOf(u)) => {
  const seen = get("nd_admin_seen", {})[u.id] || {};
  const n = (k) => rec[k].filter((r) => !(seen[k] || []).includes(r.ref)).length;
  return { Appointments: n("appointments"), Quotes: n("quotes"), "Second opinions": n("opinions") };
};
export const markSeen = (id, kind, refs) => { const all = get("nd_admin_seen", {}); put("nd_admin_seen", { ...all, [id]: { ...all[id], [kind]: refs } }); };

export function recordsOf(u) {
  const mine = (k) => get(k).filter((r) => has(r, u));
  const appointments = mine("nd_appointments").map((a) => ({ ...a, status: apptStatus(a) }));
  const quotes = mine("nd_quote_requests"), opinions = mine("nd_second_opinions");
  const blogs = get("nd_blogs").filter((b) => has(b, u));
  const log = [
    ...appointments.map((a) => ({ type: "Appointment", text: `${a.name || a.patientName || "Patient"} - ${a.date || ""}`, at: a.createdAt, status: a.status })),
    ...quotes.map((q) => ({ type: "Quote", text: q.patient?.name || q.patientName || q.ref, at: q.createdAt, status: q.status || "awaiting" })),
    ...opinions.map((o) => ({ type: "Second opinion", text: o.name || o.patientName || o.ref, at: o.createdAt, status: o.status || "Submitted" })),
    ...blogs.map((b) => ({ type: "Blog", text: b.title, at: b.createdAt, status: b.status })),
  ].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return { appointments, quotes, opinions, blogs, log };
}
export const when = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-");
