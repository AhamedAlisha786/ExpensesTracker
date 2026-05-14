import { Navigate } from "react-router-dom";
import { useUser } from "@/context/UserContext.jsx";

export default function AdminRoute({ children }) {
  const { user, isAdmin } = useUser();
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
