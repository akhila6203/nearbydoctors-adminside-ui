import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, Pencil, Trash2 } from "lucide-react";
import DataTable from "../../components/common/DataTable";
import Toolbar from "../../components/common/Toolbar";
import StatusBadge from "../../components/common/StatusBadge";
import { get, put } from "../../utils/storage";
import { approvalOf, unseen, when } from "../../utils/people";

export default function DoctorTable({ only, showRequests = false }) {
  const [, setTick] = useState(0);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const nav = useNavigate();
  const { pathname } = useLocation();
  const all = get("nd_users").filter((u) => u.role === "doctor" && (!only || only(approvalOf(u))));
  const rows = all.filter((u) => (filter === "All" || approvalOf(u) === filter) && JSON.stringify(u).toLowerCase().includes(q.toLowerCase()));
  const remove = (d) => { if (confirm("Delete " + d.name + "? Their profile will be removed.")) { put("nd_users", get("nd_users").filter((u) => u.id !== d.id)); setTick((n) => n + 1); } };
  const allCols = [
    { key: "name", label: "Doctor", render: (r) => <div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-light font-bold text-brand">{r.name.replace(/^Dr\.?\s*/, "").split(" ").map((w) => w[0]).join("").slice(0, 2)}</span><div className="min-w-0"><p className="truncate font-bold text-navy">{r.name}</p><p className="truncate text-sm text-slate-500">{r.email}</p></div></div> },
    { key: "speciality", label: "Speciality" }, { key: "city", label: "Location" },
    { key: "experience", label: "Experience", render: (r) => r.experience ? r.experience + " years" : "-" },
    { key: "createdAt", label: "Submitted", render: (r) => when(r.createdAt) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={approvalOf(r)} /> },
    { key: "actions", label: "Actions", render: (r) => <div className="flex gap-1"><button title="View" className="icon-btn" onClick={() => nav(`/doctors/${r.id}`, { state: { from: pathname } })}><Eye size={17} /></button><button title="Edit" className="icon-btn" onClick={() => nav(`/doctors/${r.id}?edit=1`, { state: { from: pathname } })}><Pencil size={17} /></button><button title="Delete" className="icon-btn text-[#E64B36]" onClick={() => remove(r)}><Trash2 size={17} /></button></div> },
    { key: "req", label: "New requests", render: (r) => { const list = Object.entries(unseen(r)).filter(([, n]) => n > 0); return list.length ? <div className="flex flex-wrap gap-1">{list.map(([k, n]) => <span key={k} className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">{k.replace("Second opinions", "Opinions")} {n}</span>)}</div> : <span className="text-slate-400">-</span>; } },
  ];
  const cols = showRequests ? allCols : allCols.filter((c) => c.key !== "req");
  return <>
    <Toolbar search={q} onSearch={setQ} filter={filter} onFilter={setFilter} options={[...new Set(all.map(approvalOf))]} />
    <DataTable columns={cols} rows={rows} />
  </>;
}










// import { useState } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { Eye, Pencil, Trash2 } from "lucide-react";
// import DataTable from "../../components/common/DataTable";
// import Toolbar from "../../components/common/Toolbar";
// import StatusBadge from "../../components/common/StatusBadge";
// import { get, put } from "../../utils/storage";
// import { approvalOf, unseen, when } from "../../utils/people";

// export default function DoctorTable({ only }) {
//   const [, setTick] = useState(0);
//   const [q, setQ] = useState("");
//   const [filter, setFilter] = useState("All");
//   const nav = useNavigate();
//   const { pathname } = useLocation();
//   const all = get("nd_users").filter((u) => u.role === "doctor" && (!only || only(approvalOf(u))));
//   const rows = all.filter((u) => (filter === "All" || approvalOf(u) === filter) && JSON.stringify(u).toLowerCase().includes(q.toLowerCase()));
//   const remove = (d) => { if (confirm("Delete " + d.name + "? Their profile will be removed.")) { put("nd_users", get("nd_users").filter((u) => u.id !== d.id)); setTick((n) => n + 1); } };
//   const cols = [
//     { key: "name", label: "Doctor", render: (r) => <div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-light font-bold text-brand">{r.name.replace(/^Dr\.?\s*/, "").split(" ").map((w) => w[0]).join("").slice(0, 2)}</span><div className="min-w-0"><p className="truncate font-bold text-navy">{r.name}</p><p className="truncate text-sm text-slate-500">{r.email}</p></div></div> },
//     { key: "speciality", label: "Speciality" }, { key: "city", label: "Location" },
//     { key: "experience", label: "Experience", render: (r) => r.experience ? r.experience + " years" : "-" },
//     { key: "createdAt", label: "Submitted", render: (r) => when(r.createdAt) },
//     { key: "status", label: "Status", render: (r) => <StatusBadge status={approvalOf(r)} /> },
//     { key: "actions", label: "Actions", render: (r) => <div className="flex gap-1"><button title="View" className="icon-btn" onClick={() => nav(`/doctors/${r.id}`, { state: { from: pathname } })}><Eye size={17} /></button><button title="Edit" className="icon-btn" onClick={() => nav(`/doctors/${r.id}?edit=1`, { state: { from: pathname } })}><Pencil size={17} /></button><button title="Delete" className="icon-btn text-[#E64B36]" onClick={() => remove(r)}><Trash2 size={17} /></button></div> },
//     { key: "req", label: "New requests", render: (r) => { const list = Object.entries(unseen(r)).filter(([, n]) => n > 0); return list.length ? <div className="flex flex-wrap gap-1">{list.map(([k, n]) => <span key={k} className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">{k.replace("Second opinions", "Opinions")} {n}</span>)}</div> : <span className="text-slate-400">-</span>; } },
//   ];
//   return <>
//     <Toolbar search={q} onSearch={setQ} filter={filter} onFilter={setFilter} options={[...new Set(all.map(approvalOf))]} />
//     <DataTable columns={cols} rows={rows} />
//   </>;
// }
