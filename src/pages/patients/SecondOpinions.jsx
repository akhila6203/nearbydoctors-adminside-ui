import CaseList from "../../components/common/CaseList";
import { get } from "../../utils/storage";

export default function SecondOpinions() {
  const rows = get("nd_second_opinions").map((r) => ({ id: r.ref, patient: r.name, what: `${r.service} · ${r.mode}`, doctor: r.doctorName, doctorId: r.doctorId, when: r.createdAt, status: r.status === "Submitted" ? "New" : r.status || "New" }));
  return <CaseList rows={rows} tab="Second opinions" />;
}










// import CrudPage from "../../components/common/CrudPage";

// const columns = ["patientName", "doctorName", "date", "status"];

// export default function SecondOpinions() {
//   return <CrudPage page="Second opinions" columns={columns} />;
// }
