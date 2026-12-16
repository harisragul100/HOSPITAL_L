import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import Card from "@/components/common/Card";
import Input from "@/components/common/Input";
import Table from "@/components/common/Table";
import Avatar from "@/components/common/Avatar";
import Button from "@/components/common/Button";
import Loader from "@/components/common/Loader";
import StatusBadge from "@/components/common/StatusBadge";
import PrescriptionModal from "@/features/patient/components/PrescriptionModal";
import useAppointments from "@/hooks/useAppointments";
import useAuth from "@/hooks/useAuth";
import prescriptionService from "@/services/prescriptionService";
import { formatDate } from "@/utils/formatDate";

export default function PatientHistory() {
  const { user } = useAuth();
  const { mine, loading } = useAppointments();
  const [prescriptions, setPrescriptions] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [open, setOpen] = useState(null);

  useEffect(() => {
    prescriptionService.forDoctor(user.doctorId).then(setPrescriptions);
  }, [user.doctorId]);

  if (loading) return <Loader />;

  const rows = [...mine]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((a) => a.patientName.toLowerCase().includes(search.toLowerCase()))
    .filter((a) => status === "All" || a.status === status);

  const columns = [
    {
      key: "patientName",
      header: "Patient",
      render: (a) => (
        <div className="flex items-center gap-3">
          <Avatar name={a.patientName} />
          <span className="font-medium">{a.patientName}</span>
        </div>
      ),
    },
    { key: "date", header: "Date", render: (a) => `${formatDate(a.date)}, ${a.time}` },
    { key: "reason", header: "Reason" },
    { key: "status", header: "Status", render: (a) => <StatusBadge status={a.status} /> },
    {
      key: "rx",
      header: "Prescription",
      render: (a) => {
        const rx = prescriptions.find((p) => p.appointmentId === a.id);
        return rx ? (
          <Button size="sm" variant="outline" onClick={() => setOpen(rx)}>
            <FileText size={14} /> View
          </Button>
        ) : (
          <span className="text-gray-300">-</span>
        );
      },
    },
  ];

  return (
    <Card>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <Input placeholder="Search by patient name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Input as="select" value={status} onChange={(e) => setStatus(e.target.value)}>
          {["All", "Booked", "Consulted", "Cancelled"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Input>
      </div>
      <Table columns={columns} rows={rows} empty="No matching appointments." />
      <PrescriptionModal prescription={open} onClose={() => setOpen(null)} />
    </Card>
  );
}
