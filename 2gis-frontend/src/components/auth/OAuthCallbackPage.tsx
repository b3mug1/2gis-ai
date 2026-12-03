import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export function OAuthCallbackPage() {
  const params = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { oauthLogin } = useAuth();
  const { t } = useLanguage();

  const provider = (params?.provider as string) || "";
  const code = searchParams.get("code");
  const state = searchParams.get("state") || undefined;
  const errorParam = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  const initialError = errorParam
    ? errorDescription || "OAuth authorization was cancelled or failed."
    : !code || !provider
    ? "Invalid OAuth callback parameters."
    : "";

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    initialError ? "error" : "loading"
  );
  const [errorMessage, setErrorMessage] = useState<string>(initialError);
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    if (initialError) {
      const timer = setTimeout(() => navigate("/login"), 3000);
      return () => clearTimeout(timer);
    }

    if (!code || !provider) return;

    const redirectUri = `${window.location.origin}${window.location.pathname}`;

    oauthLogin(provider, code, redirectUri, state)
      .then(() => {
        setStatus("success");
        setTimeout(() => navigate("/"), 1000);
      })
      .catch((err: unknown) => {
        const e = err as { response?: { data?: { message?: string } }; message?: string };
        setStatus("error");
        setErrorMessage(
          e?.response?.data?.message || e?.message || "Failed to authenticate with provider."
        );
        setTimeout(() => navigate("/login"), 3000);
      });
  }, [code, provider, state, initialError, oauthLogin, navigate]);

  const providerDisplayName = provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="relative z-10 w-full max-w-[400px] rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-8 text-center shadow-sm"
    >
      {status === "loading" && (
        <div className="flex flex-col items-center justify-center py-4 space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary))]">
            <Loader2 className="h-6 w-6 text-[hsl(var(--primary))] animate-spin" />
          </div>
          <h2 className="text-lg font-semibold text-[hsl(var(--foreground))]">
            {t.login?.authenticating || "Authenticating..."}
          </h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Connecting with {providerDisplayName}...
          </p>
        </div>
      )}

      {status === "success" && (
        <div className="flex flex-col items-center justify-center py-4 space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10">
            <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h2 className="text-lg font-semibold text-[hsl(var(--foreground))]">Authenticated</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">Redirecting to home page...</p>
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center justify-center py-4 space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[hsl(var(--destructive)/0.25)] bg-[hsl(var(--destructive)/0.1)]">
            <AlertCircle className="h-6 w-6 text-[hsl(var(--destructive))]" />
          </div>
          <h2 className="text-lg font-semibold text-[hsl(var(--foreground))]">Authentication Failed</h2>
          <p className="max-w-xs rounded-lg border border-[hsl(var(--destructive)/0.25)] bg-[hsl(var(--destructive)/0.08)] p-3 text-xs text-[hsl(var(--destructive))]">
            {errorMessage}
          </p>
          <p className="pt-1 text-xs text-[hsl(var(--muted-foreground))]">Redirecting to login page...</p>
        </div>
      )}
    </motion.div>
  );
}
