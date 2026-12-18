const tone = {
  approved: "green",
  active: "green",
  completed: "green",
  published: "green",
  quoted: "green",
  accepted: "green",
  pending: "amber",
  awaiting: "amber",
  upcoming: "blue",
  submitted: "blue",
  draft: "slate",
  inactive: "slate",
  rejected: "red",
  cancelled: "red",
  declined: "red",
};
const cls = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  red: "bg-red-50 text-red-600 ring-red-200",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
};
export default function StatusBadge({ status = "" }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold capitalize ring-1 ${cls[tone[String(status).toLowerCase()] || "slate"]}`}
    >
      {status}
    </span>
  );
}












// const styles = {
//   Draft: "bg-amber-50 text-amber-700 ring-amber-200",
//   Inactive: "bg-slate-100 text-slate-600 ring-slate-200",
//   Pending: "bg-amber-50 text-amber-700 ring-amber-200",
//   "Under Review": "bg-violet-50 text-violet-700 ring-violet-200",
//   Review: "bg-violet-50 text-violet-700 ring-violet-200",
//   Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
//   Published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
//   Active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
//   Confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
//   Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
//   Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
//   Suspended: "bg-rose-50 text-rose-700 ring-rose-200",
//   New: "bg-sky-50 text-sky-700 ring-sky-200",
//   Submitted: "bg-sky-50 text-sky-700 ring-sky-200",
//   "In Progress": "bg-blue-50 text-blue-700 ring-blue-200",
//   Responded: "bg-teal-50 text-teal-700 ring-teal-200",
//   "In Review": "bg-violet-50 text-violet-700 ring-violet-200",
// };
// export default function StatusBadge({ status = "Pending" }) {
//   return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status] || "bg-slate-100 text-slate-600 ring-slate-200"}`}>{status}</span>;
// }
