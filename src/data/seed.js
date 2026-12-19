const docs = [["Ananya Rao", "Cardiology", "approved"], ["Vikram Shah", "Orthopedics", "approved"], ["Meera Iyer", "Dermatology", "pending"], ["Arjun Reddy", "Neurology", "pending"]];
const pats = ["Ravi Kumar", "Sneha Patel", "Imran Ali", "Lakshmi Devi"];
const users = [
  ...docs.map(([n, speciality, approval], i) => ({ id: "demo_d" + i, role: "doctor", name: "Dr. " + n, city: ["Hyderabad", "Warangal"][i % 2], email: `doctor${i}@demo.com`, speciality, approval, createdAt: "2026-12-1" + (i + 1) + "T10:00:00", gender: "Female", registrationNo: "TS-10" + i, qualification: "MBBS, MD", fee: 500, timings: "Mon-Sat 10am-6pm", about: "Experienced specialist.", clinic: speciality + " Care Clinic", experience: 6 + i, extra: { blogs: [{ title: speciality + " health tips", status: "Active" }], videos: [{ title: speciality + " explained", url: "https://youtube.com" }], testimonials: [{ name: pats[i], message: "Very helpful consultation." }] } })),
  ...pats.map((name, i) => ({ id: "demo_p" + i, role: "patient", name, email: `patient${i}@demo.com`, phone: "90000000" + (10 + i), city: "Hyderabad", age: 30 + i, createdAt: "2026-11-2" + i + "T09:00:00" })),
];
// Only approved doctors are on the public site, so only they can receive requests.
const dIdx = (i) => (i === 7 ? 0 : i % 2);
const stateFor = (type, i) => type === "apt" ? { cancelled: false, stage: ["completed", "fixed", "rejected", "pending", "completed", "completed", "pending", "fixed"][i], status: ["Completed", "Fixed", "Rejected", "Pending", "Completed", "Completed", "Pending", "Fixed"][i], doctorNote: i === 2 ? "Slot not available, please rebook." : "", timeline: [], visits: i === 4 ? [{ date: "2025-11-18", slot: "09:00 AM", mode: "clinic", outcome: "Visit completed", note: "Prescribed medicines. Review after 2 weeks." }] : [] } : { status: type === "quote" ? ["awaiting", "quoted", "accepted", "declined"][i % 4] : ["Submitted", "Reviewing", "Completed"][i % 3] };
const quoteSeed = () => ["Ravi Kumar", "Sneha Patel", "Imran Ali", "Lakshmi Devi", "Akhila", "Ashok", "Aruna"].map((name, i) => {
  const d = dIdx(i), phone = "90000000" + (10 + (i % 4)), q = { status: ["awaiting", "quoted", "accepted", "accepted", "declined", "accepted", "accepted"][i] };
  if (["quoted", "accepted"].includes(q.status)) Object.assign(q, { amount: 150000 + i * 20000, note: "Includes tests, scans, 3 days hospital stay and 2 weeks recovery follow-up.", breakdown: [{ item: "Tests", amount: 15000 }, { item: "Scans", amount: 20000 }, { item: "Hospital stay", amount: 45000 }, { item: "Surgery / procedure", amount: 60000 }], stay: "3 days", recovery: "2 weeks", quotedAt: "2026-12-1" + i + "T10:00:00", validTill: "2027-01-05T10:00:00" });
  if (i >= 3 && i !== 4) Object.assign(q, { confirmed: true, visitDate: "2026-12-28", visitSlot: "10:30 AM" });
  if (i >= 5) q.completed = true;
  if (i === 6) q.closed = true;
  return { ref: "RQ" + (100 + i), userId: "demo_p" + (i < 4 ? i : 0), patient: { name, phone, email: "patient" + (i % 4) + "@demo.com", city: "Hyderabad" }, items: [["Knee replacement"], ["Cataract surgery"], ["Angiography", "Stent"], ["Hernia repair"], ["Spine MRI"], ["Gallbladder surgery"], ["Thyroid test"]][i],
    doctors: [{ key: "demo_d" + d, name: "Dr. " + docs[d][0], speciality: docs[d][1] }], quotes: { ["demo_d" + d]: q },
    details: { quotationFor: i < 4 ? "Myself" : "Family member", person: { name, age: 40 + i, gender: i % 2 ? "Female" : "Male" }, treatment: { preferredDate: "2027-01-10", urgency: "Within 1 month", hospitalPreference: "Any" }, current: { onTreatment: "Yes", doctorOrHospital: "City Hospital", since: "6 months", medicines: ["Aspirin", "Metformin"], pastSurgeries: "Appendix removal (2015)" }, health: { diabetes: "Yes", bloodPressure: "No", allergies: "None" }, vitals: { height: "170", weight: "78", bmi: "27", systolic: "130", diastolic: "85", pulse: "76", sugar: "110", sugarType: "Fasting", spo2: "98", temp: "98.4 F" }, other: { notes: "Prefer a morning slot", contactTime: "Evening" } },
    date: "2027-01-10", notes: "Prefer a morning slot", files: [{ name: "mri-report.pdf", size: 240000 }, { name: "blood-test.pdf", size: 90000 }], cancelled: false, createdAt: "2026-12-1" + i + "T09:00:00" };
});
const opinionSeed = () => ["Ravi Kumar", "Sneha Patel", "Imran Ali", "Lakshmi Devi", "Akhila", "Ashok"].map((name, i) => {
  const mode = ["Written report", "Video discussion", "Written report", "Video discussion", "Written report", "Phone call"][i];
  return { ref: "SO" + (100 + i), userId: "demo_p" + (i < 4 ? i : 0), service: docs[dIdx(i)][1], name, age: 35 + i, gender: i % 2 ? "Female" : "Male", phone: "90000000" + (10 + (i % 4)), email: "patient" + (i % 4) + "@demo.com", condition: "Advised surgery for a slipped disc", question: "Is surgery really required? Are there other options?", language: "English", mode, doctorId: "demo_d" + dIdx(i), doctorName: "Dr. " + docs[dIdx(i)][0], files: [{ name: "mri-spine.pdf", size: 310000 }], status: ["Submitted", "Quoted", "Accepted", "Scheduled", "Completed", "Closed"][i], createdAt: "2026-12-0" + (i + 1) + "T11:00:00",
    ...(i >= 1 ? { quote: { status: i === 1 ? "quoted" : "accepted", amount: 2500 + i * 500, note: "Review of all records and a detailed opinion.", includes: ["Review of all records", mode === "Written report" ? "Written report" : "Video / phone discussion"], days: 3, quotedAt: "2026-12-0" + (i + 2) + "T10:00:00" } } : {}),
    ...(i === 3 ? { schedule: { date: "2026-12-22", slot: "05:00 PM", note: "Video link will be shared on WhatsApp" } } : {}),
    ...(i >= 4 ? { opinion: { verdict: "Partly agree", recommendation: "Try physiotherapy and medicines for 6 weeks before deciding on surgery.", report: "MRI shows a mild disc bulge without nerve damage.", nextSteps: "Review after 6 weeks", givenAt: "2026-12-1" + i + "T12:00:00" } } : {}) };
});
const names = [...pats, "Akhila", "Ashok", "Aruna", "Akhila"];
const requests = (type) => names.map((patientName, i) => ({ id: type + i, ref: type.toUpperCase() + (100 + i), userId: "demo_p" + (i < 4 ? i : 0), doctorId: "demo_d" + dIdx(i), patientName, name: patientName, phone: "90000000" + (10 + (i % 4)), age: 28 + i, doctorName: "Dr. " + docs[dIdx(i)][0], date: i === 4 ? "2025-11-18" : "2026-12-" + String(6 + i * 2).padStart(2, "0"), slot: ["09:00 AM", "10:30 AM", "04:00 PM"][i % 3], consultFor: i < 4 ? "Myself" : "Family member", connect: "WhatsApp video", mode: i % 2 ? "in-person" : "video", type: i % 2 ? "Clinic visit" : "Video consultation", doctor: "demo_d" + dIdx(i), email: "patient" + (i % 4) + "@demo.com", city: "Hyderabad", reason: "Consultation", symptoms: "Chest pain and tiredness for two weeks", files: [{ name: "report-" + i + ".pdf", size: 120000 }], createdAt: "2026-12-" + String(6 + i * 2).padStart(2, "0") + "T10:00:00", ...stateFor(type, i) }));
const data = {
  nd_users: users,
  nd_blogs: docs.filter(([, , a]) => a === "approved").map(([n, s], i) => ({ id: "b" + i, doctorId: "demo_d" + i, title: s + " health tips", createdAt: "2026-12-0" + (i + 2) + "T10:00:00", status: ["Published", "Pending"][i] })),
  nd_appointments: requests("apt"),
  nd_quote_requests: quoteSeed(),
  nd_second_opinions: opinionSeed(),
  nd_specialists: docs.map(([n, name], i) => ({ id: "s" + i, name, doctors: "Dr. " + n, status: i === 3 ? "Inactive" : "Active" })),
  nd_faqs: [{ id: "f1", question: "How do I book an appointment?", answer: "Choose a doctor, pick a time and confirm.", status: "Active" }, { id: "f2", question: "Are doctors verified?", answer: "Admin reviews every registration.", status: "Active" }],
  nd_testimonials: pats.map((name, i) => ({ id: "t" + i, name, location: "Hyderabad", rating: "5", message: "Easy to find the right doctor.", status: i === 2 ? "Inactive" : "Active" })),
  nd_partners: ["Apollo Demo", "CarePlus Demo", "MediLab Demo"].map((name, i) => ({ id: "pt" + i, name, url: "https://example.com", status: "Active" })),
  nd_seo: ["Home", "About", "Doctors"].map((page) => ({ id: "seo" + page, page, metaTitle: page + " | NearBy Doctors", metaDescription: page + " page of NearBy Doctors." })),
};
export default function seed() {
  try {
    for (const [k, v] of Object.entries(data)) if ( !localStorage.getItem("nd_seeded_v12")) localStorage.setItem(k, JSON.stringify(v));
    localStorage.setItem("nd_seeded_v8", "1");
  } catch { /* storage blocked */ }
}










