import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Tabs from "./Tabs";

/** Full-width case view with tabs (no popup, no long scrolling). tabs = [{ name, node }] */
export default function CaseShell({ title, subtitle, badge, tabs, onBack, backLabel = "Back to list", start }) {
  const [active, setActive] = useState(start || tabs[0].name);
  const current = tabs.find((t) => t.name === active) || tabs[0];
  return <div>
    <button className="mb-3 flex items-center gap-2 font-semibold text-medical" onClick={onBack}><ArrowLeft size={18} />{backLabel}</button>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="min-w-0"><h3 className="truncate text-xl font-extrabold text-navy">{title}</h3><p className="truncate text-sm text-slate-500">{subtitle}</p></div>{badge}
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <Tabs tabs={tabs.map((t) => t.name)} active={current.name} onChange={setActive} />
      <div className="min-h-[18rem]">{current.node}</div>
    </div>
  </div>;
}






// import { useState } from "react";
// import { ArrowLeft } from "lucide-react";
// import Tabs from "./Tabs";

// /** Full-width case view with tabs (no popup, no long scrolling). tabs = [{ name, node }] */
// export default function CaseShell({ title, subtitle, badge, tabs, onBack, backLabel = "Back to list", start }) {
//   const [active, setActive] = useState(start || tabs[0].name);
//   const current = tabs.find((t) => t.name === active) || tabs[0];
//   return <div>
//     <button className="mb-3 flex items-center gap-2 font-semibold text-medical" onClick={onBack}><ArrowLeft size={18} />{backLabel}</button>
//     <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
//       <div className="min-w-0"><h3 className="truncate text-xl font-extrabold text-navy">{title}</h3><p className="truncate text-sm text-slate-500">{subtitle}</p></div>{badge}
//     </div>
//     <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
//       <Tabs tabs={tabs.map((t) => t.name)} active={current.name} onChange={setActive} />
//       <div className="min-h-[18rem]">{current.node}</div>
//     </div>
//   </div>;
// }
