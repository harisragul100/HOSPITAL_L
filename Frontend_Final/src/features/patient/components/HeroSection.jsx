import { ArrowRight, HeartPulse, ShieldCheck, Stethoscope } from "lucide-react";
import Button from "@/components/common/Button";
import { HOSPITAL } from "@/utils/constants";

export default function HeroSection({ availableCount, onBook }) {
  return (
    <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-white via-white to-primary-soft">
      <div className="grid items-center gap-8 p-8 md:grid-cols-2 md:p-12">
        <div>
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
            {HOSPITAL.name} is your all in one solution
          </h2>
          <p className="mt-4 max-w-md text-gray-600">
            Our expert team is available around the clock to handle any medical need with precision and care.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" onClick={onBook}>
              Appointment <ArrowRight size={18} />
            </Button>
            <Button size="lg" variant="outline" onClick={onBook}>View doctors</Button>
          </div>
        </div>

        <div className="relative mx-auto hidden h-64 w-full max-w-sm md:block">
          <div className="absolute inset-0 flex items-center justify-center rounded-[2.5rem] bg-primary/10">
            <Stethoscope size={120} className="text-primary" strokeWidth={1.2} />
          </div>
          <div className="absolute -left-4 top-6 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-lg">
            <HeartPulse className="text-red-500" size={20} />
            <div>
              <p className="text-lg font-semibold leading-none">{availableCount}</p>
              <p className="text-xs text-gray-500">doctors available today</p>
            </div>
          </div>
          <div className="absolute -right-2 bottom-6 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-lg">
            <ShieldCheck className="text-accent-green" size={20} />
            <p className="text-xs text-gray-600">Confirmed instantly<br />when a slot is free</p>
          </div>
        </div>
      </div>
    </section>
  );
}
