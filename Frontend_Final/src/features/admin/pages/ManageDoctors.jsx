import { useState } from "react";
import { Plus } from "lucide-react";
import Card from "@/components/common/Card";
import Table from "@/components/common/Table";
import Avatar from "@/components/common/Avatar";
import Modal from "@/components/common/Modal";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import Loader from "@/components/common/Loader";
import ErrorBanner from "@/components/common/ErrorBanner";
import useDoctors from "@/hooks/useDoctors";
import doctorService from "@/services/doctorService";
import { formatCurrency } from "@/utils/formatDate";
import { isEmail, minLength, required } from "@/utils/validators";

const empty = { name: "", speciality: "", fee: "", experience: "", email: "", password: "", from: "09:00", to: "17:00", slot: "30" };

export default function ManageDoctors() {
  const { doctors, loading, error: loadError, reload } = useDoctors();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  if (loading) return <Loader />;
  if (loadError) return <ErrorBanner message={loadError} onRetry={reload} />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    if (!required(form.name) || !required(form.speciality) || !required(form.fee) || !required(form.experience))
      return setError("Fill in all doctor details.");
    if (!isEmail(form.email)) return setError("Enter a valid login email.");
    if (!minLength(form.password, 8)) return setError("Password needs at least 8 characters.");
    if (form.to <= form.from) return setError("Consultation end time must be after the start time.");
    try {
      await doctorService.add(form);
      setForm(empty);
      setError("");
      setOpen(false);
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    {
      key: "name",
      header: "Doctor",
      render: (d) => (
        <div className="flex items-center gap-3"><Avatar name={d.name} /><span className="font-medium">{d.name}</span></div>
      ),
    },
    { key: "speciality", header: "Speciality" },
    { key: "experience", header: "Experience", render: (d) => `${d.experience} yrs` },
    { key: "fee", header: "Fee", render: (d) => formatCurrency(d.fee) },
  ];

  return (
    <Card title="Doctors" action={<Button size="sm" onClick={() => setOpen(true)}><Plus size={14} /> Add doctor</Button>}>
      <Table columns={columns} rows={doctors} />
      <Modal open={open} onClose={() => setOpen(false)} title="Add doctor">
        <form onSubmit={add} className="space-y-4 p-6">
          <Input label="Full name" name="name" value={form.name} onChange={change} />
          <Input label="Speciality" name="speciality" value={form.speciality} onChange={change} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Fee (₹)" name="fee" type="number" value={form.fee} onChange={change} />
            <Input label="Experience (years)" name="experience" type="number" value={form.experience} onChange={change} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Hours from" name="from" type="time" value={form.from} onChange={change} />
            <Input label="Hours to" name="to" type="time" value={form.to} onChange={change} />
            <Input label="Slot (min)" as="select" name="slot" value={form.slot} onChange={change}>
              {[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m}</option>)}
            </Input>
          </div>
          <p className="-mt-2 text-xs text-gray-400">Consultation hours apply Monday to Saturday. The doctor can change them later.</p>
          <Input label="Login email" name="email" type="email" value={form.email} onChange={change} />
          <Input label="Password" name="password" type="password" value={form.password} onChange={change} />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save doctor</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
