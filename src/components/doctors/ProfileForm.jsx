import { useState } from "react";
import { Trash2 } from "lucide-react";
import { TABS } from "../../utils/profileConfig";
import { get } from "../../utils/storage";
import { section } from "../../utils/people";

const cls = "admin-input";
export default function ProfileForm({ doctor, tab, onSave, onClose }) {
  const [d, setD] = useState(doctor);
  const t = TABS.find((x) => x.id === tab);
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  const specs = [...new Set([...get("nd_specialists").map((s) => s.name), d.speciality].filter(Boolean))];
  const photo = (f) => { if (!f || f.size > 300000) return f && alert("Photo must be under 300 KB"); const r = new FileReader(); r.onload = () => set("photo", r.result); r.readAsDataURL(f); };

  const input = (f) => {
    const v = d[f.key] ?? "";
    if (f.type === "textarea") return <textarea rows="4" className={cls} value={v} onChange={(e) => set(f.key, e.target.value)} />;
    if (f.type === "gender") return <select className={cls} value={v} onChange={(e) => set(f.key, e.target.value)}><option value="">Select</option>{["Female", "Male", "Other"].map((g) => <option key={g}>{g}</option>)}</select>;
    if (f.type === "speciality") return <select className={cls} value={v} onChange={(e) => set(f.key, e.target.value)}><option value="">Select</option>{specs.map((s) => <option key={s}>{s}</option>)}</select>;
    if (f.type === "modes") return <div className="flex gap-3">{["online", "clinic"].map((m) => <label key={m} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 capitalize"><input type="checkbox" checked={(d.modes || []).includes(m)} onChange={(e) => set("modes", e.target.checked ? [...(d.modes || []), m] : (d.modes || []).filter((x) => x !== m))} />{m}</label>)}</div>;
    if (f.type === "list") {
      const rows = d[f.key] || section(d, f.key);
      const upd = (i, k, val) => set(f.key, rows.map((r, n) => n === i ? { ...r, [k]: val } : r));
      return <div className="space-y-2">{rows.map((r, i) => <div key={i} className="flex gap-2">{f.cols.map(([k, label]) => <input key={k} aria-label={label} placeholder={label} className={cls} value={r[k] || ""} onChange={(e) => upd(i, k, e.target.value)} />)}<button type="button" title="Remove" className="icon-btn text-[#E64B36]" onClick={() => set(f.key, rows.filter((_, n) => n !== i))}><Trash2 size={17} /></button></div>)}
        <button type="button" className="admin-btn-outline" onClick={() => set(f.key, [...rows, {}])}>+ Add {f.label.toLowerCase()}</button></div>;
    }
    return <input type={f.type || "text"} className={cls} value={v} onChange={(e) => set(f.key, e.target.value)} />;
  };
  return <form onSubmit={(e) => { e.preventDefault(); onSave(d); }} className="space-y-4">
    {tab === "basic" && <div className="flex items-center gap-4">{d.photo ? <img src={d.photo} alt="" className="h-16 w-16 rounded-full object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-light text-sm text-slate-500">No photo</span>}<input type="file" accept="image/*" onChange={(e) => photo(e.target.files[0])} /></div>}
    <div className="grid gap-4 sm:grid-cols-2">{t.fields.map((f) => <label key={f.key} className={`block font-semibold text-navy ${["textarea", "list", "modes"].includes(f.type) ? "sm:col-span-2" : ""}`}>{f.label}<div className="mt-1 font-normal">{input(f)}</div></label>)}</div>
    <div className="flex flex-wrap gap-2"><button className="admin-btn">Save changes</button><button type="button" className="admin-btn-outline" onClick={onClose}>Close editing</button></div>
  </form>;
}
