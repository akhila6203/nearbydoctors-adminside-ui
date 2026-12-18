import CrudPage from "../../components/common/CrudPage";

const columns = ["patientName", "doctorName", "date", "status"];

export default function SecondOpinions() {
  return <CrudPage page="Second opinions" columns={columns} />;
}
