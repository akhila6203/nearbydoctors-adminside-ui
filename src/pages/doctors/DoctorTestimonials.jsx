import CrudPage from "../../components/common/CrudPage";

const columns = ["name", "message", "doctor"];

export default function DoctorTestimonials() {
  return <CrudPage page="Doctor testimonials" columns={columns} />;
}
