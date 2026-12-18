import { useState } from "react";
import { Calendar, Eye, ImagePlus, Pencil, Plus, Save, Send, Trash2, X } from "lucide-react";
import RichText from "../common/RichText";
import StatusBadge from "../common/StatusBadge";

const slug = (t = "") => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const stamp = (d) => (d ? new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-");
const SIZE = 4;
const card = "rounded-3xl border border-slate-200 bg-white p-5 shadow-soft";
const label = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";

export default function BlogManager({ doctor, items, onSave }) {
  const blank = { title: "", slug: "", image: "", shortDescription: "", content: "", faqs: [], metaTitle: "", metaDescription: "" };
  const [f, setF] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [when, setWhen] = useState("");
  const [preview, setPreview] = useState(false);
  const [viewing, setViewing] = useState(null);
  const pv = viewing || f;
  const [page, setPage] = useState(1);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const pages = Math.max(1, Math.ceil(items.length / SIZE));
  const current = Math.min(page, pages);
  const shown = items.slice((current - 1) * SIZE, current * SIZE);
  const reset = () => { setF(blank); setEditId(null); setWhen(""); setFormKey((n) => n + 1); };
  const image = (file) => { if (!file) return; if (file.size > 400000) return alert("Image must be under 400 KB"); const r = new FileReader(); r.onload = () => set("image", r.result); r.readAsDataURL(file); };
  const faq = (i, k, v) => set("faqs", f.faqs.map((x, n) => n === i ? { ...x, [k]: v } : x));

  const save = (mode) => {
    if (!f.title.trim()) return alert("Enter the blog headline");
    if (mode !== "Draft" && !f.content.replace(/<[^>]*>/g, "").trim()) return alert("Write the blog description");
    const now = new Date().toISOString();
    const scheduled = mode === "Published" && when && new Date(when) > new Date();
    const record = { ...f, slug: f.slug || slug(f.title), doctorId: doctor.id, doctorName: doctor.name, speciality: doctor.speciality, status: scheduled ? "Scheduled" : mode, scheduledAt: scheduled ? new Date(when).toISOString() : "", publishedAt: mode === "Published" ? (scheduled ? new Date(when).toISOString() : now) : "", updatedAt: now };
    onSave(editId ? items.map((b) => b.id === editId ? { ...b, ...record } : b) : [{ ...record, id: "b" + Date.now(), createdAt: now }, ...items]);
    reset();
  };
  const edit = (b) => { setF({ ...blank, ...b }); setEditId(b.id); setWhen(b.scheduledAt ? b.scheduledAt.slice(0, 16) : ""); setFormKey((n) => n + 1); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const remove = (b) => { if (confirm("Delete this blog?")) { onSave(items.filter((x) => x.id !== b.id)); if (editId === b.id) reset(); } };

  return <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
    <div className="min-w-0 space-y-5">
      <section className={card}>
        <input aria-label="Headline" placeholder="Enter your blog headline..." className="w-full text-2xl font-extrabold text-navy outline-none placeholder:text-slate-300" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value, slug: editId ? f.slug : slug(e.target.value) })} />
        <p className="mt-2 text-sm text-slate-500">Slug: <input aria-label="Slug" className="rounded bg-slate-100 px-2 py-0.5 font-mono" value={f.slug} placeholder="your-blog-title" onChange={(e) => set("slug", slug(e.target.value))} /></p>
      </section>
      <section className={card}>
        <h3 className="font-bold text-navy">Featured image</h3><p className="mb-3 text-sm text-slate-500">Recommended 1600×900, under 400 KB</p>
        {f.image ? <div className="relative"><img src={f.image} alt="" className="max-h-64 w-full rounded-2xl object-cover" /><button type="button" aria-label="Remove image" className="absolute right-2 top-2 rounded-full bg-white p-2 shadow" onClick={() => set("image", "")}><X size={16} /></button></div>
          : <label className="grid h-40 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-slate-300 text-center text-slate-500 hover:bg-brand-light"><span><ImagePlus className="mx-auto" />Click to upload featured image</span><input type="file" accept="image/*" className="sr-only" onChange={(e) => image(e.target.files[0])} /></label>}
      </section>
      <section className={card}><h3 className="mb-3 font-bold text-navy">Short description</h3><textarea rows="3" className="admin-input" placeholder="One-paragraph teaser shown on listings..." value={f.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /></section>
      <section className={card}><h3 className="mb-3 font-bold text-navy">Description</h3><RichText key={formKey} value={f.content} onChange={(v) => set("content", v)} placeholder="Start writing your blog here..." /></section>
      <section className={card}>
        <div className="mb-3 flex items-center justify-between"><div><h3 className="font-bold text-navy">Frequently asked questions</h3><p className="text-sm text-slate-500">Add multiple questions and answers</p></div><button type="button" className="admin-btn flex items-center gap-1" onClick={() => set("faqs", [...f.faqs, { question: "", answer: "" }])}><Plus size={16} />Add FAQ</button></div>
        {f.faqs.map((q, i) => <div key={i} className="mb-3 space-y-2 rounded-2xl border border-slate-200 p-4"><div className="flex justify-between"><b className="text-navy">FAQ {i + 1}</b><button type="button" title="Remove FAQ" className="text-[#E64B36]" onClick={() => set("faqs", f.faqs.filter((_, n) => n !== i))}><Trash2 size={17} /></button></div>
          <label className={label}>Question</label><input className="admin-input" value={q.question} onChange={(e) => faq(i, "question", e.target.value)} /><label className={label}>Answer</label><textarea rows="3" className="admin-input" value={q.answer} onChange={(e) => faq(i, "answer", e.target.value)} /></div>)}
        {!f.faqs.length && <p className="text-sm text-slate-400">No FAQs yet.</p>}
      </section>
      <section className={card}><h3 className="font-bold text-navy">SEO</h3><p className="mb-3 text-sm text-slate-500">Optimise for search engines</p>
        <label className={label}>Meta title ({f.metaTitle.length}/60)</label><input maxLength={60} className="admin-input" value={f.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} />
        <label className={label + " mt-3"}>Meta description ({f.metaDescription.length}/160)</label><textarea maxLength={160} rows="3" className="admin-input" value={f.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} /></section>
    </div>

    <aside className="min-w-0 space-y-5 self-start xl:sticky xl:top-20">
      <section className={card}>
        <div className="flex gap-2"><button type="button" className="admin-btn flex flex-1 items-center justify-center gap-2" onClick={() => save("Published")}><Send size={16} />{when ? "Schedule" : "Publish"}</button><button type="button" className="admin-btn-outline flex items-center gap-2" onClick={() => save("Draft")}><Save size={16} />Draft</button><button type="button" title="Preview" className="admin-btn-outline" onClick={() => { setViewing(null); setPreview(true); }}><Eye size={16} /></button></div>
        <label className="mt-4 flex items-center gap-2 text-sm text-slate-600"><Calendar size={16} />Schedule for later</label><input type="datetime-local" className="admin-input mt-1" value={when} onChange={(e) => setWhen(e.target.value)} />
        {editId && <button type="button" className="mt-3 text-sm font-semibold text-medical underline" onClick={reset}>Cancel editing</button>}
      </section>
      <section className={card}><h3 className="mb-2 font-bold text-navy">Doctor</h3><p className="font-semibold text-navy">{doctor.name}</p><p className="text-slate-500">{doctor.speciality || "No speciality"}</p><p className="mt-1 text-xs text-slate-400">Added automatically to every blog.</p></section>
      <section className={card}>
        <h3 className="mb-3 font-bold text-navy">Added blogs ({items.length})</h3>
        <div className="space-y-3">{shown.map((b) => <article key={b.id} className={`rounded-2xl border p-3 ${editId === b.id ? "border-brand bg-brand-light" : "border-slate-200"}`}>
          <div className="flex gap-3">{b.image ? <img src={b.image} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" /> : <span className="grid h-16 w-20 shrink-0 place-items-center rounded-xl bg-slate-100 text-xs text-slate-400">No image</span>}
            <div className="min-w-0"><p className="line-clamp-2 font-bold text-navy">{b.title}</p><p className="truncate text-xs text-slate-500">{b.doctorName || doctor.name} · {b.speciality || doctor.speciality}</p></div></div>
          <p className="mt-2 text-xs text-slate-500">{b.status === "Scheduled" ? "Goes live" : b.status === "Draft" ? "Saved" : "Published"}: {stamp(b.status === "Draft" ? b.updatedAt || b.createdAt : b.publishedAt || b.createdAt)}</p>
          <div className="mt-2 flex items-center justify-between"><StatusBadge status={b.status || "Draft"} /><span><button title="View" className="icon-btn" onClick={() => { setViewing(b); setPreview(true); }}><Eye size={16} /></button><button title="Edit" className="icon-btn" onClick={() => edit(b)}><Pencil size={16} /></button><button title="Delete" className="icon-btn text-[#E64B36]" onClick={() => remove(b)}><Trash2 size={16} /></button></span></div>
        </article>)}</div>
        {!items.length && <p className="text-sm text-slate-400">No blogs added yet.</p>}
        <div className="mt-3 flex items-center justify-between text-sm"><button className="admin-btn-outline !px-3 !py-1" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><span>{current} / {pages}</span><button className="admin-btn-outline !px-3 !py-1" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></div>
      </section>
    </aside>

    {preview && <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-navy/60 p-4" onClick={() => { setPreview(false); setViewing(null); }}><article className="my-6 w-full max-w-3xl rounded-3xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
      <button className="float-right" aria-label="Close preview" onClick={() => { setPreview(false); setViewing(null); }}><X /></button>
      {pv.image && <img src={pv.image} alt="" className="mb-4 max-h-72 w-full rounded-2xl object-cover" />}
      <p className="text-sm font-semibold text-brand">{pv.speciality || doctor.speciality} · {pv.doctorName || doctor.name}</p><h2 className="mb-2 text-3xl font-extrabold text-navy">{pv.title || "Untitled"}</h2><p className="mb-3 text-slate-600">{pv.shortDescription}</p>
      <div className="rich break-words" dangerouslySetInnerHTML={{ __html: pv.content || "" }} />
      {(pv.faqs || []).map((q, i) => <div key={i} className="mt-3 rounded-xl bg-brand-light p-3"><b>{q.question}</b><p>{q.answer}</p></div>)}
    </article></div>}
  </div>;
}
