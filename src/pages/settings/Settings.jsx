import { useState } from "react";
import GeneralSettings from "./GeneralSettings";
import LegalEditor from "./LegalEditor";
import { LEGAL_TABS } from "./legalDefaults";

export default function Settings() {
  const [tab, setTab] = useState("General settings");
  const names = ["General settings", ...LEGAL_TABS.map((t) => t.name)];
  return <>
    <div className="admin-card mb-4 flex gap-2 overflow-x-auto p-2">{names.map((t) => <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-xl px-4 py-2 font-semibold ${t === tab ? "bg-brand text-white" : "text-slate-600 hover:bg-brand-light"}`}>{t}</button>)}</div>
    {tab === "General settings" ? <GeneralSettings /> : <LegalEditor key={tab} page={LEGAL_TABS.find((t) => t.name === tab)} />}
  </>;
}
