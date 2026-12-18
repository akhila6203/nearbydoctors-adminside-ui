const list = (key, label, cols = [["text", label]]) => ({ key, label, type: "list", cols });

export const TABS = [
  { id: "basic", label: "Basic", fields: [{ key: "name", label: "Full name" }, { key: "gender", label: "Gender", type: "gender" }, { key: "speciality", label: "Speciality", type: "speciality" }, { key: "registrationNo", label: "Registration number" }, { key: "email", label: "Email", type: "email" }, { key: "phone", label: "Mobile", type: "tel" }, { key: "dob", label: "Date of birth", type: "date" }, { key: "website", label: "Website", type: "url" }, { key: "modes", label: "Available for", type: "modes" }, list("languages", "Language")] },
  { id: "about", label: "About & services", fields: [{ key: "about", label: "About", type: "textarea" }, list("services", "Service"), list("expertise", "Field of expertise")] },
  { id: "career", label: "Qualifications", fields: [list("qualifications", "Qualification"), { key: "experience", label: "Total experience (years)", type: "number" }, list("experienceList", "Experience")] },
  { id: "clinic", label: "Clinic", fields: [{ key: "clinic", label: "Clinic / hospital" }, { key: "altPhone", label: "Clinic contact number", type: "tel" }, { key: "area", label: "Area" }, { key: "city", label: "City" }, { key: "state", label: "State" }, { key: "pincode", label: "Pin code" }, { key: "landmark", label: "Landmark" }, { key: "fee", label: "Fee (₹)", type: "number" }, { key: "address", label: "Address", type: "textarea" }, { key: "timings", label: "Timings" }, { key: "lat", label: "Latitude", type: "number" }, { key: "lng", label: "Longitude", type: "number" }] },
  { id: "awards", label: "Research & awards", fields: [list("research", "Research / publication"), list("memberships", "Certification / membership"), list("awards", "Award")] },
  { id: "videos", label: "Videos", fields: [list("videos", "Video", [["title", "Video name"], ["url", "YouTube link"]])] },
  { id: "testimonials", label: "Testimonials", fields: [list("testimonials", "Testimonial", [["name", "Patient name or initials"], ["text", "What they said"]])] },
  { id: "more", label: "More", fields: [list("custom", "Section", [["title", "Heading"], ["text", "Details"]])] },
];
export const REQUIRED = ["name", "speciality", "clinic", "city", "phone", "email"];
