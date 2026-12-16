import { Eye } from "lucide-react";
import Table from "@/components/common/Table";
import StatusBadge from "@/components/common/StatusBadge";
import Button from "@/components/common/Button";
import { formatCurrency, formatDate } from "@/utils/formatDate";

export default function BillingTable({ invoices, onView, onPay }) {
  const columns = [
    { key: "id", header: "Invoice" },
    { key: "patientName", header: "Patient" },
    { key: "doctorName", header: "Doctor" },
    { key: "description", header: "Description" },
    { key: "date", header: "Date", render: (i) => formatDate(i.date) },
    { key: "amount", header: "Amount", render: (i) => formatCurrency(i.amount) },
    { key: "status", header: "Payment", render: (i) => <StatusBadge status={i.status} /> },
    {
      key: "actions",
      header: "",
      render: (i) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" aria-label="View invoice" onClick={() => onView(i)}><Eye size={14} /></Button>
          {i.status === "Pending" && <Button size="sm" variant="success" onClick={() => onPay(i)}>Mark paid</Button>}
        </div>
      ),
    },
  ];
  return <Table columns={columns} rows={invoices} empty="No invoices found." />;
}
