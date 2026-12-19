import DoctorTable from "./DoctorTable";

export default function ApprovedDoctors() {
  return <DoctorTable only={(s) => s === "approved"} showRequests />;
}










// import DoctorTable from "./DoctorTable";

// export default function ApprovedDoctors() {
//   return <DoctorTable only={(s) => s === "approved"} />;
// }
