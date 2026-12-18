import { useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

const CSS = `
@keyframes nd-up { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@keyframes nd-wave { to { transform: translateX(-50%); } }
@keyframes nd-line { to { stroke-dashoffset: 0; } }
.nd-form > * { animation: nd-up .9s ease both; }
.nd-form > :nth-child(1) { animation-delay: .2s; }
.nd-form > :nth-child(2) { animation-delay: .7s; }
.nd-form > :nth-child(3) { animation-delay: 1.2s; }
.nd-form > :nth-child(4) { animation-delay: 1.7s; }
.nd-form > :nth-child(5) { animation-delay: 2.2s; }
.nd-form > :nth-child(6) { animation-delay: 2.7s; }
.nd-wave { width: 200%; animation: nd-wave 14s linear infinite; }
.nd-line { stroke-dasharray: 2600; stroke-dashoffset: 2600; animation: nd-line 4s .5s ease forwards; }
@media (prefers-reduced-motion: reduce) {
  .nd-form > *, .nd-wave { animation: none; }
  .nd-line { animation: none; stroke-dashoffset: 0; }
}
`;

const FEATURES = [
  [ShieldCheck, "Verified doctors", "Approve registrations"],
  [CalendarCheck, "Appointments", "Track every booking"],
  [Stethoscope, "Specialities", "Assign doctors"],
  [MapPin, "Nearby care", "Manage your website"],
];

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    if (
      form.email.trim() !== "admin@nearbydoctors.com" ||
      form.password !== "Admin@123"
    ) {
      setError("Wrong email or password. Please try again.");
      return;
    }
    localStorage.setItem("nd_admin_session", "true");
    window.history.replaceState(null, "", "/admin/");
    onLogin();
  };

  const input =
    "w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3.5 pl-12 pr-12 text-base outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10";
  const icon = "absolute left-4 top-1/2 -translate-y-1/2 text-slate-400";

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-[#001a3d] p-4 sm:p-8">
      <style>{CSS}</style>

      {/* background glow and dots */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-medical/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 h-[34rem] w-[34rem] rounded-full bg-brand/45 blur-3xl" />
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="nd-dots"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1.5" fill="white" fillOpacity=".12" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#nd-dots)" />
      </svg>

      {/* wave and heartbeat line */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 overflow-hidden"
        aria-hidden="true"
      >
        <svg
          className="nd-wave absolute bottom-0 h-32"
          viewBox="0 0 2400 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0 60Q300 0 600 60T1200 60T1800 60T2400 60V120H0Z"
            fill="white"
            fillOpacity=".12"
          />
          <path
            d="M0 80Q300 40 600 80T1200 80T1800 80T2400 80V120H0Z"
            fill="white"
            fillOpacity=".1"
          />
        </svg>
        <svg
          className="absolute inset-x-0 bottom-6 h-28 w-full"
          viewBox="0 0 1200 160"
          preserveAspectRatio="none"
        >
          <path
            className="nd-line"
            d="M0 90H300l30-50 40 100 35-70 25 20H760l30-60 45 120 35-60H1200"
            fill="none"
            stroke="white"
            strokeOpacity=".45"
            strokeWidth="3"
          />
        </svg>
      </div>

      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_100px_rgba(0,0,0,0.45)] ring-1 ring-white/30 lg:grid-cols-[1.15fr_1fr]">
        {/* left: project details */}
        <section className="relative hidden flex-col justify-center gap-9 overflow-hidden bg-gradient-to-br from-navy via-medical to-brand p-12 text-white lg:flex">
          {/* <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full border-[44px] border-white/[0.07]" /> */}

          <div className="relative">
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
              Healthcare near you, managed in one place
            </h2>
            <p className="mt-4 text-base leading-7 text-blue-100">
              NearBy Doctors helps patients find doctors, book appointments and
              request treatment quotes. Manage it all from this dashboard.
            </p>
          </div>

          <div className="relative grid auto-rows-fr grid-cols-2 gap-4">
            {FEATURES.map(([Icon, title, text]) => (
              <div
                key={title}
                className="flex flex-col items-center rounded-2xl border border-white/15 bg-white/10 px-3 py-5 text-center backdrop-blur transition hover:-translate-y-1 hover:bg-white/20"
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-medical shadow-lg">
                  <Icon size={24} />
                </span>
                <p className="mt-3 text-base font-bold">{title}</p>
                <p className="mt-0.5 text-sm text-blue-100">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* right: login form */}
        <section className="flex items-center p-6 py-10 sm:p-12">
          <form
            onSubmit={submit}
            className="nd-form mx-auto w-full max-w-sm space-y-5"
          >
            <div className="text-center">
              <img
                src={import.meta.env.BASE_URL + "logo.png"}
                alt="NearBy Doctors"
                className="mx-auto h-24 max-w-full object-contain"
              />
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-navy">
                Welcome back
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Sign in to your admin account
              </p>
            </div>

            <label className="block text-sm font-semibold text-navy">
              Email address
              <span className="relative mt-2 block">
                <Mail size={20} className={icon} />
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={change}
                  className={input}
                />
              </span>
            </label>

            <label className="block text-sm font-semibold text-navy">
              Password
              <span className="relative mt-2 block">
                <Lock size={20} className={icon} />
                <input
                  name="password"
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={change}
                  className={input}
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
                >
                  {show ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </span>
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-[#E64B36]"
              >
                {error}
              </p>
            )}

            <button className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-navy via-medical to-brand py-4 text-base font-bold text-white shadow-lg shadow-medical/30 transition hover:shadow-xl hover:brightness-110">
              Login to dashboard
              <ArrowRight
                size={19}
                className="transition group-hover:translate-x-1"
              />
            </button>

            <p className="flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-400">
              <ShieldCheck size={16} className="text-brand" /> Authorised admins
              only
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