// const docs = [["Ananya Rao", "Cardiology", "approved"], ["Vikram Shah", "Orthopedics", "approved"], ["Meera Iyer", "Dermatology", "pending"], ["Arjun Reddy", "Neurology", "pending"]];
// const pats = ["Ravi Kumar", "Sneha Patel", "Imran Ali", "Lakshmi Devi"];
// const users = [
//   ...docs.map(([n, speciality, approval], i) => ({ id: "demo_d" + i, role: "doctor", name: "Dr. " + n, city: ["Hyderabad", "Warangal"][i % 2], email: `doctor${i}@demo.com`, speciality, approval, createdAt: "2026-12-1" + (i + 1) + "T10:00:00", gender: "Female", registrationNo: "TS-10" + i, qualification: "MBBS, MD", fee: 500, timings: "Mon-Sat 10am-6pm", about: "Experienced specialist.", clinic: speciality + " Care Clinic", experience: 6 + i, extra: { blogs: [{ title: speciality + " health tips", status: "Active" }], videos: [{ title: speciality + " explained", url: "https://youtube.com" }], testimonials: [{ name: pats[i], message: "Very helpful consultation." }] } })),
//   ...pats.map((name, i) => ({ id: "demo_p" + i, role: "patient", name, email: `patient${i}@demo.com`, phone: "90000000" + (10 + i), city: "Hyderabad", age: 30 + i, createdAt: "2026-11-2" + i + "T09:00:00" })),
// ];
// const stateFor = (type, i) => type === "apt" ? { cancelled: false, stage: ["completed", "fixed", "rejected", "pending", "completed", "completed", "pending", "fixed"][i], status: ["Completed", "Fixed", "Rejected", "Pending", "Completed", "Completed", "Pending", "Fixed"][i], doctorNote: i === 2 ? "Slot not available, please rebook." : "", timeline: [], visits: i === 4 ? [{ date: "2025-11-18", slot: "09:00 AM", mode: "clinic", outcome: "Visit completed", note: "Prescribed medicines. Review after 2 weeks." }] : [] } : { status: type === "quote" ? ["awaiting", "quoted", "accepted", "declined"][i % 4] : ["Submitted", "Reviewing", "Completed"][i % 3] };
// const quoteSeed = () => ["Ravi Kumar", "Sneha Patel", "Imran Ali", "Lakshmi Devi", "Akhila", "Ashok", "Aruna"].map((name, i) => {
//   const d = i % 4, phone = "90000000" + (10 + (i % 4)), q = { status: ["awaiting", "quoted", "accepted", "accepted", "declined", "accepted", "accepted"][i] };
//   if (["quoted", "accepted"].includes(q.status)) Object.assign(q, { amount: 150000 + i * 20000, note: "Includes tests, scans, 3 days hospital stay and 2 weeks recovery follow-up.", breakdown: [{ item: "Tests", amount: 15000 }, { item: "Scans", amount: 20000 }, { item: "Hospital stay", amount: 45000 }, { item: "Surgery / procedure", amount: 60000 }], stay: "3 days", recovery: "2 weeks", quotedAt: "2026-12-1" + i + "T10:00:00", validTill: "2027-01-05T10:00:00" });
//   if (i >= 3 && i !== 4) Object.assign(q, { confirmed: true, visitDate: "2026-12-28", visitSlot: "10:30 AM" });
//   if (i >= 5) q.completed = true;
//   if (i === 6) q.closed = true;
//   return { ref: "RQ" + (100 + i), userId: "demo_p" + (i < 4 ? i : 0), patient: { name, phone, email: "patient" + (i % 4) + "@demo.com", city: "Hyderabad" }, items: [["Knee replacement"], ["Cataract surgery"], ["Angiography", "Stent"], ["Hernia repair"], ["Spine MRI"], ["Gallbladder surgery"], ["Thyroid test"]][i],
//     doctors: [{ key: "demo_d" + d, name: "Dr. " + docs[d][0], speciality: docs[d][1] }], quotes: { ["demo_d" + d]: q },
//     details: { quotationFor: i < 4 ? "Myself" : "Family member", person: { name, age: 40 + i, gender: i % 2 ? "Female" : "Male" }, treatment: { preferredDate: "2027-01-10", urgency: "Within 1 month", hospitalPreference: "Any" }, current: { onTreatment: "Yes", doctorOrHospital: "City Hospital", since: "6 months", medicines: ["Aspirin", "Metformin"], pastSurgeries: "Appendix removal (2015)" }, health: { diabetes: "Yes", bloodPressure: "No", allergies: "None" }, vitals: { height: "170", weight: "78", bmi: "27", systolic: "130", diastolic: "85", pulse: "76", sugar: "110", sugarType: "Fasting", spo2: "98", temp: "98.4 F" }, other: { notes: "Prefer a morning slot", contactTime: "Evening" } },
//     date: "2027-01-10", notes: "Prefer a morning slot", files: [{ name: "mri-report.pdf", size: 240000 }, { name: "blood-test.pdf", size: 90000 }], cancelled: false, createdAt: "2026-12-1" + i + "T09:00:00" };
// });
// const opinionSeed = () => ["Ravi Kumar", "Sneha Patel", "Imran Ali", "Lakshmi Devi", "Akhila", "Ashok"].map((name, i) => {
//   const mode = ["Written report", "Video discussion", "Written report", "Video discussion", "Written report", "Phone call"][i];
//   return { ref: "SO" + (100 + i), userId: "demo_p" + (i < 4 ? i : 0), service: docs[i % 4][1], name, age: 35 + i, gender: i % 2 ? "Female" : "Male", phone: "90000000" + (10 + (i % 4)), email: "patient" + (i % 4) + "@demo.com", condition: "Advised surgery for a slipped disc", question: "Is surgery really required? Are there other options?", language: "English", mode, doctorId: "demo_d" + (i % 4), doctorName: "Dr. " + docs[i % 4][0], files: [{ name: "mri-spine.pdf", size: 310000 }], status: ["Submitted", "Quoted", "Accepted", "Scheduled", "Completed", "Closed"][i], createdAt: "2026-12-0" + (i + 1) + "T11:00:00",
//     ...(i >= 1 ? { quote: { status: i === 1 ? "quoted" : "accepted", amount: 2500 + i * 500, note: "Review of all records and a detailed opinion.", includes: ["Review of all records", mode === "Written report" ? "Written report" : "Video / phone discussion"], days: 3, quotedAt: "2026-12-0" + (i + 2) + "T10:00:00" } } : {}),
//     ...(i === 3 ? { schedule: { date: "2026-12-22", slot: "05:00 PM", note: "Video link will be shared on WhatsApp" } } : {}),
//     ...(i >= 4 ? { opinion: { verdict: "Partly agree", recommendation: "Try physiotherapy and medicines for 6 weeks before deciding on surgery.", report: "MRI shows a mild disc bulge without nerve damage.", nextSteps: "Review after 6 weeks", givenAt: "2026-12-1" + i + "T12:00:00" } } : {}) };
// });
// const names = [...pats, "Akhila", "Ashok", "Aruna", "Akhila"];
// const requests = (type) => names.map((patientName, i) => ({ id: type + i, ref: type.toUpperCase() + (100 + i), userId: "demo_p" + (i < 4 ? i : 0), doctorId: "demo_d" + (i < 4 ? i : 0), patientName, name: patientName, phone: "90000000" + (10 + (i % 4)), age: 28 + i, doctorName: "Dr. " + docs[i < 4 ? i : 0][0], date: i === 4 ? "2025-11-18" : "2026-12-" + String(6 + i * 2).padStart(2, "0"), slot: ["09:00 AM", "10:30 AM", "04:00 PM"][i % 3], consultFor: i < 4 ? "Myself" : "Family member", connect: "WhatsApp video", mode: i % 2 ? "in-person" : "video", type: i % 2 ? "Clinic visit" : "Video consultation", doctor: "demo_d" + (i < 4 ? i : 0), email: "patient" + (i % 4) + "@demo.com", city: "Hyderabad", reason: "Consultation", symptoms: "Chest pain and tiredness for two weeks", files: [{ name: "report-" + i + ".pdf", size: 120000 }], createdAt: "2026-12-" + String(6 + i * 2).padStart(2, "0") + "T10:00:00", ...stateFor(type, i) }));
// const data = {
//   nd_users: users,
//   nd_blogs: docs.map(([n, s], i) => ({ id: "b" + i, doctorId: "demo_d" + i, title: s + " health tips", createdAt: "2026-12-0" + (i + 2) + "T10:00:00", status: ["Published", "Pending", "Pending", "Published"][i] })),
//   nd_appointments: requests("apt"),
//   nd_quote_requests: quoteSeed(),
//   nd_second_opinions: opinionSeed(),
//   nd_specialists: docs.map(([n, name], i) => ({ id: "s" + i, name, doctors: "Dr. " + n, status: i === 3 ? "Inactive" : "Active" })),
//   nd_faqs: [{ id: "f1", question: "How do I book an appointment?", answer: "Choose a doctor, pick a time and confirm.", status: "Active" }, { id: "f2", question: "Are doctors verified?", answer: "Admin reviews every registration.", status: "Active" }],
//   nd_testimonials: pats.map((name, i) => ({ id: "t" + i, name, location: "Hyderabad", rating: "5", message: "Easy to find the right doctor.", status: i === 2 ? "Inactive" : "Active" })),
//   nd_partners: ["Apollo Demo", "CarePlus Demo", "MediLab Demo"].map((name, i) => ({ id: "pt" + i, name, url: "https://example.com", status: "Active" })),
//   nd_seo: ["Home", "About", "Doctors"].map((page) => ({ id: "seo" + page, page, metaTitle: page + " | NearBy Doctors", metaDescription: page + " page of NearBy Doctors." })),
// };
// export default function seed() {
//   try {
//     for (const [k, v] of Object.entries(data)) if ( !localStorage.getItem("nd_seeded_v11")) localStorage.setItem(k, JSON.stringify(v));
//     localStorage.setItem("nd_seeded_v8", "1");
//   } catch { /* storage blocked */ }
// }



