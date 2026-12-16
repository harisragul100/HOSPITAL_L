import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import useAuth from "@/hooks/useAuth";
import { homeByRole } from "@/routes/roleRoutes";
import { isEmail, required } from "@/utils/validators";

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isEmail(form.email)) return setError("Enter a valid email address.");
    if (!required(form.password)) return setError("Enter your password.");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(homeByRole[user.role], { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label="Email" type="email" name="email" value={form.email} onChange={change} placeholder="you@example.com" />
      <Input label="Password" type="password" name="password" value={form.password} onChange={change} placeholder="Your password" />

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Logging in..." : "Log in"}
      </Button>

      <p className="text-center text-sm text-gray-500">
        New patient?{" "}
        <Link to="/register" className="font-medium text-primary">
          Create an account
        </Link>
      </p>
    </form>
  );
}
