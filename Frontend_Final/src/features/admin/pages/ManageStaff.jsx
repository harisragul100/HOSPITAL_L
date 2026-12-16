import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Card from "@/components/common/Card";
import Table from "@/components/common/Table";
import Avatar from "@/components/common/Avatar";
import Modal from "@/components/common/Modal";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import Pill from "@/components/common/Pill";
import Loader from "@/components/common/Loader";
import ErrorBanner from "@/components/common/ErrorBanner";
import authService from "@/services/authService";
import useAuth from "@/hooks/useAuth";
import { isEmail, minLength, required } from "@/utils/validators";

const empty = { name: "", email: "", password: "", staffType: "finance" };
const label = { all: "Administrator", finance: "Finance", pharmacy: "Pharmacy" };

export default function ManageStaff() {
  const { user } = useAuth();
  const [staff, setStaff] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  const load = () =>
    authService
      .getStaff()
      .then((rows) => { setStaff(rows); setLoadError(""); })
      .catch((e) => setLoadError(e.message));
  useEffect(() => {
    load();
  }, []);

  if (loadError && !staff) return <ErrorBanner message={loadError} onRetry={load} />;
  if (!staff) return <Loader />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    if (!required(form.name)) return setError("Enter the staff member's name.");
    if (!isEmail(form.email)) return setError("Enter a valid email.");
    if (!minLength(form.password, 8)) return setError("Password needs at least 8 characters.");
    try {
      await authService.addStaff(form);
      setForm(empty);
      setError("");
      setOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (s) => {
    if (window.confirm(`Remove ${s.name}?`)) {
      try {
        await authService.removeStaff(s.id);
        load();
      } catch (err) {
        window.alert(err.message);
      }
    }
  };

  const columns = [
    { key: "name", header: "Name", render: (s) => <div className="flex items-center gap-3"><Avatar name={s.name} /><span className="font-medium">{s.name}</span></div> },
    { key: "email", header: "Email" },
    { key: "staffType", header: "Role", render: (s) => <Pill className="bg-primary-soft text-primary">{label[s.staffType]}</Pill> },
    {
      key: "actions",
      header: "",
      render: (s) => s.id !== user.id && (
        <Button size="sm" variant="danger" aria-label={`Remove ${s.name}`} onClick={() => remove(s)}><Trash2 size={14} /></Button>
      ),
    },
  ];

  return (
    <Card title="Finance and pharmacy staff" action={<Button size="sm" onClick={() => setOpen(true)}><Plus size={14} /> Add staff</Button>}>
      <Table columns={columns} rows={staff} />
      <Modal open={open} onClose={() => setOpen(false)} title="Add staff member">
        <form onSubmit={add} className="space-y-4 p-6">
          <Input label="Full name" name="name" value={form.name} onChange={change} />
          <Input label="Login email" name="email" type="email" value={form.email} onChange={change} />
          <Input label="Password" name="password" type="password" value={form.password} onChange={change} />
          <Input label="Staff type" as="select" name="staffType" value={form.staffType} onChange={change}>
            <option value="finance">Finance staff</option>
            <option value="pharmacy">Pharmacy staff</option>
          </Input>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save staff</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
