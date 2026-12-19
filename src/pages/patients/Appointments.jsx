import CaseList from "../../components/common/CaseList";
import { get } from "../../utils/storage";
import { apptStatus } from "../../utils/people";

export default function Appointments() {
  const rows = get("nd_appointments").map((a) => ({ id: a.ref, patient: a.name || a.patientName, what: `${a.date || ""} ${a.slot || ""} · ${/video|online|tele/i.test(a.mode || "") ? "Online" : "Clinic"} · ${a.reason || "No reason"}`, doctor: a.doctorName, doctorId: a.doctor || a.doctorId, when: a.createdAt, status: apptStatus(a) }));
  return <CaseList rows={rows} tab="Appointments" />;
}









// import CrudPage from "../../components/common/CrudPage";

// const columns = ["patientName", "doctorName", "date", "status"];

// export default function Appointments() {
//   return <CrudPage page="Appointments" columns={columns} />;
// }
