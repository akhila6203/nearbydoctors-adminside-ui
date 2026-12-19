import { get } from "./storage";
import { apptStatus } from "./people";
import { stageOf as quoteStage } from "../components/doctors/QuoteBoard";
import { stageOf as opinionStage } from "../components/doctors/SecondOpinionBoard";

/** One read of everything the dashboard, reports and notifications need. */
export function snapshot() {
  const users = get("nd_users");
  const appts = get("nd_appointments").map((a) => ({ ...a, stage: apptStatus(a) }));
  const quotes = get("nd_quote_requests").flatMap((r) => (r.doctors || []).map((d) => ({ ref: r.ref, doctorId: d.key, doctorName: d.name, speciality: d.speciality, patient: r.patient?.name, items: r.items || [], createdAt: r.createdAt, stage: quoteStage(r.quotes?.[d.key] || {}) })));
  const ops = get("nd_second_opinions").map((o) => ({ ...o, stage: opinionStage(o) }));
  return { users, doctors: users.filter((u) => u.role === "doctor"), patients: users.filter((u) => u.role === "patient"), appts, quotes, ops, blogs: get("nd_blogs") };
}
export const countOf = (rows, stage) => rows.filter((r) => r.stage === stage).length;
export const inMonth = (rows, d = new Date()) => rows.filter((r) => { const x = new Date(r.createdAt); return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth(); }).length;
export const monthly = (rows, year = new Date().getFullYear()) => Array.from({ length: 12 }, (_, m) => rows.filter((r) => { const x = new Date(r.createdAt); return x.getFullYear() === year && x.getMonth() === m; }).length);
