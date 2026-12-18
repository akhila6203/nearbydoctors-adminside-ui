import { get } from "./storage";
export const STORE = { "Doctor approvals": "nd_users", Patients: "nd_users", Appointments: "nd_appointments", "Quote requests": "nd_quote_requests", "Second opinions": "nd_second_opinions" };
export const keyOf = (page) => STORE[page] || "nd_" + page.toLowerCase();
export function load(page) {
  if (/Doctor (blogs|videos|testimonials)/.test(page)) {
    const word = page.split(" ")[1].slice(0, -1);
    return get("nd_users").filter((u) => u.role === "doctor").flatMap((u) =>
      Object.entries(u.extra || {}).filter(([k, v]) => k.toLowerCase().includes(word) && Array.isArray(v))
        .flatMap(([k, v]) => v.map((item, i) => ({ doctor: u.name, ...(typeof item === "object" ? item : { value: item }), _src: [u.id, k, i] }))));
  }
  const rows = get(keyOf(page));
  if (page === "Doctor approvals") return rows.filter((u) => u.role === "doctor");
  if (page === "Patients") return rows.filter((u) => u.role === "patient");
  return rows;
}

