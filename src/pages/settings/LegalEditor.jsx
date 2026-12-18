import { useEffect, useRef, useState } from "react";
import { Bold, Code, Eraser, Highlighter, Image, Italic, Link, List, ListOrdered, Quote, Strikethrough, Underline } from "lucide-react";
import { get, put } from "../../utils/storage";

export default function LegalEditor({ page }) {
  const saved = get("nd_legal", {})[page.name];
  const [title, setTitle] = useState(saved?.title ?? page.name);
  const [html, setHtml] = useState(saved?.html ?? page.html);
  const editor = useRef(null);

  useEffect(() => { editor.current.innerHTML = html; }, []); // load once, then the browser owns the text

  const run = (cmd, value) => {
    editor.current.focus();
    document.execCommand("styleWithCSS", false, cmd === "foreColor" || cmd === "hiliteColor");
    document.execCommand(cmd, false, value);
    setHtml(editor.current.innerHTML);
  };
  const tools = [
    [Bold, "Bold", () => run("bold")], [Italic, "Italic", () => run("italic")], [Underline, "Underline", () => run("underline")], [Strikethrough, "Strike", () => run("strikeThrough")],
    [ListOrdered, "Numbered list", () => run("insertOrderedList")], [List, "Bullet list", () => run("insertUnorderedList")],
    [Quote, "Quote", () => run("formatBlock", "<blockquote>")], [Code, "Code", () => run("formatBlock", "<pre>")],
    [Link, "Link", () => { const url = prompt("Link URL (https://...)"); if (url) run("createLink", url); }],
    [Eraser, "Clear formatting", () => run("removeFormat")],
  ];
  const pickImage = (f) => {
    if (!f) return;
    if (f.size > 400000) return alert("Image must be under 400 KB");
    const r = new FileReader(); r.onload = () => run("insertImage", r.result); r.readAsDataURL(f);
  };
  const btn = "grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-brand-light hover:text-navy";
  const save = () => put("nd_legal", { ...get("nd_legal", {}), [page.name]: { title, html, path: page.path } }) && alert("Saved");


return (
  <div className="grid items-stretch gap-4 xl:grid-cols-2">
    {/* LEFT SIDE - EDITOR */}
    <section className="admin-card flex h-full min-w-0 flex-col p-5">
      <h3 className="mb-4 text-lg font-bold text-navy">
        {page.name} editor
      </h3>

      <label className="block font-semibold text-navy">
        Title
        <input
          className="admin-input mt-1"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>

      <p className="mb-1 mt-4 font-semibold text-navy">
        Content (rich text)
      </p>

      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-200">
        {/* EDITOR TOOLBAR */}
        <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2">
          <select
            aria-label="Text style"
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) run("formatBlock", e.target.value);
              e.target.value = "";
            }}
          >
            <option value="">Normal</option>
            <option value="<h1>">Heading 1</option>
            <option value="<h2>">Heading 2</option>
            <option value="<h3>">Heading 3</option>
            <option value="<p>">Paragraph</option>
          </select>

          {tools.map(([Icon, label, action]) => (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              className={btn}
              onMouseDown={(e) => {
                e.preventDefault();
                action();
              }}
            >
              <Icon size={18} />
            </button>
          ))}

          <label title="Text color" className={btn + " cursor-pointer"}>
            A
            <input
              type="color"
              className="sr-only"
              onChange={(e) => run("foreColor", e.target.value)}
            />
          </label>

          <label title="Highlight" className={btn + " cursor-pointer"}>
            <Highlighter size={18} />
            <input
              type="color"
              defaultValue="#fff59d"
              className="sr-only"
              onChange={(e) => run("hiliteColor", e.target.value)}
            />
          </label>

          <label title="Insert image" className={btn + " cursor-pointer"}>
            <Image size={18} />
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                pickImage(e.target.files[0]);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        {/* CONTENT EDITOR - AUTO HEIGHT */}
        <div
          ref={editor}
          contentEditable
          suppressContentEditableWarning
          spellCheck
          onInput={(e) => setHtml(e.currentTarget.innerHTML)}
          className="rich min-h-[28rem] flex-1 p-4 outline-none"
        />
      </div>

      <button
        className="admin-btn mt-4 self-start"
        onClick={save}
      >
        Save {page.name}
      </button>
    </section>

    {/* RIGHT SIDE - LIVE PREVIEW */}
    <section className="admin-card flex h-full min-w-0 flex-col overflow-hidden">
      <p className="shrink-0 border-b border-slate-100 px-5 py-3 text-sm font-semibold text-brand">
        Live website preview · {page.path}
      </p>

      <div className="flex-1 p-5">
        <h2 className="mb-3 break-words text-2xl font-extrabold text-navy">
          {title}
        </h2>

        <div
          className="rich break-words"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </section>
  </div>
);

}











