import CrudPage from "../../components/common/CrudPage";

const columns = ["title", "doctor", "url"];

export default function DoctorVideos() {
  return <CrudPage page="Doctor videos" columns={columns} />;
}
