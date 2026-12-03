import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";
import { authService } from "@/services/authService";
import { MapPin, ArrowRight, Lock, Mail, User } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const GoogleIcon = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

const GithubIcon = () => (
  <svg className="h-4 w-4 shrink-0 fill-current text-[hsl(var(--foreground))]" viewBox="0 0 24 24">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

function getErrorMessage(err: unknown, fallback: string): string {
  const e = err as { response?: { data?: { message?: string } }; message?: string };
  return e?.response?.data?.message || e?.message || fallback;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      await register({ email, password, full_name: fullName });
      navigate("/");
    } catch (error: unknown) {
      setErrorMsg(getErrorMessage(error, "Не удалось создать аккаунт. Попробуйте снова."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: "google" | "github") => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const redirectUri = `${window.location.origin}/callback/${provider}`;
      const { url } = await authService.getOAuthUrl(provider, redirectUri);
      window.location.href = url;
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, `Ошибка OAuth авторизации через ${provider}.`));
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="relative z-10 w-full max-w-[420px] rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 sm:p-9"
    >
      <div className="mb-7 text-center">
        <Link
          to="/"
          aria-label="QalaMap — главная"
          className="mx-auto mb-6 inline-flex items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
            <MapPin className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-[hsl(var(--foreground))]">QalaMap <span className="font-normal text-[hsl(var(--muted-foreground))]">Astana</span></span>
        </Link>
        <h1 className="text-2xl font-semibold tracking-[-0.035em] text-[hsl(var(--foreground))]">
          {t.register.title}
        </h1>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[hsl(var(--muted-foreground))]">{t.register.sub}</p>
      </div>

      {errorMsg && (
        <div className="mb-5 rounded-lg border border-[hsl(var(--destructive)/0.25)] bg-[hsl(var(--destructive)/0.08)] px-3.5 py-2.5 text-xs font-medium text-[hsl(var(--destructive))]">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 mb-5">
        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={isLoading}
          onClick={() => handleOAuthLogin("google")}
        >
          <GoogleIcon />
          <span>Google</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={isLoading}
          onClick={() => handleOAuthLogin("github")}
        >
          <GithubIcon />
          <span>GitHub</span>
        </Button>
      </div>

      <div className="relative my-5 flex items-center justify-center">
        <div className="w-full border-t border-[hsl(var(--border))]" />
        <span className="relative z-10 shrink-0 bg-[hsl(var(--card))] px-2.5 text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
          {t.login.orEmail || "или по email"}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            className="text-xs font-medium text-[hsl(var(--foreground))]"
            htmlFor="fullName"
          >
            {t.register.fullName}
          </label>
          <Input
            id="fullName"
            type="text"
            required
            placeholder="Иван Иванов"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            leftIcon={<User className="h-4 w-4" />}
          />
        </div>

        <div className="space-y-1.5">
          <label
            className="text-xs font-medium text-[hsl(var(--foreground))]"
            htmlFor="email"
          >
            {t.register.email}
          </label>
          <Input
            id="email"
            type="email"
            required
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
          />
        </div>

        <div className="space-y-1.5">
          <label
            className="text-xs font-medium text-[hsl(var(--foreground))]"
            htmlFor="password"
          >
            {t.register.password}
          </label>
          <Input
            id="password"
            type="password"
            required
            minLength={6}
            placeholder="Минимум 6 символов"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          className="w-full mt-2"
        >
          <span>{isLoading ? t.register.creatingAccount : t.register.signUp}</span>
          {!isLoading && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>

      <div className="mt-6 border-t border-[hsl(var(--border))] pt-5 text-center text-xs text-[hsl(var(--muted-foreground))]">
        {t.register.hasAccount}{" "}
        <Link to="/login" className="font-semibold text-[hsl(var(--primary))] hover:underline">
          {t.register.signIn}
        </Link>
      </div>
    </motion.div>
  );
}
