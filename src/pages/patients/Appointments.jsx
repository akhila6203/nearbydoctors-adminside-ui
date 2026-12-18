import CrudPage from "../../components/common/CrudPage";

const columns = ["patientName", "doctorName", "date", "status"];

export default function Appointments() {
  return <CrudPage page="Appointments" columns={columns} />;
}
