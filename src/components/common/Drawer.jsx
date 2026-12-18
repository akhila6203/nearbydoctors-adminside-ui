import { X } from "lucide-react";
export default function Drawer({ title, onClose, children }) {
  return <div className="fixed inset-0 z-[60] flex justify-end bg-navy/50" onClick={onClose}>
    <div className="flex h-full w-full max-w-4xl flex-col bg-white" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between border-b p-4"><b className="text-lg text-navy">{title}</b><button aria-label="Close" onClick={onClose}><X /></button></div>
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
    </div>
  </div>;
}
