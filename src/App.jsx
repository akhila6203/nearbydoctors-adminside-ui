import { useState } from "react";
import Login from "./pages/Login";
import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/layout/AdminLayout";
import Dashboard from "./pages/Dashboard";
import DoctorRegistrations from "./pages/doctors/DoctorApprovals";
import DoctorPage from "./pages/doctors/DoctorPage";
import SoServices from "./pages/website/SecondOpinionServices";
import SoReviews from "./pages/website/SoReviews";
import ApprovedDoctors from "./pages/doctors/ApprovedDoctors";
import DoctorActivities from "./pages/doctors/DoctorActivities";
import DoctorBlogs from "./pages/doctors/DoctorBlogs";
import DoctorVideos from "./pages/doctors/DoctorVideos";
import DoctorTestimonials from "./pages/doctors/DoctorTestimonials";
import Patients from "./pages/patients/Patients";
import Appointments from "./pages/patients/Appointments";
import Quotes from "./pages/patients/QuoteRequests";
import SecondOpinions from "./pages/patients/SecondOpinions";
import Specialities from "./pages/website/Specialists";
import FAQs from "./pages/website/Faqs";
import Partners from "./pages/website/Partners";
import Testimonials from "./pages/website/Testimonials";
import SEO from "./pages/website/Seo";
import Settings from "./pages/settings/Settings";
import Reports from "./pages/admin/Reports";
import Notifications from "./pages/admin/Notifications";

export default function App() {
  const [logged, setLogged] = useState(() => !!localStorage.getItem("nd_admin_session"));
  if (!logged) return <Login onLogin={() => setLogged(true)}/>;
  return <Routes>
    <Route element={<AdminLayout/>}>
      <Route index element={<Dashboard/>}/>
      <Route path="doctors/registrations" element={<DoctorRegistrations/>}/>
      <Route path="doctors/blogs" element={<DoctorBlogs/>}/>
      <Route path="so-services" element={<SoServices/>}/>
      <Route path="so-reviews" element={<SoReviews/>}/>
      <Route path="doctors/:id" element={<DoctorPage/>}/>
      <Route path="doctors/approved" element={<ApprovedDoctors/>}/>
      <Route path="doctors/activities" element={<DoctorActivities/>}/>
      <Route path="doctors/videos" element={<DoctorVideos/>}/>
      <Route path="doctors/testimonials" element={<DoctorTestimonials/>}/>
      <Route path="seo" element={<SEO/>}/>
      <Route path="patients" element={<Patients/>}/>
      <Route path="appointments" element={<Appointments/>}/>
      <Route path="quotes" element={<Quotes/>}/>
      <Route path="second-opinions" element={<SecondOpinions/>}/>
      <Route path="specialities" element={<Specialities/>}/>
      <Route path="faqs" element={<FAQs/>}/>
      <Route path="partners" element={<Partners/>}/>
      <Route path="testimonials" element={<Testimonials/>}/>
      <Route path="reports" element={<Reports/>}/>
      <Route path="notifications" element={<Notifications/>}/>
      <Route path="settings" element={<Settings/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Route>
  </Routes>;
}
















// import { useState } from "react";
// import Login from "./pages/Login";
// import { Navigate, Route, Routes } from "react-router-dom";
// import AdminLayout from "./components/layout/AdminLayout";
// import Dashboard from "./pages/Dashboard";
// import DoctorRegistrations from "./pages/doctors/DoctorApprovals";
// import DoctorPage from "./pages/doctors/DoctorPage";
// import ApprovedDoctors from "./pages/doctors/ApprovedDoctors";
// import DoctorActivities from "./pages/doctors/DoctorActivities";
// import DoctorBlogs from "./pages/doctors/DoctorBlogs";
// import DoctorVideos from "./pages/doctors/DoctorVideos";
// import DoctorTestimonials from "./pages/doctors/DoctorTestimonials";
// import Patients from "./pages/patients/Patients";
// import Appointments from "./pages/patients/Appointments";
// import Quotes from "./pages/patients/QuoteRequests";
// import SecondOpinions from "./pages/patients/SecondOpinions";
// import Specialities from "./pages/website/Specialists";
// import FAQs from "./pages/website/Faqs";
// import Partners from "./pages/website/Partners";
// import Testimonials from "./pages/website/Testimonials";
// import SEO from "./pages/website/Seo";
// import Settings from "./pages/settings/Settings";
// import Reports from "./pages/admin/Reports";
// import Notifications from "./pages/admin/Notifications";

// export default function App() {
//   const [logged, setLogged] = useState(() => !!localStorage.getItem("nd_admin_session"));
//   if (!logged) return <Login onLogin={() => setLogged(true)}/>;
//   return <Routes>
//     <Route element={<AdminLayout/>}>
//       <Route index element={<Dashboard/>}/>
//       <Route path="doctors/registrations" element={<DoctorRegistrations/>}/>
//       <Route path="doctors/blogs" element={<DoctorBlogs/>}/>
//       <Route path="doctors/:id" element={<DoctorPage/>}/>
//       <Route path="doctors/approved" element={<ApprovedDoctors/>}/>
//       <Route path="doctors/activities" element={<DoctorActivities/>}/>
//       <Route path="doctors/videos" element={<DoctorVideos/>}/>
//       <Route path="doctors/testimonials" element={<DoctorTestimonials/>}/>
//       <Route path="seo" element={<SEO/>}/>
//       <Route path="patients" element={<Patients/>}/>
//       <Route path="appointments" element={<Appointments/>}/>
//       <Route path="quotes" element={<Quotes/>}/>
//       <Route path="second-opinions" element={<SecondOpinions/>}/>
//       <Route path="specialities" element={<Specialities/>}/>
//       <Route path="faqs" element={<FAQs/>}/>
//       <Route path="partners" element={<Partners/>}/>
//       <Route path="testimonials" element={<Testimonials/>}/>
//       <Route path="reports" element={<Reports/>}/>
//       <Route path="notifications" element={<Notifications/>}/>
//       <Route path="settings" element={<Settings/>}/>
//       <Route path="*" element={<Navigate to="/" replace/>}/>
//     </Route>
//   </Routes>;
// }