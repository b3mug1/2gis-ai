import { useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { DiscoveryHeader } from "@/components/layout/DiscoveryHeader";
import { useAuth } from "@/features/auth/AuthContext";
import { useReveal } from "@/hooks/useReveal";

export function MainLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isPublic = pathname === "/" || pathname === "/chat";
  const content = useReveal("", pathname);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !isPublic) navigate("/login", { replace: true });
  }, [isAuthenticated, isLoading, isPublic, navigate]);

  if (isLoading) return <div className="discover-app-loading" role="status" aria-label="QalaMap"><div className="skeleton size-10 rounded-full" /></div>;
  if (!isAuthenticated && !isPublic) return null;
  if (isPublic) return <Outlet key={pathname} />;

  return (
    <div className="discover-account-layout">
      <DiscoveryHeader />
      <main ref={content} key={pathname} className="discover-account-content"><Outlet /></main>
    </div>
  );
}
