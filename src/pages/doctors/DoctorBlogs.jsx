import CrudPage from "../../components/common/CrudPage";

const columns = ["title", "doctor", "status"];

export default function DoctorBlogs() {
  return <CrudPage page="Doctor blogs" columns={columns} />;
}
