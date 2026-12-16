import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CalendarCheck, FileText, Mail, MapPin, Phone, Pill, Stethoscope, Wallet } from "lucide-react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import Footer from "@/components/layout/Footer";
import Avatar from "@/components/common/Avatar";
import publicService from "@/services/publicService";
import { HOSPITAL } from "@/utils/constants";

const services = [
  { icon: Stethoscope, title: "Doctor consultations", text: "Consult specialists across departments." },
  { icon: CalendarCheck, title: "Same-day appointments", text: "Pick a free time slot with an available doctor and your visit is fixed at once." },
  { icon: FileText, title: "Digital prescriptions", text: "Your prescriptions are saved to your account and available any time." },
  { icon: Pill, title: "Pharmacy", text: "In-house pharmacy with stock managed by our pharmacy team." },
  { icon: Wallet, title: "Billing", text: "Clear consultation bills handled by our finance desk." },
  { icon: Phone, title: "Emergency help", text: `Call ${HOSPITAL.emergency} any time for urgent help.` },
];

function Section({ id, title, subtitle, children, tone = "bg-white" }) {
  return (
    <section id={id} className={`scroll-mt-4 ${tone}`}>
      <div className="mx-auto max-w-6xl px-6 py-14">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2 max-w-2xl text-gray-600">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

function DoctorsGrid() {
  const [doctors, setDoctors] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    publicService
      .getDoctors()
      .then(setDoctors)
      .catch(() => setFailed(true));
  }, []);

  if (failed)
    return (
      <p className="rounded-2xl bg-primary-soft p-6 text-gray-700">
        Our doctor list could not be loaded right now. Please <Link to="/login" className="font-medium text-primary">log in</Link> to see doctors and book an appointment.
      </p>
    );
  if (doctors === null) return <p className="text-gray-400">Loading doctors...</p>;
  if (doctors.length === 0)
    return <p className="rounded-2xl bg-primary-soft p-6 text-gray-700">Our doctors will be listed here soon.</p>;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {doctors.map((d, i) => (
        <div key={`${d.name}-${i}`} className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
          <Avatar name={d.name} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{d.name}</p>
            <p className="text-sm text-primary">{d.specialization}</p>
            {d.qualification && <p className="text-sm text-gray-500">{d.qualification}</p>}
            <p className="mt-1 text-xs text-gray-400">{d.experience} years of experience</p>
            <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${d.availableToday ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
              {d.availableToday ? "Available today" : "Not available today"}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const { hash } = useLocation();

  // Opening /#services (from another page or a shared link) scrolls to that section
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return undefined;
    }
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar />

      <main className="flex-1">
        <section id="home" className="bg-gradient-to-r from-white via-white to-primary-soft">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 lg:grid-cols-2">
            <div>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 md:text-5xl">
                Your hospital, all in one place
              </h1>
              <p className="mt-4 max-w-md text-gray-600">
                Patients book doctors and view prescriptions. Doctors run their day.
                Staff manage finance, pharmacy and attendance.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/login" className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-dark">Login</Link>
                <Link to="/register" className="rounded-lg border border-primary px-6 py-3 text-sm font-medium text-primary hover:bg-primary-soft">Create patient account</Link>
              </div>
            </div>

            <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-7 shadow-xl">
              <p className="text-sm font-medium text-gray-500">Need urgent help?</p>
              <a href={`tel:${HOSPITAL.emergencyTel}`} className="mt-1 block text-3xl font-bold text-primary">{HOSPITAL.emergency}</a>
              <p className="mt-2 text-sm text-gray-500">Call our emergency helpline any time.</p>
            </div>
          </div>
        </section>

        <Section id="services" title="Our services" subtitle="Everything you need for a visit, from booking to prescription." tone="bg-white">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-gray-100 p-5 shadow-card">
                <span className="inline-flex rounded-xl bg-primary-soft p-3 text-primary"><Icon size={22} /></span>
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-gray-500">{text}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="doctors" title="Our doctors" subtitle="Log in to book a time with an available doctor." tone="bg-primary-soft/50">
          <DoctorsGrid />
        </Section>

        <Section id="contact" title="Contact us" tone="bg-white">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <a href={`tel:${HOSPITAL.emergencyTel}`} className="flex items-start gap-3 rounded-2xl border border-gray-100 p-5 shadow-card">
              <span className="rounded-xl bg-red-100 p-3 text-red-600"><Phone size={20} /></span>
              <span>
                <span className="block text-sm text-gray-500">Emergency helpline</span>
                <span className="block text-lg font-semibold">{HOSPITAL.emergency}</span>
              </span>
            </a>
            {HOSPITAL.email && (
              <a href={`mailto:${HOSPITAL.email}`} className="flex items-start gap-3 rounded-2xl border border-gray-100 p-5 shadow-card">
                <span className="rounded-xl bg-primary-soft p-3 text-primary"><Mail size={20} /></span>
                <span>
                  <span className="block text-sm text-gray-500">Email</span>
                  <span className="block font-semibold">{HOSPITAL.email}</span>
                </span>
              </a>
            )}
            {HOSPITAL.address && (
              <div className="flex items-start gap-3 rounded-2xl border border-gray-100 p-5 shadow-card">
                <span className="rounded-xl bg-primary-soft p-3 text-primary"><MapPin size={20} /></span>
                <span>
                  <span className="block text-sm text-gray-500">Address</span>
                  <span className="block font-semibold">{HOSPITAL.address}</span>
                </span>
              </div>
            )}
            <div className="rounded-2xl border border-gray-100 p-5 shadow-card">
              <p className="font-semibold">Book online</p>
              <p className="mt-1 text-sm text-gray-500">Create an account to book same-day appointments and see your prescriptions.</p>
              <div className="mt-3 flex gap-3 text-sm font-medium">
                <Link to="/register" className="text-primary hover:underline">Create account</Link>
                <Link to="/login" className="text-primary hover:underline">Login</Link>
              </div>
            </div>
          </div>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
