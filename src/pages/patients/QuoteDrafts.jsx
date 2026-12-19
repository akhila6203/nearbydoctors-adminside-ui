import { useState } from "react";
import { Trash2 } from "lucide-react";
import DataTable from "../../components/common/DataTable";
import { pretty } from "../../components/common/DetailParts";
import { get, put } from "../../utils/storage";

const KEY = "nd_quote_drafts";
export default function QuoteDrafts() {
  const [, setTick] = useState(0);
  const raw = get(KEY, []);
  const list = Array.isArray(raw) ? raw : Object.entries(raw).map(([k, v]) => ({ id: k, ...v }));
  const rows = list.map((d, i) => ({ ...d, id: d.id || d.ref || i }));
  const remove = (r) => { if (!confirm("Delete this draft?")) return; put(KEY, Array.isArray(raw) ? raw.filter((d) => (d.id || d.ref) !== r.id) : Object.fromEntries(Object.entries(raw).filter(([k]) => k !== String(r.id)))); setTick((n) => n + 1); };
  const cols = [
    { key: "id", label: "Draft" },
    { key: "p", label: "Patient", render: (r) => r.patient?.name || r.details?.person?.name || r.name || "-" },
    { key: "i", label: "Treatment", render: (r) => (r.items || r.treatment?.items || []).join?.(", ") || "-" },
    { key: "u", label: "Last saved", render: (r) => pretty(r.updatedAt || r.savedAt || r.createdAt) },
    { key: "s", label: "Step", render: (r) => r.step ? `${r.step} / 5` : "-" },
    { key: "a", label: "Action", render: (r) => <button title="Delete" className="icon-btn text-[#E64B36]" onClick={() => remove(r)}><Trash2 size={17} /></button> },
  ];
  return <><p className="mb-3 text-sm text-slate-500">Quote requests that patients started but did not submit. Use this to follow up.</p><DataTable columns={cols} rows={rows} /></>;
}
