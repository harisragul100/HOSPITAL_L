import { Navigate, useLocation } from "react-router-dom";
import useAuth from "@/hooks/useAuth";

// roles: which roles may enter. staff: (admin only) which staff types may enter.
export default function ProtectedRoute({ roles, staff, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  if (staff && user.role === "admin" && !staff.includes(user.staffType))
    return <Navigate to="/unauthorized" replace />;

  return children;
}
