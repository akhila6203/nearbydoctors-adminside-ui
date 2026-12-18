import { useEffect, useRef } from "react";
import { Bold, Eraser, Italic, Link, List, ListOrdered, Underline } from "lucide-react";

export default function RichText({ value, onChange, placeholder }) {
  const box = useRef(null);
  useEffect(() => { box.current.innerHTML = value || ""; }, []); // loaded once; remount with a new key to reset
  const run = (cmd, arg) => { box.current.focus(); document.execCommand(cmd, false, arg); onChange(box.current.innerHTML); };
  const btn = "grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-brand-light hover:text-navy";
  const tools = [[Bold, "Bold", () => run("bold")], [Italic, "Italic", () => run("italic")], [Underline, "Underline", () => run("underline")], [ListOrdered, "Numbered list", () => run("insertOrderedList")], [List, "Bullet list", () => run("insertUnorderedList")], [Link, "Link", () => { const u = prompt("Link URL (https://...)"); if (u) run("createLink", u); }], [Eraser, "Clear formatting", () => run("removeFormat")]];
  return <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
    <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 p-2">
      <select aria-label="Text style" className="rounded-lg border border-slate-200 px-2 py-1.5" defaultValue="" onChange={(e) => { if (e.target.value) run("formatBlock", e.target.value); e.target.value = ""; }}><option value="">Normal</option><option value="<h2>">Heading</option><option value="<h3>">Sub heading</option><option value="<p>">Paragraph</option></select>
      {tools.map(([Icon, label, action]) => <button key={label} type="button" title={label} aria-label={label} className={btn} onMouseDown={(e) => { e.preventDefault(); action(); }}><Icon size={18} /></button>)}
    </div>
    <div ref={box} contentEditable suppressContentEditableWarning data-placeholder={placeholder} onInput={(e) => onChange(e.currentTarget.innerHTML)} className="rich h-72 overflow-y-auto p-4 outline-none empty:before:text-slate-400 empty:before:content-[attr(data-placeholder)]" />
  </div>;
}
