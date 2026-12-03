import { useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { useAuth } from "@/features/auth/AuthContext";
import { motion } from "framer-motion";

export function MainLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const publicRoutes = ["/", "/chat"];
  const isPublic = publicRoutes.includes(location.pathname);
  const isSearchWorkspace = isPublic;

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !isPublic) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, isLoading, isPublic, navigate]);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[hsl(var(--background))]">
        <div className="h-8 w-8 rounded-full border-2 border-[hsl(var(--primary)/0.25)] border-t-[hsl(var(--primary))] animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated && !isPublic) return null;

  if (isSearchWorkspace) {
    return (
      <div className="h-dvh overflow-hidden bg-[hsl(var(--background))]">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
          className="h-full min-h-0"
        >
          <Outlet />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-[hsl(var(--background))]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
          className="min-h-full pb-16 md:pb-0"
        >
          <Outlet />
        </motion.div>
      </main>
      <MobileNav />
    </div>
  );
}
