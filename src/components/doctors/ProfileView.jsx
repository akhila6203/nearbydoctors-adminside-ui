import { TABS } from "../../utils/profileConfig";

const show = (d, f) => {
  const v = d[f.key] ?? d.extra?.[f.key];
  if (Array.isArray(v)) return v.map((r) => (typeof r === "object" ? (f.cols || [["text"]]).map(([k]) => r[k]).filter(Boolean).join(" - ") : r)).filter(Boolean);
  return v || v === 0 ? [String(v)] : [];
};
export default function ProfileView({ doctor, tab }) {
  const t = TABS.find((x) => x.id === tab);
  return <div className="grid gap-3 sm:grid-cols-2">
    {t.fields.map((f) => { const lines = show(doctor, f); return (
      <div key={f.key} className={`rounded-xl border border-slate-200 p-3 ${f.type === "textarea" || f.type === "list" ? "sm:col-span-2" : ""}`}>
        <p className="text-sm text-slate-500">{f.label}</p>
        {lines.length ? <ul className="mt-1 space-y-1 font-semibold text-navy">{lines.map((l, i) => <li key={i} className="break-words">{l}</li>)}</ul> : <p className="mt-1 text-slate-400">Not added</p>}
      </div>); })}
  </div>;
}
