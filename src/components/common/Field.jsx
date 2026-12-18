import { get, label } from "../../utils/storage";
export default function Field({ k, value = "", onChange }) {
  const cls = "admin-input";
  const file = (f) => { if (!f) return; if (f.size > 500000) return alert("Image must be under 500 KB"); const r = new FileReader(); r.onload = () => onChange(r.result); r.readAsDataURL(f); };
  return <label className="block text-xs font-semibold text-navy">{label(k)}
    {k === "status" || k === "rating" ? <select className={cls} value={value || (k === "rating" ? "5" : "Active")} onChange={(e) => onChange(e.target.value)}>{(k === "rating" ? ["5", "4", "3", "2", "1"] : ["Active", "Inactive"]).map((o) => <option key={o} value={o}>{k === "rating" ? "★".repeat(+o) + " - " + o : o}</option>)}</select>
    : k === "doctors" ? <details className="admin-input"><summary>{value ? value.split(", ").length + " selected: " + value : "Select doctors"}</summary>{get("nd_users").filter((u) => u.role === "doctor").map((u) => { const list = value ? value.split(", ") : []; return <span key={u.id} className="flex gap-2 py-1"><input type="checkbox" aria-label={u.name} checked={list.includes(u.name)} onChange={() => onChange((list.includes(u.name) ? list.filter((n) => n !== u.name) : [...list, u.name]).join(", "))} />{u.name}</span>; })}</details>
    : /image|logo/i.test(k) ? <><input type="file" accept="image/*" className={cls} required={!value && k === "image"} onChange={(e) => file(e.target.files[0])} />{value && <img src={value} alt="" className="mt-2 h-16 object-contain" />}</>
      : /answer|message|description|information|address|keywords|privacy|terms/i.test(k) ? <textarea rows="3" className={cls} value={value} onChange={(e) => onChange(e.target.value)} />
      : <input className={cls} type={/url/i.test(k) ? "url" : k === "email" ? "email" : "text"} required={/^(name|question)$/.test(k)} value={value} onChange={(e) => onChange(e.target.value)} />}
  </label>;
}

