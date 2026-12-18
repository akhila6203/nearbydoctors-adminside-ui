import { label as nice } from "../../utils/storage";

export const pretty = (d) => (d ? new Date(d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-");
export const stamp = (d) => new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

/** Flattens an object into [label, text] pairs and skips empty values. */
export const entries = (obj, skip = []) => Object.entries(obj || {}).filter(([k, v]) => !skip.includes(k) && v !== "" && v != null && !(Array.isArray(v) && !v.length))
  .map(([k, v]) => [nice(k), Array.isArray(v) ? v.join(", ") : typeof v === "object" ? Object.entries(v).filter(([, x]) => x).map(([a, x]) => `${nice(a)}: ${x}`).join(", ") : typeof v === "boolean" ? (v ? "Yes" : "No") : String(v)]);

export const Row = ({ k, v }) => v ? <div className="min-w-0"><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{k}</dt><dd className="mt-0.5 break-words font-semibold text-navy">{v}</dd></div> : null;
export const Section = ({ title, children }) => <section className="border-b border-slate-100 py-4 last:border-0"><h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-brand">{title}</h4>{children}</section>;
export const Grid = ({ items }) => items.length ? <dl className="grid gap-4 sm:grid-cols-2">{items.map(([k, v]) => <Row key={k} k={k} v={v} />)}</dl> : <p className="text-sm text-slate-400">Not provided.</p>;
