import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-center">
      <p className="text-2xl font-semibold">You don't have access to this page</p>
      <p className="text-gray-500">Log in with an account that has the right role.</p>
      <Link to="/" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">
        Go to my dashboard
      </Link>
    </div>
  );
}
