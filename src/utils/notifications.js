import { get, put } from "./storage";
import { snapshot } from "./stats";
import { approvalOf } from "./people";

const KEY = "nd_admin_read";

/** Things that need the admin's attention, newest first. Built from the live data, so nothing is stored twice. */
export function buildNotifications() {
  const s = snapshot(), out = [];
  s.doctors.filter((d) => approvalOf(d) === "pending").forEach((d) => out.push({ id: "doc-" + d.id, type: "Doctor", title: `${d.name} registered`, text: [d.speciality, d.city].filter(Boolean).join(" · ") + " · waiting for approval", at: d.createdAt, to: "/doctors/registrations" }));
  s.appts.filter((a) => a.stage === "Pending").forEach((a) => out.push({ id: "apt-" + a.ref, type: "Appointment", title: `${a.name || a.patientName} requested an appointment`, text: `${a.doctorName || "Doctor"} · ${a.date || ""} ${a.slot || ""}`, at: a.createdAt, to: `/doctors/${a.doctor || a.doctorId}?tab=Appointments` }));
  s.quotes.forEach((q) => {
    if (q.stage === "New") out.push({ id: "quote-" + q.ref + q.doctorId, type: "Quote", title: `${q.patient} requested a quote`, text: `${q.items.join(", ")} · ${q.doctorName}`, at: q.createdAt, to: `/doctors/${q.doctorId}?tab=Quotes` });
    if (q.stage === "Accepted") out.push({ id: "quote-acc-" + q.ref + q.doctorId, type: "Quote", title: `${q.patient} accepted the quote`, text: `Confirm the date · ${q.doctorName}`, at: q.createdAt, to: `/doctors/${q.doctorId}?tab=Quotes` });
  });
  s.ops.forEach((o) => {
    if (o.stage === "New") out.push({ id: "op-" + o.ref, type: "Second opinion", title: `${o.name} requested a second opinion`, text: `${o.service} · ${o.mode}`, at: o.createdAt, to: `/doctors/${o.doctorId}?tab=${encodeURIComponent("Second opinions")}` });
    if (o.stage === "Accepted") out.push({ id: "op-acc-" + o.ref, type: "Second opinion", title: `${o.name} accepted the fee`, text: `Deliver the opinion · ${o.doctorName}`, at: o.createdAt, to: `/doctors/${o.doctorId}?tab=${encodeURIComponent("Second opinions")}` });
  });
  s.blogs.filter((b) => b.status === "Pending").forEach((b) => out.push({ id: "blog-" + b.id, type: "Blog", title: `Blog waiting for review: ${b.title}`, text: b.doctorName || "", at: b.createdAt, to: `/doctors/${b.doctorId}` }));
  return out.sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
}
export const readIds = () => get(KEY, []);
export const markRead = (ids) => put(KEY, [...new Set([...readIds(), ...ids])]);
export const unreadCount = () => { const read = readIds(); return buildNotifications().filter((n) => !read.includes(n.id)).length; };
