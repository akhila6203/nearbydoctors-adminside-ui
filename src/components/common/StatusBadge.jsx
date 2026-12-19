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
  new: "amber",
  quoted: "blue",
  accepted: "green",
  scheduled: "violet",
  closed: "slate",
  confirmed: "green",
  fixed: "blue",
  continuous: "violet",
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
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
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











// const tone = {
//   approved: "green",
//   active: "green",
//   completed: "green",
//   published: "green",
//   quoted: "green",
//   accepted: "green",
//   pending: "amber",
//   awaiting: "amber",
//   upcoming: "blue",
//   new: "amber",
//   quoted: "blue",
//   accepted: "green",
//   scheduled: "violet",
//   closed: "slate",
//   confirmed: "green",
//   fixed: "blue",
//   continuous: "violet",
//   submitted: "blue",
//   draft: "slate",
//   inactive: "slate",
//   rejected: "red",
//   cancelled: "red",
//   declined: "red",
// };
// const cls = {
//   green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
//   amber: "bg-amber-50 text-amber-700 ring-amber-200",
//   blue: "bg-blue-50 text-blue-700 ring-blue-200",
//   red: "bg-red-50 text-red-600 ring-red-200",
//   violet: "bg-violet-50 text-violet-700 ring-violet-200",
//   slate: "bg-slate-100 text-slate-600 ring-slate-200",
// };
// export default function StatusBadge({ status = "" }) {
//   return (
//     <span
//       className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold capitalize ring-1 ${cls[tone[String(status).toLowerCase()] || "slate"]}`}
//     >
//       {status}
//     </span>
//   );
// }
