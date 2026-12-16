import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import MedicineStockTable from "../components/MedicineStockTable";
import Card from "@/components/common/Card";
import Modal from "@/components/common/Modal";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import Loader from "@/components/common/Loader";
import ErrorBanner from "@/components/common/ErrorBanner";
import pharmacyService from "@/services/pharmacyService";
import { required } from "@/utils/validators";

const empty = { name: "", category: "", stock: "", price: "", expiry: "" };

export default function Pharmacy() {
  const [medicines, setMedicines] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  const load = () =>
    pharmacyService
      .getMedicines()
      .then((rows) => { setMedicines(rows); setLoadError(""); })
      .catch((e) => setLoadError(e.message));
  useEffect(() => {
    load();
  }, []);

  if (loadError && !medicines) return <ErrorBanner message={loadError} onRetry={load} />;
  if (!medicines) return <Loader />;

  const adjust = async (m, delta) => {
    try {
      await pharmacyService.updateStock(m.id, delta);
    } catch (err) {
      window.alert(err.message);
    }
    load();
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    if (!Object.values(form).every(required)) return setError("Fill in all fields.");
    try {
      await pharmacyService.add(form);
      setForm(empty);
      setError("");
      setOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Card
      title="Medicine stock"
      action={<Button size="sm" onClick={() => setOpen(true)}><Plus size={14} /> Add medicine</Button>}
    >
      <MedicineStockTable medicines={medicines} onAdjust={adjust} />

      <Modal open={open} onClose={() => setOpen(false)} title="Add medicine">
        <form onSubmit={add} className="space-y-4 p-6">
          <Input label="Name" name="name" value={form.name} onChange={change} />
          <Input label="Category" name="category" value={form.category} onChange={change} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Stock" name="stock" type="number" value={form.stock} onChange={change} />
            <Input label="Price (₹)" name="price" type="number" value={form.price} onChange={change} />
          </div>
          <Input label="Expiry date" name="expiry" type="date" value={form.expiry} onChange={change} />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save medicine</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
