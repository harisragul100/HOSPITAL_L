import { Printer } from "lucide-react";
import Modal from "@/components/common/Modal";
import Button from "@/components/common/Button";
import StatusBadge from "@/components/common/StatusBadge";
import { HOSPITAL } from "@/utils/constants";
import { formatCurrency, formatDate } from "@/utils/formatDate";

export default function InvoiceModal({ invoice, onClose }) {
  if (!invoice) return null;
  const rows = [
    ["Patient", invoice.patientName],
    ["Doctor", invoice.doctorName],
    ["Description", invoice.description],
    ["Date", formatDate(invoice.date)],
  ];

  return (
    <Modal open onClose={onClose} title={`Invoice ${invoice.id}`}>
      <div className="space-y-5 p-6">
        <div className="flex items-center justify-between">
          <p className="font-semibold">{HOSPITAL.name}</p>
          <StatusBadge status={invoice.status} />
        </div>
        <dl className="grid grid-cols-2 gap-4">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-gray-400">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center justify-between rounded-xl bg-primary-soft p-4">
          <span className="text-gray-600">Total amount</span>
          <span className="text-2xl font-semibold">{formatCurrency(invoice.amount)}</span>
        </div>
        <div className="no-print flex justify-end gap-3">
          <Button variant="outline" onClick={() => window.print()}><Printer size={16} /> Print</Button>
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  );
}
