import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import DataTable from "../../components/common/DataTable";
import Toolbar from "../../components/common/Toolbar";
import StatusBadge from "../../components/common/StatusBadge";
import Tabs from "../../components/common/Tabs";
import ListEditor from "../../components/common/ListEditor";
import { get, put } from "../../utils/storage";

const KEY = "nd_so_services";
const GROUPS = { medical: "Medical specialist", surgical: "Surgical", tests: "Tests & diagnostics" };
const ICONS = ["heart", "brain", "bone", "eye", "baby", "scan", "microscope", "syringe", "scissors", "activity", "droplets", "pill", "ear", "smile", "stethoscope", "shield"];
const blank = () => ({ group: "medical", icon: "stethoscope", status: "Active", priceFrom: "", priceTo: "", covers: [], howItWorks: [], whatToUpload: [], faqs: [] });
const slugify = (t = "") => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
const fee = (s) => (s.priceFrom ? (s.priceTo > s.priceFrom ? `${money(s.priceFrom)} - ${money(s.priceTo)}` : "From " + money(s.priceFrom)) : "-");
const label = "block font-semibold text-navy";

export default function SecondOpinionServices() {
  const [, setTick] = useState(0);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState(null);
  const [tab, setTab] = useState("Basic");
  const rows = get(KEY);
  const shown = rows.filter((r) => (filter === "All" || r.status === filter) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = (e) => {
    e.preventDefault();
    const slug = form.slug || slugify(form.name);
    if (rows.some((r) => r.slug === slug && r.id !== form.id)) return alert("Another service already uses this slug");
    if (form.priceTo && Number(form.priceTo) < Number(form.priceFrom || 0)) return alert("Fee 'to' must be higher than fee 'from'");
    const rec = { ...form, slug, updatedAt: new Date().toISOString() };
    if (put(KEY, form.id ? rows.map((r) => r.id === form.id ? rec : r) : [{ ...rec, id: "so" + Date.now() }, ...rows])) { setForm(null); setTick((n) => n + 1); }
  };
  const remove = (r) => { if (confirm(`Delete "${r.name}"?`)) { put(KEY, rows.filter((x) => x.id !== r.id)); setTick((n) => n + 1); } };

  const formEl = form && <Drawer title={(form.id ? "Edit" : "Add") + " second opinion service"} onClose={() => setForm(null)}><form onSubmit={save}>
    <div>
      <Tabs tabs={["Basic", "Details page"]} active={tab} onChange={setTab} />
      {tab === "Basic" && <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Service name<input required className="admin-input mt-1 font-normal" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value, slug: form.id ? form.slug : slugify(e.target.value) })} /></label>
        <label className={label}>Slug (page link)<input className="admin-input mt-1 font-normal" value={form.slug || ""} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} /></label>
        <label className={label}>Service type<select className="admin-input mt-1 font-normal" value={form.group} onChange={set("group")}>{Object.entries(GROUPS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className={label}>Icon<select className="admin-input mt-1 font-normal" value={form.icon} onChange={set("icon")}>{ICONS.map((i) => <option key={i}>{i}</option>)}</select></label>
        <label className={label}>Fee from (₹)<input type="number" min="0" className="admin-input mt-1 font-normal" value={form.priceFrom} onChange={set("priceFrom")} /></label>
        <label className={label}>Fee to (₹)<input type="number" min="0" className="admin-input mt-1 font-normal" value={form.priceTo} onChange={set("priceTo")} /></label>
        <label className={label + " sm:col-span-2"}>Short description (shown on the card)<textarea required rows="3" className="admin-input mt-1 font-normal" value={form.text || ""} onChange={set("text")} /></label>
        <label className={label}>Status<select className="admin-input mt-1 font-normal" value={form.status} onChange={set("status")}><option>Active</option><option>Inactive</option></select></label>
        <div className="sm:col-span-2"><ListEditor title="What our specialists review" hint="Conditions, surgeries or tests this service covers" items={form.covers} onChange={(v) => setForm({ ...form, covers: v })} addLabel="Add item" /></div>
      </div>}
      {tab === "Details page" && <div className="space-y-6">
        <label className={label}>Detailed description<textarea rows="5" className="admin-input mt-1 font-normal" placeholder="Shown on the service details page" value={form.description || ""} onChange={set("description")} /></label>
        <ListEditor title="How it works" hint="Steps shown on the details page. Leave empty to use the default steps." items={form.howItWorks} onChange={(v) => setForm({ ...form, howItWorks: v })} fields={[["title", "Step title"], ["text", "Step text", "area"]]} addLabel="Add step" />
        <ListEditor title="What to upload" hint="Documents the patient should upload. Leave empty to use the defaults." items={form.whatToUpload} onChange={(v) => setForm({ ...form, whatToUpload: v })} addLabel="Add item" />
        <ListEditor title="FAQs" hint="Leave empty to use the common FAQs." items={form.faqs} onChange={(v) => setForm({ ...form, faqs: v })} fields={[["q", "Question"], ["a", "Answer", "area"]]} addLabel="Add FAQ" />
      </div>}
      <div className="mt-6 flex gap-2"><button className="admin-btn">Save service</button><button type="button" className="admin-btn-outline" onClick={() => setForm(null)}>Cancel</button></div>
    </div>
  </form></Drawer>;

  const cols = [
    { key: "name", label: "Service", render: (r) => <div className="min-w-0"><p className="truncate font-bold text-navy">{r.name}</p><p className="truncate text-sm text-slate-500">/second-opinion/{r.slug}</p></div> },
    { key: "group", label: "Type", render: (r) => GROUPS[r.group] },
    { key: "fee", label: "Fee", render: fee },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "a", label: "Actions", render: (r) => <div className="flex gap-1"><button title="Edit" className="icon-btn" onClick={() => { setTab("Basic"); setForm({ ...blank(), ...r }); }}><Pencil size={17} /></button><button title="Delete" className="icon-btn text-[#E64B36]" onClick={() => remove(r)}><Trash2 size={17} /></button></div> },
  ];
  return <>
    <Toolbar search={q} onSearch={setQ} filter={filter} onFilter={setFilter} options={["Active", "Inactive"]}><button className="admin-btn" onClick={() => { setTab("Basic"); setForm(blank()); }}>+ Add service</button></Toolbar>
    <p className="mb-3 text-sm text-slate-500">Services added here appear on the website second opinion pages. Use the same slug as an existing website service to change it; set it Inactive to hide it.</p>
    <DataTable columns={cols} rows={shown} />
    {formEl}
  </>;
}
