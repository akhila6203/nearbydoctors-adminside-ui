import CrudPage from "../../components/common/CrudPage";

const columns = ["name", "location", "rating", "image", "status"];

export default function Testimonials() {
  return <CrudPage page="Testimonials" columns={columns} fields={["name", "location", "rating", "message", "image", "status"]} addLabel="Add testimonial" />;
}
