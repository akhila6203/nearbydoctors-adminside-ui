import CrudPage from "../../components/common/CrudPage";

const columns = ["question", "answer", "status"];

export default function Faqs() {
  return <CrudPage page="FAQs" columns={columns} fields={["question", "answer", "status"]} addLabel="Add FAQ" />;
}
