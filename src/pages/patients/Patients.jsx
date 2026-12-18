import { useState } from "react";
import { Eye } from "lucide-react";
import DataTable from "../../components/common/DataTable";
import Toolbar from "../../components/common/Toolbar";
import Drawer from "../../components/common/Drawer";
import Tabs, { Info } from "../../components/common/Tabs";
import MiniTable from "../../components/common/MiniTable";
import StatusBadge from "../../components/common/StatusBadge";
import { get } from "../../utils/storage";
import { recordsOf, when } from "../../utils/people";

const TABS = ["Profile", "Appointments", "Booked for", "Quotes", "Second opinions"];

export default function Patients() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [tab, setTab] = useState(TABS[0]);
  const rows = get("nd_users").filter((u) => u.role === "patient" && JSON.stringify(u).toLowerCase().includes(q.toLowerCase()));
  const rec = open && recordsOf(open);
  const people = rec ? Object.values(rec.appointments.reduce((m, a) => { const k = (a.name || a.patientName || "") + "|" + (a.consultFor || "Myself"); m[k] = m[k] || { id: k, name: a.name || a.patientName, relation: a.consultFor || "Myself", visits: 0, last: "" }; m[k].visits++; if (String(a.date) > m[k].last) m[k].last = a.date; return m; }, {})) : [];
  const count = (s) => rec.appointments.filter((a) => a.status === s).length;
  const cols = [
    { key: "name", label: "Patient", render: (r) => <div><p className="font-bold text-navy">{r.name}</p><p className="text-sm text-slate-500">{r.email}</p></div> },
    { key: "phone", label: "Phone" }, { key: "city", label: "City" },
    { key: "createdAt", label: "Joined", render: (r) => when(r.createdAt) },
    { key: "visits", label: "Appointments", render: (r) => recordsOf(r).appointments.length },
    { key: "actions", label: "Action", render: (r) => <button title="View" className="icon-btn" onClick={() => { setTab(TABS[0]); setOpen(r); }}><Eye size={17} /></button> },
  ];
  return <>
    <Toolbar search={q} onSearch={setQ} />
    <DataTable columns={cols} rows={rows} />
    {open && <Drawer title={open.name} onClose={() => setOpen(null)}>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">{["Pending", "Fixed", "Continuous", "Completed", "Cancelled"].map((s) => <div key={s} className="rounded-xl bg-brand-light p-3 text-center"><p className="text-2xl font-extrabold text-brand">{count(s)}</p><p className="text-sm text-navy">{s}</p></div>)}</div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "Profile" && <Info items={[["Email", open.email], ["Phone", open.phone], ["City", open.city], ["Age", open.age], ["Gender", open.gender], ["Registered (login account)", when(open.createdAt)]]} />}
      {tab === "Appointments" && <MiniTable rows={rec.appointments} cols={[["name", "Patient", (r) => `${r.name || r.patientName} (${r.consultFor || "Myself"})`], ["doctorName", "Doctor"], ["date", "Date", (r) => `${r.date || ""} ${r.slot || ""}`], ["reason", "Reason"], ["status", "Status"]]} />}
      {tab === "Booked for" && <MiniTable rows={people} cols={[["name", "Patient"], ["relation", "Relation"], ["visits", "Appointments"], ["last", "Last visit"]]} />}
      {tab === "Quotes" && <MiniTable rows={rec.quotes} cols={[["ref", "Ref"], ["doctors", "Doctors", (r) => r.doctors?.map((d) => d.name).join(", ") || "-"], ["createdAt", "Date", (r) => when(r.createdAt)], ["status", "Status"]]} />}
      {tab === "Second opinions" && <MiniTable rows={rec.opinions} cols={[["ref", "Ref"], ["createdAt", "Date", (r) => when(r.createdAt)], ["status", "Status"]]} />}
    </Drawer>}
  </>;
}









// import CrudPage from "../../components/common/CrudPage";

// const columns = ["name", "email", "phone", "city", "status"];

// export default function Patients() {
//   return <CrudPage page="Patients" columns={columns} />;
// }
