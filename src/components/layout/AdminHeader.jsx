import { logout } from "../../utils";
import { Bell, ChevronDown, LogOut, Menu, Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { unreadCount } from "../../utils/notifications";
import useLive from "../../utils/useLive";

const titles = {
  "/": ["Dashboard", "Overview of your healthcare platform"],
  "/doctors/registrations": ["Doctor registrations", "Review and manage doctor applications"],
  "/doctors/approved": ["Approved doctors", "Manage verified doctors on the platform"],
  "/doctors/activities": ["Doctor activities", "Monitor activity across doctor accounts"],
  "/doctors/blogs": ["Doctor blogs", "Review blogs submitted by doctors"],
  "/so-services": ["Second opinion services", "Services shown on the website second opinion pages"],
  "/so-reviews": ["Second opinion reviews", "Patient reviews shown on service pages"],
  "/patients": ["Patients", "View and manage patient accounts"],
  "/appointments": ["Appointments", "Track appointment requests and status"],
  "/quotes": ["Quote requests", "Monitor treatment quote requests"],
  "/second-opinions": ["Second opinions", "Manage submitted second opinion cases"],
  "/specialities": ["Specialities", "Manage medical specialities available on the website"],
  "/faqs": ["FAQs", "Manage frequently asked questions"],
  "/partners": ["Partners & logos", "Manage partner and client logos"],
  "/testimonials": ["Testimonials", "Review and publish patient feedback"],
  "/seo": ["SEO management", "Page-wise SEO"],
  "/reports": ["Reports", "Platform activity and service summaries"],
  "/notifications": ["Notifications", "Admin alerts and updates"],
  "/settings": ["Settings", "Manage admin workspace preferences"],
};
export default function AdminHeader({ onMenuClick }) {
  const nav = useNavigate();
  useLive(5000);
  const unread = unreadCount();
  const { pathname } = useLocation();
  const [title, subtitle] = titles[pathname] || ["Admin workspace", "NearBy Doctors management"];
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onMenuClick} className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"><Menu size={20}/></button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-extrabold tracking-tight text-navy sm:text-xl">{title}</h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <button className="hidden h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 md:grid" aria-label="Search"><Search size={18}/></button>
        <button onClick={() => nav("/notifications")} className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50" aria-label="Notifications">
          <Bell size={18}/>{unread > 0 && <span className="absolute -right-1.5 -top-1.5 grid min-w-[20px] place-items-center rounded-full border-2 border-white bg-rose-500 px-1 text-[11px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>}
        </button>
        <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block"/>
<details className="relative">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl p-1.5 pr-1 sm:pr-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-light text-sm font-bold text-brand-dark">AD</span>
          <span className="hidden text-left sm:block"><span className="block text-xs font-bold text-navy">Admin User</span><span className="block text-xs text-slate-500">Super Admin</span></span>
          <ChevronDown size={15} className="hidden text-slate-400 sm:block"/>
        </summary>
<button onClick={logout} className="absolute right-0 mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-navy shadow-soft"><LogOut size={15}/>Logout</button>
</details>
      </div>
    </header>
  );
}








// import { logout } from "../../utils";
// import { Bell, ChevronDown, LogOut, Menu, Search } from "lucide-react";
// import { useLocation } from "react-router-dom";

// const titles = {
//   "/": ["Dashboard", "Overview of your healthcare platform"],
//   "/doctors/registrations": ["Doctor registrations", "Review and manage doctor applications"],
//   "/doctors/approved": ["Approved doctors", "Manage verified doctors on the platform"],
//   "/doctors/activities": ["Doctor activities", "Monitor activity across doctor accounts"],
//   "/doctors/blogs": ["Doctor blogs", "Review blogs submitted by doctors"],
//   "/patients": ["Patients", "View and manage patient accounts"],
//   "/appointments": ["Appointments", "Track appointment requests and status"],
//   "/quotes": ["Quote requests", "Monitor treatment quote requests"],
//   "/second-opinions": ["Second opinions", "Manage submitted second opinion cases"],
//   "/specialities": ["Specialities", "Manage medical specialities available on the website"],
//   "/faqs": ["FAQs", "Manage frequently asked questions"],
//   "/partners": ["Partners & logos", "Manage partner and client logos"],
//   "/testimonials": ["Testimonials", "Review and publish patient feedback"],
//   "/seo": ["SEO management", "Page-wise SEO"],
//   "/reports": ["Reports", "Platform activity and service summaries"],
//   "/notifications": ["Notifications", "Admin alerts and updates"],
//   "/settings": ["Settings", "Manage admin workspace preferences"],
// };
// export default function AdminHeader({ onMenuClick }) {
//   const { pathname } = useLocation();
//   const [title, subtitle] = titles[pathname] || ["Admin workspace", "NearBy Doctors management"];
//   return (
//     <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
//       <div className="flex min-w-0 items-center gap-3">
//         <button onClick={onMenuClick} className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"><Menu size={20}/></button>
//         <div className="min-w-0">
//           <h1 className="truncate text-lg font-extrabold tracking-tight text-navy sm:text-xl">{title}</h1>
//           <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>
//         </div>
//       </div>
//       <div className="flex items-center gap-2 sm:gap-3">
//         <button className="hidden h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 md:grid" aria-label="Search"><Search size={18}/></button>
//         <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50" aria-label="Notifications">
//           <Bell size={18}/><span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500"/>
//         </button>
//         <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block"/>
// <details className="relative">
//         <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl p-1.5 pr-1 sm:pr-2">
//           <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-light text-sm font-bold text-brand-dark">AD</span>
//           <span className="hidden text-left sm:block"><span className="block text-xs font-bold text-navy">Admin User</span><span className="block text-xs text-slate-500">Super Admin</span></span>
//           <ChevronDown size={15} className="hidden text-slate-400 sm:block"/>
//         </summary>
// <button onClick={logout} className="absolute right-0 mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-navy shadow-soft"><LogOut size={15}/>Logout</button>
// </details>
//       </div>
//     </header>
//   );
// }
