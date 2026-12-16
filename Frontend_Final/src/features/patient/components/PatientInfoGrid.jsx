export default function PatientInfoGrid({ patient = {}, name }) {
  const items = [
    ["Full name", name],
    ["Phone number", patient.phone],
    ["Age", patient.age],
    ["Email", patient.email],
    ["Gender", patient.gender],
    ["Address", patient.address],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[11px] uppercase tracking-wide text-gray-400">{label}</dt>
          <dd className="mt-0.5 text-sm font-medium break-words">{value || "-"}</dd>
        </div>
      ))}
    </dl>
  );
}
