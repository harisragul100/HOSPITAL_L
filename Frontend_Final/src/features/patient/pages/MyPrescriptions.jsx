import { useEffect, useState } from "react";
import PrescriptionCard from "../components/PrescriptionCard";
import PrescriptionModal from "../components/PrescriptionModal";
import Loader from "@/components/common/Loader";
import ErrorBanner from "@/components/common/ErrorBanner";
import useAuth from "@/hooks/useAuth";
import prescriptionService from "@/services/prescriptionService";

export default function MyPrescriptions() {
  const { user } = useAuth();
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    prescriptionService
      .forPatient(user.id)
      .then((rows) => setList([...rows].reverse()))
      .catch((e) => setError(e.message));
  }, [user.id]);

  if (error) return <ErrorBanner message={error} />;
  if (!list) return <Loader />;
  if (list.length === 0)
    return <p className="py-16 text-center text-gray-400">You don't have any prescriptions yet. They appear here after a doctor writes one.</p>;

  return (
    <>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {list.map((rx) => <PrescriptionCard key={rx.id} prescription={rx} onView={setOpen} />)}
      </div>
      <PrescriptionModal prescription={open} onClose={() => setOpen(null)} />
    </>
  );
}
