import { NavLink } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import { navByRole } from "@/routes/roleRoutes";

export default function Sidebar({ onNavigate }) {
  const { user } = useAuth();
  const items = navByRole[user.role].filter((i) => !i.staff || i.staff.includes(user.staffType));

  return (
    <nav className="space-y-1">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              isActive ? "bg-primary-light text-sidebar font-medium" : "text-gray-300 hover:bg-white/10"
            }`
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
