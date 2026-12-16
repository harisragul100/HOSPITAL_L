import { AlertTriangle } from "lucide-react";
import Button from "./Button";

// Shown instead of an endless spinner when a request to the backend fails
export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl bg-red-50 p-6 text-center">
      <AlertTriangle className="mx-auto text-red-500" size={28} />
      <p className="mt-2 font-semibold text-red-700">Could not load this page</p>
      <p className="mt-1 text-sm text-red-600">{message}</p>
      {onRetry && (
        <Button className="mt-4" variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
