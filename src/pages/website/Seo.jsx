import { useState } from "react";
import { get, put } from "../../utils/storage";

const PAGES = { Home: "/", About: "/about", Doctors: "/doctors", "Health Topics": "/health-topics", "Request a Quote": "/request-quote", "Second Opinion": "/second-opinion", Contact: "/contact", "Help & Support": "/help" };
const find = (page) => get("nd_seo").find((s) => s.page === page) || { page, path: PAGES[page] };

export default function Seo() {
  const [data, setData] = useState(() => find("Home"));
  const set = (k) => (e) => setData({ ...data, [k]: e.target.value });
  const save = (e) => { e.preventDefault(); if (put("nd_seo", [...get("nd_seo").filter((s) => s.page !== data.page), data])) alert("Page SEO saved"); };
  return <form onSubmit={save} className="admin-card mx-auto max-w-4xl space-y-4 p-5">
    <h2 className="text-xl font-bold text-navy">Individual page SEO</h2>
    <label className="block font-semibold">Select website page<select className="admin-input mt-1" value={data.page} onChange={(e) => setData(find(e.target.value))}>{Object.entries(PAGES).map(([p, u]) => <option key={p} value={p}>{p} — {u}</option>)}</select></label>
    <div className="grid gap-4 sm:grid-cols-2">{[["Page name", data.page], ["Page URL / path", PAGES[data.page]]].map(([t, v]) => <label key={t} className="block font-semibold">{t}<input readOnly className="admin-input mt-1" value={v} /></label>)}</div>
    <label className="block font-semibold">Meta title<input className="admin-input mt-1" placeholder="Enter page-specific meta title" value={data.metaTitle || ""} onChange={set("metaTitle")} /></label>
    <label className="block font-semibold">Meta description<textarea rows="3" className="admin-input mt-1" value={data.metaDescription || ""} onChange={set("metaDescription")} /></label>
    <label className="block font-semibold">Meta keywords<textarea rows="3" className="admin-input mt-1" placeholder="doctors, healthcare" value={data.metaKeywords || ""} onChange={set("metaKeywords")} /></label>
    <div className="flex justify-end"><button className="admin-btn">Save page SEO</button></div>
  </form>;
}
