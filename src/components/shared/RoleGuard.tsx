import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/auth-store";
import type { StaffRole } from "@/types/database";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: StaffRole[];
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { staff } = useAuthStore();
  const location = useLocation();

  if (!staff) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!allowedRoles.includes(staff.role)) {
    // Basic unauthorized page fallback
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-destructive mb-2">Access Denied</h2>
        <p className="text-muted-foreground mb-4">
          You do not have permission to view this page. Requires: {allowedRoles.join(' or ')}.
        </p>
        <p className="text-sm">Your role: {staff.role}</p>
      </div>
    );
  }

  return <>{children}</>;
}
