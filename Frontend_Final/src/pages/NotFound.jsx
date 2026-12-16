import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <p className="text-gray-500">We couldn't find that page.</p>
      <Link to="/" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">
        Back to home
      </Link>
    </div>
  );
}
