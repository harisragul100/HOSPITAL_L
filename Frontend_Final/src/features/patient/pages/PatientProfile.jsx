import { useState } from "react";
import Card from "@/components/common/Card";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import useAuth from "@/hooks/useAuth";
import { isPhone, required } from "@/utils/validators";

export default function PatientProfile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user.name, phone: user.phone || "", age: user.age || "", gender: user.gender || "Male", address: user.address || "",
  });
  const [msg, setMsg] = useState({ type: "", text: "" });

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!required(form.name)) return setMsg({ type: "error", text: "Name can't be empty." });
    if (form.phone && !isPhone(form.phone)) return setMsg({ type: "error", text: "Enter a 10-digit phone number." });
    await updateProfile({ ...form, age: Number(form.age) });
    setMsg({ type: "ok", text: "Profile saved." });
  };

  return (
    <Card className="mx-auto max-w-2xl">
      <form onSubmit={save} className="space-y-4">
        <Input label="Full name" name="name" value={form.name} onChange={change} />
        <Input label="Email" value={user.email} disabled />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Phone" name="phone" value={form.phone} onChange={change} />
          <Input label="Age" name="age" type="number" value={form.age} onChange={change} />
          <Input label="Gender" as="select" name="gender" value={form.gender} onChange={change}>
            <option>Male</option><option>Female</option><option>Other</option>
          </Input>
        </div>
        <Input label="Address" as="textarea" rows={2} name="address" value={form.address} onChange={change} />
        {msg.text && (
          <p className={`rounded-lg px-3 py-2 text-sm ${msg.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>{msg.text}</p>
        )}
        <Button type="submit">Save changes</Button>
      </form>
    </Card>
  );
}
