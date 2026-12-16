import { CalendarCheck, Clock, Phone, Search } from "lucide-react";
import { HOSPITAL } from "@/utils/constants";

const steps = [
  { icon: Search, tone: "bg-teal-100 text-teal-600", title: "Search doctors", text: "Browse doctors by speciality and see who is in today." },
  { icon: Clock, tone: "bg-indigo-100 text-indigo-600", title: "Pick a time", text: "Choose a free time slot with your doctor." },
  { icon: CalendarCheck, tone: "bg-orange-100 text-orange-600", title: "Book appointment", text: "If the doctor is available, your appointment is fixed at once." },
  { icon: Phone, tone: "bg-red-100 text-red-600", title: "Emergency", text: `Call ${HOSPITAL.emergency} any time for urgent help.` },
];

export default function StepsBand() {
  return (
    <section className="rounded-3xl bg-primary p-6 text-white md:p-8">
      <div className="mb-6 max-w-lg">
        <h2 className="text-2xl font-bold">Easy steps to get your solution</h2>
        <p className="mt-1 text-sm text-blue-100">Make an appointment with our doctors for the same day.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {steps.map(({ icon: Icon, tone, title, text }) => (
          <div key={title} className="rounded-2xl bg-white p-5 text-gray-900 shadow-card">
            <span className={`inline-flex rounded-xl p-3 ${tone}`}><Icon size={22} /></span>
            <h3 className="mt-3 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-gray-500">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
