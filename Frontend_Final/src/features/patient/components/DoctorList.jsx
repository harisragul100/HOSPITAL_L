import { useState } from "react";
import DoctorCard from "./DoctorCard";
import Input from "@/components/common/Input";

export default function DoctorList({ doctors, onBook }) {
  const [query, setQuery] = useState("");
  const [speciality, setSpeciality] = useState("All");

  const specialities = ["All", ...new Set(doctors.map((d) => d.speciality))];
  const shown = doctors.filter(
    (d) =>
      (speciality === "All" || d.speciality === speciality) &&
      `${d.name} ${d.speciality}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
        <Input placeholder="Search doctor or speciality" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Input as="select" value={speciality} onChange={(e) => setSpeciality(e.target.value)}>
          {specialities.map((s) => <option key={s}>{s}</option>)}
        </Input>
      </div>
      {shown.length === 0 && <p className="py-8 text-center text-gray-400">No doctors match your search.</p>}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((d) => <DoctorCard key={d.id} doctor={d} onBook={onBook} />)}
      </div>
    </div>
  );
}
