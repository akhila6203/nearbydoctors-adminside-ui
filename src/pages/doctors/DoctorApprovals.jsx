import DoctorTable from "./DoctorTable";

export default function DoctorApprovals() {
  return <DoctorTable only={(s) => s !== "approved"} />;
}










// import CrudPage from "../../components/common/CrudPage";

// const columns = ["name", "speciality", "city", "experience", "status"];

// export default function DoctorApprovals() {
//   return <CrudPage page="Doctor approvals" columns={columns} approval />;
// }
