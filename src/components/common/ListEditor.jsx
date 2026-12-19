import { Plus, Trash2 } from "lucide-react";

/** Editable list. fields undefined => list of strings, else list of objects: fields = [[key, label, "area"?]] */
export default function ListEditor({ title, hint, items = [], onChange, fields, addLabel = "Add" }) {
  const set = (i, v) => onChange(items.map((x, n) => (n === i ? v : x)));
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><div><b className="text-navy">{title}</b>{hint && <p className="text-sm text-slate-500">{hint}</p>}</div><button type="button" className="admin-btn-outline flex items-center gap-1 !px-3 !py-1.5" onClick={() => onChange([...items, fields ? {} : ""])}><Plus size={16} />{addLabel}</button></div>
    {items.map((it, i) => <div key={i} className="flex gap-2 rounded-xl border border-slate-200 p-3">
      <div className="grid min-w-0 flex-1 gap-2">{fields ? fields.map(([k, l, area]) => area
        ? <textarea key={k} rows="2" placeholder={l} aria-label={l} className="admin-input" value={it[k] || ""} onChange={(e) => set(i, { ...it, [k]: e.target.value })} />
        : <input key={k} placeholder={l} aria-label={l} className="admin-input" value={it[k] || ""} onChange={(e) => set(i, { ...it, [k]: e.target.value })} />)
        : <input aria-label={title} className="admin-input" value={it} onChange={(e) => set(i, e.target.value)} />}</div>
      <button type="button" title="Remove" className="icon-btn text-[#E64B36]" onClick={() => onChange(items.filter((_, n) => n !== i))}><Trash2 size={17} /></button>
    </div>)}
    {!items.length && <p className="text-sm text-slate-400">Nothing added yet.</p>}
  </div>;
}