// import { useEffect, useRef, useState } from "react";
// import { Bold, Code, Eraser, Highlighter, Image, Italic, Link, List, ListOrdered, Quote, Strikethrough, Underline } from "lucide-react";
// import { get, put } from "../../utils/storage";

// export default function LegalEditor({ page }) {
//   const saved = get("nd_legal", {})[page.name];
//   const [title, setTitle] = useState(saved?.title ?? page.name);
//   const [html, setHtml] = useState(saved?.html ?? page.html);
//   const editor = useRef(null);

//   useEffect(() => { editor.current.innerHTML = html; }, []); // load once, then the browser owns the text

//   const run = (cmd, value) => {
//     editor.current.focus();
//     document.execCommand("styleWithCSS", false, cmd === "foreColor" || cmd === "hiliteColor");
//     document.execCommand(cmd, false, value);
//     setHtml(editor.current.innerHTML);
//   };
//   const tools = [
//     [Bold, "Bold", () => run("bold")], [Italic, "Italic", () => run("italic")], [Underline, "Underline", () => run("underline")], [Strikethrough, "Strike", () => run("strikeThrough")],
//     [ListOrdered, "Numbered list", () => run("insertOrderedList")], [List, "Bullet list", () => run("insertUnorderedList")],
//     [Quote, "Quote", () => run("formatBlock", "<blockquote>")], [Code, "Code", () => run("formatBlock", "<pre>")],
//     [Link, "Link", () => { const url = prompt("Link URL (https://...)"); if (url) run("createLink", url); }],
//     [Eraser, "Clear formatting", () => run("removeFormat")],
//   ];
//   const pickImage = (f) => {
//     if (!f) return;
//     if (f.size > 400000) return alert("Image must be under 400 KB");
//     const r = new FileReader(); r.onload = () => run("insertImage", r.result); r.readAsDataURL(f);
//   };
//   const btn = "grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-brand-light hover:text-navy";
//   const save = () => put("nd_legal", { ...get("nd_legal", {}), [page.name]: { title, html, path: page.path } }) && alert("Saved");

//   return <div className="grid gap-4 xl:grid-cols-2">
//     <section className="admin-card min-w-0 p-5">
//       <h3 className="mb-4 text-lg font-bold text-navy">{page.name} editor</h3>
//       <label className="block font-semibold text-navy">Title<input className="admin-input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
//       <p className="mb-1 mt-4 font-semibold text-navy">Content (rich text)</p>
//       <div className="overflow-hidden rounded-xl border border-slate-200">
//         <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2">
//           <select aria-label="Text style" className="rounded-lg border border-slate-200 bg-white px-2 py-1.5" defaultValue="" onChange={(e) => { if (e.target.value) run("formatBlock", e.target.value); e.target.value = ""; }}>
//             <option value="">Normal</option><option value="<h1>">Heading 1</option><option value="<h2>">Heading 2</option><option value="<h3>">Heading 3</option><option value="<p>">Paragraph</option>
//           </select>
//           {tools.map(([Icon, label, action]) => <button key={label} type="button" title={label} aria-label={label} className={btn} onMouseDown={(e) => { e.preventDefault(); action(); }}><Icon size={18} /></button>)}
//           <label title="Text color" className={btn + " cursor-pointer"}>A<input type="color" className="sr-only" onChange={(e) => run("foreColor", e.target.value)} /></label>
//           <label title="Highlight" className={btn + " cursor-pointer"}><Highlighter size={18} /><input type="color" defaultValue="#fff59d" className="sr-only" onChange={(e) => run("hiliteColor", e.target.value)} /></label>
//           <label title="Insert image" className={btn + " cursor-pointer"}><Image size={18} /><input type="file" accept="image/*" className="sr-only" onChange={(e) => { pickImage(e.target.files[0]); e.target.value = ""; }} /></label>
//         </div>
//         <div ref={editor} contentEditable suppressContentEditableWarning spellCheck onInput={(e) => setHtml(e.currentTarget.innerHTML)} className="rich h-[28rem] overflow-y-auto p-4 outline-none" />
//       </div>
//       <button className="admin-btn mt-4" onClick={save}>Save {page.name}</button>
//     </section>

//     <section className="admin-card min-w-0 overflow-hidden">
//       <p className="border-b border-slate-100 px-5 py-3 text-sm font-semibold text-brand">Live website preview · {page.path}</p>
//       <div className="p-5"><h2 className="mb-3 text-2xl font-extrabold text-navy">{title}</h2><div className="rich break-words" dangerouslySetInnerHTML={{ __html: html }} /></div>
//     </section>
//   </div>;
// }
