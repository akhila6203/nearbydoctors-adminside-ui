const docs = [["Ananya Rao", "Cardiology", "approved"], ["Vikram Shah", "Orthopedics", "approved"], ["Meera Iyer", "Dermatology", "pending"], ["Arjun Reddy", "Neurology", "pending"]];
const pats = ["Ravi Kumar", "Sneha Patel", "Imran Ali", "Lakshmi Devi"];
const users = [
  ...docs.map(([n, speciality, approval], i) => ({ id: "demo_d" + i, role: "doctor", name: "Dr. " + n, city: ["Hyderabad", "Warangal"][i % 2], email: `doctor${i}@demo.com`, speciality, approval, createdAt: "2026-12-1" + (i + 1) + "T10:00:00", gender: "Female", registrationNo: "TS-10" + i, qualification: "MBBS, MD", fee: 500, timings: "Mon-Sat 10am-6pm", about: "Experienced specialist.", clinic: speciality + " Care Clinic", experience: 6 + i, extra: { blogs: [{ title: speciality + " health tips", status: "Active" }], videos: [{ title: speciality + " explained", url: "https://youtube.com" }], testimonials: [{ name: pats[i], message: "Very helpful consultation." }] } })),
  ...pats.map((name, i) => ({ id: "demo_p" + i, role: "patient", name, email: `patient${i}@demo.com`, phone: "90000000" + (10 + i), city: "Hyderabad", age: 30 + i, createdAt: "2026-11-2" + i + "T09:00:00" })),
];
const names = [...pats, "Akhila", "Ashok", "Aruna", "Akhila"];
const requests = (type) => names.map((patientName, i) => ({ id: type + i, ref: type.toUpperCase() + (100 + i), userId: "demo_p" + (i % 4), doctorId: "demo_d" + (i < 4 ? i : 0), patientName, name: patientName, phone: "90000000" + (10 + (i % 4)), age: 28 + i, doctorName: "Dr. " + docs[i < 4 ? i : 0][0], date: "2026-12-" + String(6 + i * 2).padStart(2, "0"), time: "10:30", mode: i % 2 ? "clinic" : "online", reason: "Consultation", symptoms: "Chest pain and tiredness for two weeks", files: [{ name: "report-" + i + ".pdf", size: 120000 }], createdAt: "2026-12-" + String(6 + i * 2).padStart(2, "0") + "T10:00:00", cancelled: i === 2, stage: i === 3 ? "pending" : i > 5 ? "completed" : "fixed", status: ["Completed", "Upcoming", "Cancelled", "Pending", "Upcoming", "Completed", "Pending", "Upcoming"][i] }));
const data = {
  nd_users: users,
  nd_blogs: docs.map(([n, s], i) => ({ id: "b" + i, doctorId: "demo_d" + i, title: s + " health tips", createdAt: "2026-12-0" + (i + 2) + "T10:00:00", status: ["Published", "Pending", "Pending", "Published"][i] })),
  nd_appointments: requests("apt"),
  nd_quote_requests: requests("quote"),
  nd_second_opinions: requests("op"),
  nd_specialists: docs.map(([n, name], i) => ({ id: "s" + i, name, doctors: "Dr. " + n, status: i === 3 ? "Inactive" : "Active" })),
  nd_faqs: [{ id: "f1", question: "How do I book an appointment?", answer: "Choose a doctor, pick a time and confirm.", status: "Active" }, { id: "f2", question: "Are doctors verified?", answer: "Admin reviews every registration.", status: "Active" }],
  nd_testimonials: pats.map((name, i) => ({ id: "t" + i, name, location: "Hyderabad", rating: "5", message: "Easy to find the right doctor.", status: i === 2 ? "Inactive" : "Active" })),
  nd_partners: ["Apollo Demo", "CarePlus Demo", "MediLab Demo"].map((name, i) => ({ id: "pt" + i, name, url: "https://example.com", status: "Active" })),
  nd_seo: ["Home", "About", "Doctors"].map((page) => ({ id: "seo" + page, page, metaTitle: page + " | NearBy Doctors", metaDescription: page + " page of NearBy Doctors." })),
};
export default function seed() {
  try {
    for (const [k, v] of Object.entries(data)) if ( !localStorage.getItem("nd_seeded_v6")) localStorage.setItem(k, JSON.stringify(v));
    localStorage.setItem("nd_seeded_v6", "1");
  } catch { /* storage blocked */ }
}



















// const docs = [["Ananya Rao", "Cardiology", "approved"], ["Vikram Shah", "Orthopedics", "approved"], ["Meera Iyer", "Dermatology", "pending"], ["Arjun Reddy", "Neurology", "pending"]];
// const pats = ["Ravi Kumar", "Sneha Patel", "Imran Ali", "Lakshmi Devi"];
// const users = [
//   ...docs.map(([n, speciality, approval], i) => ({ id: "demo_d" + i, role: "doctor", name: "Dr. " + n, email: `doctor${i}@demo.com`, speciality, approval, city: "Hyderabad", clinic: speciality + " Care Clinic", experience: 6 + i, extra: { blogs: [{ title: speciality + " health tips", status: "Active" }], videos: [{ title: speciality + " explained", url: "https://youtube.com" }], testimonials: [{ name: pats[i], message: "Very helpful consultation." }] } })),
//   ...pats.map((name, i) => ({ id: "demo_p" + i, role: "patient", name, email: `patient${i}@demo.com`, phone: "90000000" + (10 + i), city: "Hyderabad" })),
// ];
// const requests = (type) => pats.map((patientName, i) => ({ id: type + i, userId: "demo_p" + i, doctorId: "demo_d" + i, patientName, doctorName: "Dr. " + docs[i][0], date: "2026-12-" + (18 + i), status: i % 2 ? "Confirmed" : "Pending" }));
// const data = {
//   nd_users: users,
//   nd_appointments: requests("apt"),
//   nd_quote_requests: requests("quote"),
//   nd_second_opinions: requests("op"),
//   nd_specialists: docs.map(([n, name], i) => ({ id: "s" + i, name, doctors: "Dr. " + n, status: i === 3 ? "Inactive" : "Active" })),
//   nd_faqs: [{ id: "f1", question: "How do I book an appointment?", answer: "Choose a doctor, pick a time and confirm.", status: "Active" }, { id: "f2", question: "Are doctors verified?", answer: "Admin reviews every registration.", status: "Active" }],
//   nd_testimonials: pats.map((name, i) => ({ id: "t" + i, name, location: "Hyderabad", rating: "5", message: "Easy to find the right doctor.", status: i === 2 ? "Inactive" : "Active" })),
//   nd_partners: ["Apollo Demo", "CarePlus Demo", "MediLab Demo"].map((name, i) => ({ id: "pt" + i, name, url: "https://example.com", status: "Active" })),
//   nd_seo: ["Home", "About", "Doctors"].map((page) => ({ id: "seo" + page, page, metaTitle: page + " | NearBy Doctors", metaDescription: page + " page of NearBy Doctors." })),
// };
// export default function seed() {
//   try {
//     for (const [k, v] of Object.entries(data)) if (!(JSON.parse(localStorage.getItem(k)) || []).length && !localStorage.getItem("nd_seeded")) localStorage.setItem(k, JSON.stringify(v));
//     localStorage.setItem("nd_seeded", "1");
//   } catch { /* storage blocked */ }
// }
