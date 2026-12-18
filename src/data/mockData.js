export const doctors = [
  { id: "DOC-1024", name: "Dr. Ananya Rao", speciality: "Cardiology", city: "Hyderabad", experience: "12 years", submitted: "17 Dec 2026", status: "Pending", email: "ananya.rao@example.com" },
  { id: "DOC-1023", name: "Dr. Kiran Kumar", speciality: "Orthopaedics", city: "Secunderabad", experience: "9 years", submitted: "16 Dec 2026", status: "Pending", email: "kiran.k@example.com" },
  { id: "DOC-1022", name: "Dr. Meera Shah", speciality: "Dermatology", city: "Hyderabad", experience: "7 years", submitted: "15 Dec 2026", status: "Approved", email: "meera.shah@example.com" },
  { id: "DOC-1021", name: "Dr. Rahul Reddy", speciality: "Neurology", city: "Warangal", experience: "15 years", submitted: "14 Dec 2026", status: "Approved", email: "rahul.reddy@example.com" },
  { id: "DOC-1020", name: "Dr. Sneha Iyer", speciality: "Paediatrics", city: "Hyderabad", experience: "6 years", submitted: "13 Dec 2026", status: "Rejected", email: "sneha.iyer@example.com" },
];

export const activities = [
  { doctor: "Dr. Ananya Rao", action: "Submitted profile for approval", type: "Profile", time: "10 min ago", status: "Pending" },
  { doctor: "Dr. Meera Shah", action: "Updated clinic availability", type: "Availability", time: "35 min ago", status: "Completed" },
  { doctor: "Dr. Kiran Kumar", action: "Submitted a new medical blog", type: "Blog", time: "1 hour ago", status: "Review" },
  { doctor: "Dr. Rahul Reddy", action: "Responded to a second opinion", type: "Second opinion", time: "2 hours ago", status: "Completed" },
  { doctor: "Dr. Meera Shah", action: "Updated consultation fee", type: "Profile", time: "Yesterday", status: "Completed" },
];

export const blogs = [
  { title: "Understanding early signs of heart disease", doctor: "Dr. Ananya Rao", speciality: "Cardiology", date: "17 Dec 2026", status: "Under Review" },
  { title: "Simple ways to protect your joint health", doctor: "Dr. Kiran Kumar", speciality: "Orthopaedics", date: "16 Dec 2026", status: "Pending" },
  { title: "A practical guide to healthy skin", doctor: "Dr. Meera Shah", speciality: "Dermatology", date: "14 Dec 2026", status: "Published" },
];

export const patients = [
  { id: "PAT-5012", name: "Ravi Teja", email: "ravi@example.com", phone: "+91 98765 12001", city: "Hyderabad", joined: "12 Dec 2026", status: "Active" },
  { id: "PAT-5011", name: "Priya Sharma", email: "priya@example.com", phone: "+91 98765 12002", city: "Vijayawada", joined: "11 Dec 2026", status: "Active" },
  { id: "PAT-5010", name: "Arjun Reddy", email: "arjun@example.com", phone: "+91 98765 12003", city: "Warangal", joined: "10 Dec 2026", status: "Active" },
];

export const requestRows = {
  appointments: [
    { id: "APT-2081", patient: "Ravi Teja", doctor: "Dr. Meera Shah", service: "Clinic visit", date: "18 Dec 2026", status: "Confirmed" },
    { id: "APT-2080", patient: "Priya Sharma", doctor: "Dr. Rahul Reddy", service: "Video consultation", date: "18 Dec 2026", status: "Pending" },
    { id: "APT-2079", patient: "Arjun Reddy", doctor: "Dr. Kiran Kumar", service: "Clinic visit", date: "17 Dec 2026", status: "Completed" },
  ],
  quotes: [
    { id: "QTE-3108", patient: "Ravi Teja", doctor: "Dr. Kiran Kumar", service: "Knee replacement", date: "17 Dec 2026", status: "In Progress" },
    { id: "QTE-3107", patient: "Priya Sharma", doctor: "Dr. Meera Shah", service: "Skin treatment", date: "16 Dec 2026", status: "Responded" },
    { id: "QTE-3106", patient: "Arjun Reddy", doctor: "Not assigned", service: "MRI scan", date: "15 Dec 2026", status: "New" },
  ],
  opinions: [
    { id: "SOP-4102", patient: "Sujatha Rao", doctor: "Dr. Rahul Reddy", service: "Neurology", date: "17 Dec 2026", status: "In Review" },
    { id: "SOP-4101", patient: "Ravi Teja", doctor: "Dr. Ananya Rao", service: "Cardiology", date: "16 Dec 2026", status: "Submitted" },
  ],
};

export const specialities = ["Cardiology", "Dermatology", "Orthopaedics", "Neurology", "Paediatrics", "Ophthalmology", "Gynaecology", "ENT", "Dentistry", "Urology", "Pulmonology", "Gastroenterology"];
