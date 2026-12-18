const page = (title, text) => `<h1>${title}</h1><p><b>Last updated:</b> December 2026</p><p>${text}</p><h2>1. Overview</h2><p>Write the first section here.</p><ul><li>Point one</li><li>Point two</li></ul>`;

export const LEGAL_TABS = [
  { name: "Privacy Policy", path: "/privacy", html: page("Privacy Policy", "This policy explains how NearBy Doctors collects, uses and protects your information.") },
  { name: "Terms & Conditions", path: "/terms", html: page("Terms & Conditions", "These terms apply to your use of the NearBy Doctors website and services.") },
  { name: "Medical Disclaimer", path: "/medical-disclaimer", html: page("Medical Disclaimer", "Information on this website is not a substitute for professional medical advice.") },
  { name: "Help & Support Center", path: "/help", html: page("Help & Support Center", "Find answers and contact our support team here.") },
  { name: "Developers & Technical Integrations", path: "/developers", html: page("Developers & Technical Integrations", "Technical documentation and integration details for developers.") },
];
