import CaseList from "../../components/common/CaseList";
import { stageOf } from "../../components/doctors/QuoteBoard";
import { get } from "../../utils/storage";

export default function QuoteRequests() {
  const rows = get("nd_quote_requests").flatMap((r) => (r.doctors || []).map((d) => { const q = r.quotes?.[d.key] || {}; return { id: r.ref + d.key, patient: r.patient?.name, what: (r.items || []).join(", "), doctor: d.name, doctorId: d.key, when: r.createdAt, status: q.status === "declined" ? "Declined" : stageOf(q) }; }));
  return <CaseList rows={rows} tab="Quotes" />;
}






// import CrudPage from "../../components/common/CrudPage";

// const columns = ["patientName", "doctorName", "date", "status"];

// export default function QuoteRequests() {
//   return <CrudPage page="Quote requests" columns={columns} />;
// }
