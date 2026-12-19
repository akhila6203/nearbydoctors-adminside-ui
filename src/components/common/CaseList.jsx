import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DataTable from "./DataTable";
import Toolbar from "./Toolbar";
import StatusBadge from "./StatusBadge";
import { pretty } from "./DetailParts";

/** Read-only list of one kind of request across all doctors. rows: { id, patient, what, doctor, doctorId, when, status } */
export default function CaseList({ rows, tab }) {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const shown = rows.filter((r) => (filter === "All" || r.status === filter) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const cols = [
    { key: "patient", label: "Patient", render: (r) => <b className="text-navy">{r.patient || "-"}</b> },
    { key: "what", label: "Details", render: (r) => <span className="block max-w-[280px] truncate">{r.what}</span> },
    { key: "doctor", label: "Doctor" },
    { key: "when", label: "Date", render: (r) => pretty(r.when) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "a", label: "Action", render: (r) => <button className="admin-btn-outline !px-3 !py-1" disabled={!r.doctorId} onClick={() => nav(`/doctors/${r.doctorId}?tab=${encodeURIComponent(tab)}`, { state: { from: "/doctors/approved" } })}>Manage</button> },
  ];
  return <><Toolbar search={q} onSearch={setQ} filter={filter} onFilter={setFilter} options={[...new Set(rows.map((r) => r.status))]} /><DataTable columns={cols} rows={shown} /></>;
}
