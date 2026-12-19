import CrudPage from "../../components/common/CrudPage";

export default function SoReviews() {
  return <CrudPage page="SO_reviews" columns={["name", "service", "rating", "status"]} fields={["name", "service", "rating", "message", "status"]} addLabel="Add review" />;
}
