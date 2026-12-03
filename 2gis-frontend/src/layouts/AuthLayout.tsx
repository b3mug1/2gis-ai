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
    <div className="flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-[hsl(var(--background))] p-4 sm:p-6">
      <Outlet />
    </div>
  );
}
