import { CalendarClock, Printer, Stethoscope, X, ClipboardList } from "lucide-react";
import Modal from "@/components/common/Modal";
import Avatar from "@/components/common/Avatar";
import Button from "@/components/common/Button";
import Pill from "@/components/common/Pill";
import NumberedItemCard from "./NumberedItemCard";
import PatientInfoGrid from "./PatientInfoGrid";
import { formatDate } from "@/utils/formatDate";

// Split-panel layout: medicines on the left, patient and visit summary on the right
export default function PrescriptionModal({ prescription: rx, onClose }) {
  if (!rx) return null;

  const info = [
    { icon: ClipboardList, label: "Diagnosis", value: rx.diagnosis },
    { icon: CalendarClock, label: "Date", value: formatDate(rx.date) },
    { icon: Stethoscope, label: "Doctor", value: rx.doctorName },
  ];

  return (
    <Modal open onClose={onClose} size="xl">
      <div className="grid lg:grid-cols-[1fr_1.1fr]">
        {/* Left: details list */}
        <div className="bg-gray-50 p-6">
          <h2 className="mb-4 text-lg font-semibold">Prescribed medicines</h2>
          <div className="space-y-3">
            {rx.medicines.map((m, i) => (
              <NumberedItemCard
                key={i}
                index={i + 1}
                label={[m.dosage, m.frequency, m.duration].filter(Boolean).join(" - ")}
                value={m.name}
              />
            ))}
            {rx.notes && <NumberedItemCard index={rx.medicines.length + 1} label="Doctor's advice" value={rx.notes} />}
          </div>
        </div>

        {/* Right: summary */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <p className="text-sm text-gray-500">
              Prescription <span className="font-semibold text-gray-900">#{rx.id.toUpperCase()}</span>
            </p>
            <button onClick={onClose} aria-label="Close" className="no-print rounded-lg border border-gray-200 p-1.5 hover:bg-gray-100">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 space-y-6 p-6">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-gray-100 p-4">
              <div className="flex items-center gap-3">
                <Avatar name={rx.patientName} size="lg" />
                <div>
                  <p className="text-xs text-gray-400">Patient name</p>
                  <p className="text-lg font-semibold">{rx.patientName}</p>
                </div>
              </div>
              <Pill className="bg-green-100 text-green-700">Consulted</Pill>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {info.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-2">
                  <span className="rounded-lg bg-primary-soft p-2 text-primary"><Icon size={16} /></span>
                  <div>
                    <p className="text-[11px] text-gray-400">{label}</p>
                    <p className="text-sm font-medium">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h3 className="mb-3 font-semibold">General info</h3>
              <PatientInfoGrid name={rx.patientName} patient={rx.patient} />
            </div>
          </div>

          <div className="no-print grid grid-cols-2 gap-3 border-t border-gray-100 p-4">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer size={16} /> Print / save PDF
            </Button>
            <Button variant="outline" onClick={onClose}>Close</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
