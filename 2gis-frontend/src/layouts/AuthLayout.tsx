import { useEffect } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";

export function AuthLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="relative min-h-dvh w-full flex items-center justify-center overflow-x-hidden p-4 sm:p-6 bg-[hsl(var(--background))]">
      <div className="subtle-grid pointer-events-none absolute inset-0 opacity-60" />
      <Outlet />
    </div>
  );
}
