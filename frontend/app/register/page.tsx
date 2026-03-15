"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type RegisterPayload = {
  email: string;
  password: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const payload: RegisterPayload = { email, password };

    try {
        const res = await fetch("http://127.0.0.1:8000/auth/register",{ 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        let message = "Не удалось зарегистрироваться. Попробуйте ещё раз.";
        try {
          const data = (await res.json()) as { detail?: unknown; message?: unknown };
          if (typeof data?.detail === "string") message = data.detail;
          else if (typeof data?.message === "string") message = data.message;
        } catch {
          // ignore non-JSON errors
        }
        throw new Error(message);
      }

      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Что-то пошло не так.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-4 py-16 text-slate-50">
      <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(600px_circle_at_20%_20%,rgba(99,102,241,0.35),transparent_40%),radial-gradient(800px_circle_at_80%_40%,rgba(14,165,233,0.25),transparent_45%),radial-gradient(700px_circle_at_50%_85%,rgba(16,185,129,0.18),transparent_45%)]" />

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              Создайте аккаунт
            </h1>
            <p className="text-sm text-slate-300">
              Создавайте вишлисты и делитесь ими с друзьями.
            </p>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-medium text-slate-200"
              >
                Электронная почта
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-slate-50 placeholder:text-slate-400 outline-none ring-offset-background transition focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/30"
                placeholder="you@company.com"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-200"
              >
                Пароль
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-slate-50 placeholder:text-slate-400 outline-none ring-offset-background transition focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/30"
                placeholder="Минимум 8 символов"
                disabled={isLoading}
              />
            </div>

            {error ? (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? "Создаём аккаунт..." : "Создать аккаунт"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-300">
            Уже есть аккаунт?{" "}
            <Link
              href="/login"
              className="font-medium text-indigo-300 underline-offset-4 hover:underline"
            >
              Войти
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

