import CrudPage from "../../components/common/CrudPage";

const columns = ["patientName", "doctorName", "date", "status"];

export default function QuoteRequests() {
  return <CrudPage page="Quote requests" columns={columns} />;
}
