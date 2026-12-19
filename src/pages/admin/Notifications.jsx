import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CalendarDays, CheckCheck, ClipboardList, FileSearch, PenSquare, Stethoscope } from "lucide-react";
import Tabs from "../../components/common/Tabs";
import { buildNotifications, markRead, readIds } from "../../utils/notifications";
import useLive from "../../utils/useLive";

const ICONS = { Doctor: Stethoscope, Appointment: CalendarDays, Quote: ClipboardList, "Second opinion": FileSearch, Blog: PenSquare };
const ago = (d) => { if (!d) return ""; const m = Math.round((Date.now() - new Date(d)) / 6e4); if (m < 1) return "just now"; if (m < 60) return `${m} min ago`; const h = Math.round(m / 60); if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`; const dd = Math.round(h / 24); return dd < 30 ? `${dd} day${dd > 1 ? "s" : ""} ago` : new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); };

export default function Notifications() {
  useLive(4000);
  const nav = useNavigate();
  const [tab, setTab] = useState("All");
  const [, force] = useState(0);
  const all = buildNotifications(), read = readIds();
  const unread = all.filter((n) => !read.includes(n.id));
  const list = tab === "Unread" ? unread : all;
  const open = (n) => { markRead([n.id]); nav(n.to, { state: { from: "/doctors/approved" } }); };

  return <div className="mx-auto max-w-3xl">
    <div className="mb-2 flex flex-wrap items-center justify-between gap-3"><Tabs tabs={["All", "Unread"]} active={tab} onChange={setTab} counts={{ Unread: unread.length }} />
      <button className="admin-btn-outline mb-4 flex items-center gap-2" disabled={!unread.length} onClick={() => { markRead(all.map((n) => n.id)); force((x) => x + 1); }}><CheckCheck size={16} />Mark all as read</button></div>
    <div className="space-y-2">{list.map((n) => { const Icon = ICONS[n.type] || Bell; const isNew = !read.includes(n.id); return (
      <button key={n.id} onClick={() => open(n)} className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:border-brand ${isNew ? "border-brand/30 bg-brand-light/50" : "border-slate-200 bg-white"}`}>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-brand ring-1 ring-slate-200"><Icon size={20} /></span>
        <span className="min-w-0 flex-1"><b className="block truncate text-navy">{n.title}</b><span className="block truncate text-sm text-slate-500">{n.text}</span></span>
        <span className="shrink-0 text-right text-xs text-slate-400">{ago(n.at)}{isNew && <span className="mt-1 block text-rose-500">● New</span>}</span>
      </button>); })}
      {!list.length && <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">{tab === "Unread" ? "No unread notifications." : "Nothing needs your attention right now."}</p>}</div>
  </div>;
}












// import PageTitle from "../../components/PageTitle";
// export default function Notifications(){return <><PageTitle title="Notifications" description="Admin alerts for new registrations, blog submissions and service activity."/><div className="admin-card divide-y divide-slate-100">{["3 new doctor registrations are waiting for review.","A new doctor blog was submitted for moderation.","11 quote requests are waiting for a response.","A second opinion case needs assignment."].map((x,i)=><div key={x} className="flex items-start gap-3 p-4 sm:p-5"><span className="mt-0.5 h-2.5 w-2.5 rounded-full bg-brand"/><div className="flex-1"><p className="text-sm font-semibold text-navy">{x}</p><p className="mt-1 text-xs text-slate-400">{i+1} hour(s) ago</p></div><button className="text-xs font-semibold text-brand-dark">Mark read</button></div>)}</div></>;}
