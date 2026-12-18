import CrudPage from "../../components/common/CrudPage";

const columns = ["image", "name", "url", "status"];

export default function Partners() {
  return <CrudPage page="Partners" columns={columns} fields={["image", "name", "url", "status"]} addLabel="Add partner" />;
}
