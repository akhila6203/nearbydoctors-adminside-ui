import { useEffect, useState } from "react";
import { logout } from "../../utils";
import { NavLink, useLocation } from "react-router-dom";
import {
  Activity, BookOpenText, CalendarDays, ChartNoAxesCombined, ClipboardList,
  FileCheck2, FileText, HelpCircle, LayoutDashboard, MessageSquareText,
  Settings, ShieldCheck, Stethoscope, Users, UserRound, X, Building2, Image,
  Globe2, Bell, ChevronRight, LogOut
} from "lucide-react";

const groups = [
  { label: "Overview", icon: LayoutDashboard, items: [["Dashboard", "/", LayoutDashboard]] },
  { label: "Doctor management", icon: Stethoscope, items: [["Registrations", "/doctors/registrations", FileCheck2], ["Approved doctors", "/doctors/approved", Stethoscope], ["Doctor activities", "/doctors/activities", Activity]] },
  { label: "Patient management", icon: UserRound, items: [["Patients", "/patients", Users], ["Appointments", "/appointments", CalendarDays], ["Quote requests", "/quotes", ClipboardList], ["Second opinions", "/second-opinions", FileText]] },
  { label: "Website management", icon: Globe2, items: [["Specialists", "/specialities", Stethoscope], ["FAQs", "/faqs", HelpCircle], ["Partners & logos", "/partners", Building2], ["Testimonials", "/testimonials", MessageSquareText], ["Second opinion services", "/so-services", Stethoscope], ["Second opinion reviews", "/so-reviews", MessageSquareText], ["SEO management", "/seo", Globe2], ["Store settings", "/settings", Settings]] },
  { label: "Administration", icon: ShieldCheck, items: [["Reports", "/reports", ChartNoAxesCombined], ["Notifications", "/notifications", Bell]] },
];
const link = ({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isActive ? "bg-brand text-white" : "text-blue-100 hover:bg-white/10"}`;

export default function AdminSidebar({ open, onClose }) {
  const { pathname, state } = useLocation();
  const [group, setGroup] = useState(() => groups.find((g) => g.items.some((i) => i[1] === pathname))?.label || "Overview");
  useEffect(() => {
    const g = groups.find((x) => x.items.some((i) => i[1] === pathname) || (x.label === "Doctor management" && pathname.startsWith("/doctors/")));
    if (g) setGroup(g.label);
  }, [pathname]);
  const onDoctorPage = /^\/doctors\/[^/]+$/.test(pathname) && !/\/(approved|activities|registrations)$/.test(pathname);
  return (
    <>
      {open && <button aria-label="Close sidebar" onClick={onClose} className="fixed inset-0 z-40 bg-navy/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col bg-navy text-white transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <img src={import.meta.env.BASE_URL + "logo.png"} alt="NearBy Doctors" className="h-14 min-w-0 flex-1 rounded-xl bg-white object-contain p-1" />
          <button onClick={onClose} className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"><X size={19}/></button>
        </div>
        <nav className="admin-scroll flex-1 overflow-y-auto px-3 py-5">
          {groups.map((g) => <div key={g.label} className="mt-2">
            <button onClick={() => setGroup(group === g.label ? "" : g.label)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-base font-bold text-white hover:bg-white/10"><g.icon size={18} /><span className="flex-1 text-left">{g.label}</span><ChevronRight size={16} className={group === g.label ? "rotate-90" : ""} /></button>
            {group === g.label && <div className="space-y-1 pl-2">{g.items.map(([label, path, Icon]) => <NavLink key={path} to={path} end onClick={onClose} className={(st) => link({ isActive: st.isActive || (path === (state?.from || "/doctors/registrations") && onDoctorPage) })}><Icon size={16} />{label}</NavLink>)}</div>}
          </div>)}
        </nav>
        <div className="shrink-0 border-t border-white/10 p-4">
          <button onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-medical"><LogOut size={16} />Logout</button>
        </div>
      </aside>
    </>
  );
}










// import { useEffect, useState } from "react";
// import { logout } from "../../utils";
// import { NavLink, useLocation } from "react-router-dom";
// import {
//   Activity, BookOpenText, CalendarDays, ChartNoAxesCombined, ClipboardList,
//   FileCheck2, FileText, HelpCircle, LayoutDashboard, MessageSquareText,
//   Settings, ShieldCheck, Stethoscope, Users, UserRound, X, Building2, Image,
//   Globe2, Bell, ChevronRight, LogOut
// } from "lucide-react";

// const groups = [
//   { label: "Overview", icon: LayoutDashboard, items: [["Dashboard", "/", LayoutDashboard]] },
//   { label: "Doctor management", icon: Stethoscope, items: [["Registrations", "/doctors/registrations", FileCheck2], ["Approved doctors", "/doctors/approved", Stethoscope], ["Doctor activities", "/doctors/activities", Activity]] },
//   { label: "Patient management", icon: UserRound, items: [["Patients", "/patients", Users], ["Appointments", "/appointments", CalendarDays], ["Quote requests", "/quotes", ClipboardList], ["Second opinions", "/second-opinions", FileText]] },
//   { label: "Website management", icon: Globe2, items: [["Specialists", "/specialities", Stethoscope], ["FAQs", "/faqs", HelpCircle], ["Partners & logos", "/partners", Building2], ["Testimonials", "/testimonials", MessageSquareText], ["SEO management", "/seo", Globe2], ["Store settings", "/settings", Settings]] },
//   { label: "Administration", icon: ShieldCheck, items: [["Reports", "/reports", ChartNoAxesCombined], ["Notifications", "/notifications", Bell]] },
// ];
// const link = ({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isActive ? "bg-brand text-white" : "text-blue-100 hover:bg-white/10"}`;

// export default function AdminSidebar({ open, onClose }) {
//   const { pathname, state } = useLocation();
//   const [group, setGroup] = useState(() => groups.find((g) => g.items.some((i) => i[1] === pathname))?.label || "Overview");
//   useEffect(() => {
//     const g = groups.find((x) => x.items.some((i) => i[1] === pathname) || (x.label === "Doctor management" && pathname.startsWith("/doctors/")));
//     if (g) setGroup(g.label);
//   }, [pathname]);
//   const onDoctorPage = /^\/doctors\/[^/]+$/.test(pathname) && !/\/(approved|activities|registrations)$/.test(pathname);
//   return (
//     <>
//       {open && <button aria-label="Close sidebar" onClick={onClose} className="fixed inset-0 z-40 bg-navy/40 lg:hidden" />}
//       <aside className={`fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col bg-navy text-white transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
//         <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
//           <img src={import.meta.env.BASE_URL + "logo.png"} alt="NearBy Doctors" className="h-14 min-w-0 flex-1 rounded-xl bg-white object-contain p-1" />
//           <button onClick={onClose} className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"><X size={19}/></button>
//         </div>
//         <nav className="admin-scroll flex-1 overflow-y-auto px-3 py-5">
//           {groups.map((g) => <div key={g.label} className="mt-2">
//             <button onClick={() => setGroup(group === g.label ? "" : g.label)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-base font-bold text-white hover:bg-white/10"><g.icon size={18} /><span className="flex-1 text-left">{g.label}</span><ChevronRight size={16} className={group === g.label ? "rotate-90" : ""} /></button>
//             {group === g.label && <div className="space-y-1 pl-2">{g.items.map(([label, path, Icon]) => <NavLink key={path} to={path} end onClick={onClose} className={(st) => link({ isActive: st.isActive || (path === (state?.from || "/doctors/registrations") && onDoctorPage) })}><Icon size={16} />{label}</NavLink>)}</div>}
//           </div>)}
//         </nav>
//         <div className="shrink-0 border-t border-white/10 p-4">
//           <button onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-medical"><LogOut size={16} />Logout</button>
//         </div>
//       </aside>
//     </>
//   );
// }

