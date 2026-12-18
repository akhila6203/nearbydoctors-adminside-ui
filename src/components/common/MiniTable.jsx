import DataTable from "./DataTable";
import StatusBadge from "./StatusBadge";
export default function MiniTable({ rows, cols }) {
  return <DataTable rows={rows} columns={cols.map(([key, label, fn]) => ({ key, label, render: (r) => key === "status" ? <StatusBadge status={r.status} /> : fn ? fn(r) : r[key] || "-" }))} />;
}
