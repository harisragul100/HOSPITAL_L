import { Menu } from "lucide-react";
import NotificationBell from "./NotificationBell";
import Avatar from "@/components/common/Avatar";
import useAuth from "@/hooks/useAuth";

export default function Navbar({ onMenu }) {
  const { user } = useAuth();
  const roleLabel =
    user.role === "admin"
      ? { all: "Administrator", finance: "Finance staff", pharmacy: "Pharmacy staff" }[user.staffType]
      : user.role === "doctor"
      ? "Doctor"
      : "Patient";

  return (
    <header className="flex items-center justify-between gap-3 px-1 py-2">
      <div className="flex items-center gap-3">
        <button onClick={onMenu} aria-label="Open menu" className="rounded-xl bg-white p-2.5 shadow-card lg:hidden">
          <Menu size={20} />
        </button>
        <h1 className="text-2xl font-semibold tracking-tight">Hello, {user.name}!</h1>
      </div>
      <div className="flex items-center gap-3">
        <NotificationBell />
        <div className="flex items-center gap-2 rounded-xl bg-white py-1.5 pl-1.5 pr-3 shadow-card">
          <Avatar name={user.name} size="sm" />
          <span className="hidden text-sm text-gray-600 sm:block">{roleLabel}</span>
        </div>
      </div>
    </header>
  );
}
