import { useState } from "react";
import { get, put } from "../../utils/storage";
import MiniTable from "../common/MiniTable";
import Tabs from "../common/Tabs";

const VIEWS = ["Requests", "Upcoming", "History"];
const group = { Requests: ["Pending"], Upcoming: ["Upcoming"], History: ["Completed", "Cancelled", "Rejected"] };

export default function DoctorAppointments({ appointments, onChange }) {
  const [view, setView] = useState("Requests");
  const [edit, setEdit] = useState(null);
  const rows = appointments.filter((a) => group[view].includes(a.status));
  const update = (a, patch) => { put("nd_appointments", get("nd_appointments").map((x) => x.ref === a.ref ? { ...x, ...patch } : x)); setEdit(null); onChange(); };
  const btn = "admin-btn-outline !px-3 !py-1";
  const actions = (a) => <div className="flex flex-wrap gap-1">
    {a.status === "Pending" && <button className={btn} onClick={() => update(a, { stage: "fixed" })}>Approve</button>}
    {a.status === "Pending" && <button className={btn + " !text-[#E64B36]"} onClick={() => update(a, { stage: "rejected" })}>Reject</button>}
    {["Pending", "Upcoming"].includes(a.status) && <button className={btn} onClick={() => setEdit({ ...a })}>Schedule</button>}
    {a.status === "Upcoming" && <button className={btn} onClick={() => update(a, { stage: "completed" })}>Complete</button>}
  </div>;
  return <>
    <Tabs tabs={VIEWS} active={view} onChange={setView} />
    <MiniTable rows={rows} cols={[["name", "Patient", (r) => r.name || r.patientName || "-"], ["date", "Date"], ["time", "Time", (r) => r.time || r.slot || "-"], ["mode", "Mode", (r) => /online/i.test(r.mode || r.type || "") ? "Online" : "In-person"], ["reason", "Reason"], ["status", "Status"], ["a", "Action", actions]]} />
    {edit && <div className="fixed inset-0 z-[70] grid place-items-center bg-navy/50 p-4"><div className="w-full max-w-md space-y-3 rounded-2xl bg-white p-5">
      <b className="text-lg text-navy">Schedule appointment</b>
      <input type="date" className="admin-input" value={edit.date || ""} onChange={(e) => setEdit({ ...edit, date: e.target.value })} />
      <input type="time" className="admin-input" value={edit.time || ""} onChange={(e) => setEdit({ ...edit, time: e.target.value })} />
      <select className="admin-input" value={edit.mode || "online"} onChange={(e) => setEdit({ ...edit, mode: e.target.value })}><option value="online">Online</option><option value="clinic">In-person (clinic)</option></select>
      <div className="flex gap-2"><button className="admin-btn" onClick={() => update(edit, { date: edit.date, time: edit.time, mode: edit.mode, stage: "fixed" })}>Save schedule</button><button className="admin-btn-outline" onClick={() => setEdit(null)}>Cancel</button></div>
    </div></div>}
  </>;
}
