import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import Tabs from "../../components/common/Tabs";
import StatusBadge from "../../components/common/StatusBadge";
import ProfileView from "../../components/doctors/ProfileView";
import ProfileForm from "../../components/doctors/ProfileForm";
import DoctorCalendar from "../../components/doctors/DoctorCalendar";
import SecondOpinionBoard from "../../components/doctors/SecondOpinionBoard";
import QuoteBoard from "../../components/doctors/QuoteBoard";
import AppointmentBoard from "../../components/doctors/AppointmentBoard";
import RequestsTab from "../../components/doctors/RequestsTab";
import BlogManager from "../../components/doctors/BlogManager";
import MediaManager from "../../components/doctors/MediaManager";
import { TABS } from "../../utils/profileConfig";
import { get, put } from "../../utils/storage";
import { approvalOf, markSeen, recordsOf, section, unseen, when } from "../../utils/people";

const MAIN = ["Profile", "Calendar", "Appointments", "Quotes", "Second opinions"];
const SUBS = [...TABS.filter((t) => t.id !== "more"), { id: "blogs", label: "Blogs" }, ...TABS.filter((t) => t.id === "more")];
const MEDIA = { videos: "videos", testimonials: "testimonials" };

export default function DoctorPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const loc = useLocation();
  const from = loc.state?.from || "/doctors/registrations";
  const [, setTick] = useState(0);
  const [mainState, setMain] = useState(params.get("tab") || "Profile");
  const [sub, setSub] = useState("basic");
  const [editing, setEditing] = useState(params.get("edit") === "1");
  const d = get("nd_users").find((u) => String(u.id) === id);
  const kindOf = { Appointments: "appointments", Quotes: "quotes", "Second opinions": "opinions" }[mainState];
  useEffect(() => { if (d && kindOf) { markSeen(d.id, kindOf, recordsOf(d)[kindOf].map((r) => r.ref)); setTick((n) => n + 1); } }, [mainState, id]);
  if (!d) return <p className="admin-card p-10 text-center">Doctor not found.</p>;
  const rec = recordsOf(d), status = approvalOf(d);
  // Doctors who are not approved are not on the public site, so they cannot have requests. Keep history if they ever had any.
  const live = status === "approved" || rec.appointments.length + rec.quotes.length + rec.opinions.length > 0;
  const tabs = live ? MAIN : ["Profile"];
  const main = tabs.includes(mainState) ? mainState : "Profile";
  const patch = (next) => { put("nd_users", get("nd_users").map((u) => String(u.id) === id ? { ...u, ...next } : u)); setTick((n) => n + 1); };
  const refresh = () => setTick((n) => n + 1);
  const saveBlogs = (next) => { put("nd_blogs", [...get("nd_blogs").filter((b) => !rec.blogs.some((x) => x.id === b.id)), ...next]); refresh(); };

  return <>
    <button className="mb-3 flex items-center gap-2 font-semibold text-medical" onClick={() => nav(from)}><ArrowLeft size={18} />Back to doctors</button>
    <div className="admin-card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="flex items-center gap-3">{d.photo ? <img src={d.photo} alt="" className="h-14 w-14 rounded-full object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-light text-lg font-bold text-brand">{d.name[0]}</span>}
        <div><p className="text-xl font-extrabold text-navy">{d.name}</p><p className="text-slate-500">{d.speciality} · {d.city} · {d.email}</p></div></div>
      <div className="flex flex-wrap items-center gap-2"><StatusBadge status={status} />
        <select aria-label="Approval" className="admin-input !w-40" value={status} onChange={(e) => patch({ approval: e.target.value })}><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
        {main === "Profile" && !editing && <button className="admin-btn flex items-center gap-2" onClick={() => setEditing(true)}><Pencil size={16} />Edit profile</button>}</div>
    </div>
    <div className="admin-card p-4 sm:p-6">
      {!live && <p className="mb-4 rounded-xl bg-amber-50 p-3 text-amber-800">This doctor is not approved yet, so they are not shown on the public website and cannot receive appointments, quote requests or second opinions. Approve the doctor to enable these tabs.</p>}
      <Tabs tabs={tabs} active={main} onChange={setMain} counts={unseen(d, rec)} />
      {main === "Profile" && <>
        <div className="mb-4 flex flex-wrap gap-2">{SUBS.map((t) => <button key={t.id} onClick={() => setSub(t.id)} className={`rounded-full px-4 py-2 font-semibold ${sub === t.id ? "bg-brand text-white" : "bg-brand-light text-navy"}`}>{t.label}</button>)}</div>
        {sub === "blogs" ? <BlogManager doctor={d} items={rec.blogs} onSave={saveBlogs} /> : MEDIA[sub] ? <MediaManager key={sub} kind={sub} doctor={d} items={section(d, sub)} onSave={(next) => patch({ [sub]: next })} /> : editing ? <><ProfileForm key={sub} doctor={d} tab={sub} onSave={(next) => { patch(next); alert("Profile saved"); }} onClose={() => setEditing(false)} /></> : <ProfileView doctor={d} tab={sub} />}
      </>}
      {main === "Calendar" && <DoctorCalendar doctor={d} appointments={rec.appointments} quotes={rec.quotes} opinions={rec.opinions} />}
      {main === "Appointments" && <AppointmentBoard doctor={d} rows={rec.appointments} onChange={refresh} />}
      {main === "Quotes" && <QuoteBoard doctor={d} requests={rec.quotes} onChange={refresh} />}
      {main === "Second opinions" && <SecondOpinionBoard doctor={d} requests={rec.opinions} onChange={refresh} />}
    </div>
  </>;
}










