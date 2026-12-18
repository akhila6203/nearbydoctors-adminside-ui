import CrudPage from "../../components/common/CrudPage";

const columns = ["image", "name", "doctors", "status"];

export default function Specialists() {
  return <CrudPage page="Specialists" columns={columns} fields={["image", "name", "doctors", "status"]} addLabel="Add speciality" />;
}
