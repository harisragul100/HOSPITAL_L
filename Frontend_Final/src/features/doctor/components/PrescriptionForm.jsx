import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import { required } from "@/utils/validators";

const emptyMed = { name: "", dosage: "", frequency: "", duration: "" };

export default function PrescriptionForm({ onSubmit }) {
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [medicines, setMedicines] = useState([{ ...emptyMed }]);
  const [error, setError] = useState("");

  const setMed = (i, key, value) =>
    setMedicines(medicines.map((m, idx) => (idx === i ? { ...m, [key]: value } : m)));

  const submit = (e) => {
    e.preventDefault();
    const valid = medicines.filter((m) => required(m.name));
    if (!required(diagnosis)) return setError("Enter a diagnosis.");
    if (valid.length === 0) return setError("Add at least one medicine.");
    setError("");
    onSubmit({ diagnosis, notes, medicines: valid });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Input label="Diagnosis" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g. Viral fever" />

      <div className="space-y-3">
        <p className="text-sm font-medium text-gray-700">Medicines</p>
        {medicines.map((m, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-gray-100 p-3 sm:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
            <Input placeholder="Medicine" value={m.name} onChange={(e) => setMed(i, "name", e.target.value)} />
            <Input placeholder="Dosage" value={m.dosage} onChange={(e) => setMed(i, "dosage", e.target.value)} />
            <Input placeholder="Frequency" value={m.frequency} onChange={(e) => setMed(i, "frequency", e.target.value)} />
            <Input placeholder="Duration" value={m.duration} onChange={(e) => setMed(i, "duration", e.target.value)} />
            <Button
              variant="ghost"
              aria-label="Remove medicine"
              disabled={medicines.length === 1}
              onClick={() => setMedicines(medicines.filter((_, idx) => idx !== i))}
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setMedicines([...medicines, { ...emptyMed }])}>
          <Plus size={14} /> Add medicine
        </Button>
      </div>

      <Input label="Notes and advice" as="textarea" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      <Button type="submit">Save prescription</Button>
    </form>
  );
}
