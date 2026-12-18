/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontSize: { xs: ["15px", "22px"], sm: ["16px", "24px"], base: ["17px", "26px"] },
      colors: {
        navy: "#002757",
        medical: "#0B4A82",
        brand: "#00866A",
        "brand-dark": "#006F59",
        "brand-light": "#EAF7F2",
        ink: "#17324D",
      },
      boxShadow: {
        soft: "0 8px 30px rgba(15, 39, 71, 0.06)",
      },
    },
  },
  plugins: [],
};
