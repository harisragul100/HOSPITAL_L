import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicNavbar from "@/components/layout/PublicNavbar";
import Footer from "@/components/layout/Footer";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import useAuth from "@/hooks/useAuth";
import { isEmail, isPhone, minLength, required } from "@/utils/validators";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", age: "", gender: "Male", address: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!required(form.name)) errs.name = "Enter your full name.";
    if (!isEmail(form.email)) errs.email = "Enter a valid email.";
    if (!minLength(form.password, 8)) errs.password = "Use at least 8 characters.";
    if (!isPhone(form.phone)) errs.phone = "Enter a 10-digit phone number.";
    if (!required(form.age) || Number(form.age) < 0 || Number(form.age) > 120) errs.age = "Enter a valid age.";
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length) return;
    try {
      await register({ ...form, age: Number(form.age) });
      navigate("/patient", { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar />
      <main className="flex-1 bg-primary-soft/50 px-6 py-10">
        <form onSubmit={submit} className="mx-auto max-w-xl space-y-4 rounded-3xl bg-white p-7 shadow-xl">
          <h1 className="text-xl font-semibold">Create your patient account</h1>
          <Input label="Full name" name="name" value={form.name} onChange={change} error={errors.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Email" name="email" type="email" value={form.email} onChange={change} error={errors.email} />
            <Input label="Password" name="password" type="password" value={form.password} onChange={change} error={errors.password} />
            <Input label="Phone" name="phone" value={form.phone} onChange={change} error={errors.phone} />
            <Input label="Age" name="age" type="number" value={form.age} onChange={change} error={errors.age} />
          </div>
          <Input label="Gender" as="select" name="gender" value={form.gender} onChange={change}>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </Input>
          <Input label="Address" as="textarea" rows={2} name="address" value={form.address} onChange={change} />
          {serverError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{serverError}</p>}
          <Button type="submit" className="w-full">Create account</Button>
          <p className="text-center text-sm text-gray-500">
            Already registered? <Link to="/login" className="font-medium text-primary">Log in</Link>
          </p>
        </form>
      </main>
      <Footer />
    </div>
  );
}
