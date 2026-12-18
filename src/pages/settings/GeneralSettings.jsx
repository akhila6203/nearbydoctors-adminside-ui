import { useState } from "react";
import { Trash2 } from "lucide-react";
import Field from "../../components/common/Field";
import { get, put } from "../../utils/storage";

export default function GeneralSettings() {
  const [data, setData] = useState(() => ({ socialLinks: ["Facebook", "Instagram", "LinkedIn", "YouTube"].map((name) => ({ name, url: "" })), ...get("nd_store_settings", {}) }));
  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const link = (i, k, v) => set("socialLinks", data.socialLinks.map((l, n) => n === i ? { ...l, [k]: v } : l));
  return <form onSubmit={(e) => { e.preventDefault(); if (put("nd_store_settings", data)) alert("Saved"); }} className="space-y-4">
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="admin-card p-5"><h3 className="mb-3 font-bold text-navy">Website logo</h3><div className="grid gap-4 sm:grid-cols-2">{["headerLogo", "footerLogo"].map((k) => <div key={k} className="min-w-0 rounded-xl border border-dashed border-slate-300 p-3"><Field k={k} value={data[k]} onChange={(v) => set(k, v)} /></div>)}</div></section>
      <section className="admin-card space-y-3 p-5"><h3 className="font-bold text-navy">General information</h3>{["mobileNumber", "whatsappNumber", "email"].map((k) => <Field key={k} k={k} value={data[k]} onChange={(v) => set(k, v)} />)}</section>
    </div>
    <section className="admin-card space-y-3 p-5"><h3 className="font-bold text-navy">Social media links</h3>
      {data.socialLinks.map((l, i) => <div key={i} className="flex flex-col gap-2 sm:flex-row">
        <input aria-label="Name" placeholder="Name" className="admin-input sm:!w-56" value={l.name} onChange={(e) => link(i, "name", e.target.value)} />
        <input aria-label="URL" type="url" placeholder="https://" className="admin-input" value={l.url} onChange={(e) => link(i, "url", e.target.value)} />
        <button type="button" title="Remove" className="icon-btn text-[#E64B36]" onClick={() => set("socialLinks", data.socialLinks.filter((_, n) => n !== i))}><Trash2 size={17} /></button>
      </div>)}
      <button type="button" className="admin-btn-outline" onClick={() => set("socialLinks", [...data.socialLinks, { name: "", url: "" }])}>+ Add link</button>
    </section>
    <button className="admin-btn">Save changes</button>
  </form>;
}