// import { useEffect, useState } from "react";
// import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
// import { ArrowLeft, Pencil } from "lucide-react";
// import Tabs from "../../components/common/Tabs";
// import StatusBadge from "../../components/common/StatusBadge";
// import ProfileView from "../../components/doctors/ProfileView";
// import ProfileForm from "../../components/doctors/ProfileForm";
// import DoctorCalendar from "../../components/doctors/DoctorCalendar";
// import SecondOpinionBoard from "../../components/doctors/SecondOpinionBoard";
// import QuoteBoard from "../../components/doctors/QuoteBoard";
// import AppointmentBoard from "../../components/doctors/AppointmentBoard";
// import RequestsTab from "../../components/doctors/RequestsTab";
// import BlogManager from "../../components/doctors/BlogManager";
// import MediaManager from "../../components/doctors/MediaManager";
// import { TABS } from "../../utils/profileConfig";
// import { get, put } from "../../utils/storage";
// import { approvalOf, markSeen, recordsOf, section, unseen, when } from "../../utils/people";

// const MAIN = ["Profile", "Calendar", "Appointments", "Quotes", "Second opinions"];
// const SUBS = [...TABS.filter((t) => t.id !== "more"), { id: "blogs", label: "Blogs" }, ...TABS.filter((t) => t.id === "more")];
// const MEDIA = { videos: "videos", testimonials: "testimonials" };

// export default function DoctorPage() {
//   const { id } = useParams();
//   const nav = useNavigate();
//   const [params] = useSearchParams();
//   const loc = useLocation();
//   const from = loc.state?.from || "/doctors/registrations";
//   const [, setTick] = useState(0);
//   const [main, setMain] = useState(params.get("tab") || "Profile");
//   const [sub, setSub] = useState("basic");
//   const [editing, setEditing] = useState(params.get("edit") === "1");
//   const d = get("nd_users").find((u) => String(u.id) === id);
//   const kindOf = { Appointments: "appointments", Quotes: "quotes", "Second opinions": "opinions" }[main];
//   useEffect(() => { if (d && kindOf) { markSeen(d.id, kindOf, recordsOf(d)[kindOf].map((r) => r.ref)); setTick((n) => n + 1); } }, [main, id]);
//   if (!d) return <p className="admin-card p-10 text-center">Doctor not found.</p>;
//   const rec = recordsOf(d), status = approvalOf(d);
//   const patch = (next) => { put("nd_users", get("nd_users").map((u) => String(u.id) === id ? { ...u, ...next } : u)); setTick((n) => n + 1); };
//   const refresh = () => setTick((n) => n + 1);
//   const saveBlogs = (next) => { put("nd_blogs", [...get("nd_blogs").filter((b) => !rec.blogs.some((x) => x.id === b.id)), ...next]); refresh(); };

//   return <>
//     <button className="mb-3 flex items-center gap-2 font-semibold text-medical" onClick={() => nav(from)}><ArrowLeft size={18} />Back to doctors</button>
//     <div className="admin-card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
//       <div className="flex items-center gap-3">{d.photo ? <img src={d.photo} alt="" className="h-14 w-14 rounded-full object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-light text-lg font-bold text-brand">{d.name[0]}</span>}
//         <div><p className="text-xl font-extrabold text-navy">{d.name}</p><p className="text-slate-500">{d.speciality} · {d.city} · {d.email}</p></div></div>
//       <div className="flex flex-wrap items-center gap-2"><StatusBadge status={status} />
//         <select aria-label="Approval" className="admin-input !w-40" value={status} onChange={(e) => patch({ approval: e.target.value })}><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
//         {main === "Profile" && !editing && <button className="admin-btn flex items-center gap-2" onClick={() => setEditing(true)}><Pencil size={16} />Edit profile</button>}</div>
//     </div>
//     <div className="admin-card p-4 sm:p-6">
//       <Tabs tabs={MAIN} active={main} onChange={setMain} counts={unseen(d, rec)} />
//       {main === "Profile" && <>
//         <div className="mb-4 flex flex-wrap gap-2">{SUBS.map((t) => <button key={t.id} onClick={() => setSub(t.id)} className={`rounded-full px-4 py-2 font-semibold ${sub === t.id ? "bg-brand text-white" : "bg-brand-light text-navy"}`}>{t.label}</button>)}</div>
//         {sub === "blogs" ? <BlogManager doctor={d} items={rec.blogs} onSave={saveBlogs} /> : MEDIA[sub] ? <MediaManager key={sub} kind={sub} doctor={d} items={section(d, sub)} onSave={(next) => patch({ [sub]: next })} /> : editing ? <><ProfileForm key={sub} doctor={d} tab={sub} onSave={(next) => { patch(next); alert("Profile saved"); }} onClose={() => setEditing(false)} /></> : <ProfileView doctor={d} tab={sub} />}
//       </>}
//       {main === "Calendar" && <DoctorCalendar doctor={d} appointments={rec.appointments} quotes={rec.quotes} opinions={rec.opinions} />}
//       {main === "Appointments" && <AppointmentBoard doctor={d} rows={rec.appointments} onChange={refresh} />}
//       {main === "Quotes" && <QuoteBoard doctor={d} requests={rec.quotes} onChange={refresh} />}
//       {main === "Second opinions" && <SecondOpinionBoard doctor={d} requests={rec.opinions} onChange={refresh} />}
//     </div>
//   </>;
// }


