import { useState } from "react";
import { Eye, Pencil, Trash2, X } from "lucide-react";
import StatusBadge from "../common/StatusBadge";

const ytId = (u = "") => (u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
const SIZE = 4;
const KINDS = { videos: { one: "video", key: "title", label: "Video name" }, testimonials: { one: "testimonial", key: "name", label: "Patient name" } };

export default function MediaManager({ kind, doctor, items, onSave }) {
  const k = KINDS[kind];
  const blank = { status: "Published" };
  const [form, setForm] = useState(blank);
  const [index, setIndex] = useState(-1);
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const pages = Math.max(1, Math.ceil(items.length / SIZE));
  const current = Math.min(page, pages);
  const shown = items.slice((current - 1) * SIZE, current * SIZE);
  const reset = () => { setForm(blank); setIndex(-1); };
  const submit = (e) => {
    e.preventDefault();
    if (!ytId(form.url)) return alert("Enter a valid YouTube link");
    onSave(index < 0 ? [{ ...form, id: "m" + Date.now(), createdAt: new Date().toISOString() }, ...items] : items.map((x, i) => i === index ? { ...x, ...form } : x));
    reset();
  };
  const del = (i) => { if (confirm("Delete this " + k.one + "?")) { onSave(items.filter((_, n) => n !== i)); reset(); } };
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <form onSubmit={submit} className="space-y-3 self-start rounded-2xl border border-slate-200 p-4">
      <h3 className="text-lg font-bold capitalize text-navy">{index < 0 ? "Add" : "Edit"} {k.one}</h3>
      <label className="block font-semibold text-navy">{k.label}<input required className="admin-input mt-1 font-normal" value={form[k.key] || ""} onChange={set(k.key)} /></label>
      <label className="block font-semibold text-navy">YouTube link<input required type="url" placeholder="https://www.youtube.com/watch?v=..." className="admin-input mt-1 font-normal" value={form.url || ""} onChange={set("url")} /></label>
      <label className="block font-semibold text-navy">Status<select className="admin-input mt-1 font-normal" value={form.status || "Published"} onChange={set("status")}><option>Published</option><option>Draft</option></select></label>
      <div className="flex gap-2"><button className="admin-btn">{index < 0 ? "Add " + k.one : "Save changes"}</button>{index >= 0 && <button type="button" className="admin-btn-outline" onClick={reset}>Cancel</button>}</div>
    </form>

    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        {shown.map((x, n) => { const i = (current - 1) * SIZE + n; const id = ytId(x.url); return (
          <article key={x.id || i} className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
            <button type="button" aria-label="Play" onClick={() => setViewing(x)} className="relative block aspect-video w-full bg-slate-100">
              {id ? <img src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" /> : <span className="text-sm text-slate-400">No video link</span>}
              <span className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-brand/90 text-white shadow-lg">▶</span></span>
            </button>
            <div className="p-3">
              <p className="text-xs font-bold uppercase tracking-wide text-brand">{doctor.speciality || "Speciality"}</p>
              <p className="truncate text-base font-bold text-navy">{x[k.key] || x.title || x.name}</p>
              <div className="mt-2 flex items-center justify-between"><StatusBadge status={x.status || "Published"} />
                <span><button title="View" className="icon-btn" onClick={() => setViewing(x)}><Eye size={16} /></button><button title="Edit" className="icon-btn" onClick={() => { setForm({ ...x }); setIndex(i); }}><Pencil size={16} /></button><button title="Delete" className="icon-btn text-[#E64B36]" onClick={() => del(i)}><Trash2 size={16} /></button></span></div>
            </div>
          </article>); })}
      </div>
      {!items.length && <p className="rounded-2xl border border-dashed p-8 text-center text-slate-500">No {kind} added yet.</p>}
      <div className="mt-4 flex items-center justify-end gap-3"><button className="admin-btn-outline" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><span>Page {current} of {pages}</span><button className="admin-btn-outline" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></div>
    </div>

    {viewing && <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-navy/70 p-4" onClick={() => setViewing(null)}>
      <div className="w-full max-w-3xl rounded-3xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase text-brand">{doctor.speciality}</p><h3 className="text-xl font-extrabold text-navy">{viewing[k.key] || viewing.title || viewing.name}</h3><p className="text-sm text-slate-500">Doctor: {doctor.name}</p></div><span className="flex items-center gap-2"><StatusBadge status={viewing.status || "Published"} /><button aria-label="Close" onClick={() => setViewing(null)}><X /></button></span></div>
        {ytId(viewing.url) ? <iframe title="Video" className="aspect-video w-full rounded-2xl" src={`https://www.youtube.com/embed/${ytId(viewing.url)}?autoplay=1`} allow="autoplay; encrypted-media" allowFullScreen /> : <p className="rounded-xl bg-slate-100 p-8 text-center text-slate-500">No YouTube link added.</p>}
        {(viewing.text || viewing.message) && <p className="mt-3 text-slate-600">{viewing.text || viewing.message}</p>}
      </div>
    </div>}
  </div>;
}
