import { Search } from "lucide-react";
export default function Toolbar({ search, onSearch, filter, onFilter, options = [], children }) {
  return <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
    <div className="flex flex-1 flex-col gap-3 sm:flex-row">
      <label className="relative w-full max-w-md"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="admin-input pl-10" placeholder="Search..." value={search} onChange={(e) => onSearch(e.target.value)} /></label>
      <select aria-label="Filter" className="admin-input sm:w-48" value={filter} onChange={(e) => onFilter(e.target.value)}><option value="All">All statuses</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </div>
    {children}
  </div>;
}
