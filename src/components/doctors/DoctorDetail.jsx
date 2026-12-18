import { useState } from "react";
import { Check, X } from "lucide-react";
import Drawer from "../common/Drawer";
import Tabs, { Info } from "../common/Tabs";
import MiniTable from "../common/MiniTable";
import StatusBadge from "../common/StatusBadge";
import { approvalOf, recordsOf, section, when } from "../../utils/people";

const TABS = ["Profile", "Activity", "Appointments", "Quotes", "Second opinions", "Blogs", "Videos", "Testimonials"];
const person = (r) => r.name || r.patientName || r.patient?.name || "-";

export default function DoctorDetail({ doctor: d, onClose, onDecide }) {
  const [tab, setTab] = useState(TABS[0]);
  const rec = recordsOf(d);
  const status = approvalOf(d);
  return <Drawer title={d.name} onClose={onClose}>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-light p-4">
      <div><p className="text-lg font-bold text-navy">{d.name}</p><p className="text-sm text-slate-600">{d.speciality} · {d.city} · {d.email}</p></div>
      <div className="flex flex-wrap items-center gap-2"><StatusBadge status={status} />
        {status !== "approved" && <button className="admin-btn flex items-center gap-1" onClick={() => onDecide(d, "approved")}><Check size={16} />Approve</button>}
        {status !== "rejected" && <button className="admin-btn-outline flex items-center gap-1 !text-[#E64B36]" onClick={() => onDecide(d, "rejected")}><X size={16} />Reject</button>}
      </div>
    </div>
    <Tabs tabs={TABS} active={tab} onChange={setTab} />
    {tab === "Profile" && <Info items={[["Registration no.", d.registrationNo], ["Mobile", d.phone], ["Gender", d.gender], ["Experience", d.experience && d.experience + " years"], ["Qualification", d.qualification], ["Clinic", d.clinic], ["Area", d.area], ["City", d.city], ["Fee", d.fee && "₹" + d.fee], ["Timings", d.timings], ["Languages", section(d, "languages").map((l) => l.text || l).join(", ")], ["About", d.about], ["Registered", when(d.createdAt)]]} />}
    {tab === "Activity" && <MiniTable rows={rec.log} cols={[["type", "Activity"], ["text", "Details"], ["at", "Date", (r) => when(r.at)], ["status", "Status"]]} />}
    {tab === "Appointments" && <MiniTable rows={rec.appointments} cols={[["name", "Patient", person], ["date", "Date"], ["reason", "Reason"], ["status", "Status"]]} />}
    {tab === "Quotes" && <MiniTable rows={rec.quotes} cols={[["ref", "Ref"], ["patient", "Patient", person], ["createdAt", "Date", (r) => when(r.createdAt)], ["status", "Status"]]} />}
    {tab === "Second opinions" && <MiniTable rows={rec.opinions} cols={[["ref", "Ref"], ["name", "Patient", person], ["createdAt", "Date", (r) => when(r.createdAt)], ["status", "Status"]]} />}
    {tab === "Blogs" && <MiniTable rows={rec.blogs} cols={[["title", "Title"], ["createdAt", "Date", (r) => when(r.createdAt)], ["status", "Status"]]} />}
    {tab === "Videos" && <MiniTable rows={section(d, "videos")} cols={[["title", "Video"], ["url", "Link", (r) => <a className="text-medical underline" href={r.url} target="_blank" rel="noreferrer">Open</a>]]} />}
    {tab === "Testimonials" && <MiniTable rows={section(d, "testimonials")} cols={[["name", "Patient"], ["text", "Feedback", (r) => r.text || r.message]]} />}
  </Drawer>;
}
