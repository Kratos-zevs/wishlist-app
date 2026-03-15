"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

export default function CreatePage() {

  const router = useRouter();

  const [title, setTitle] = React.useState("");

  async function createWishlist(e: React.FormEvent) {

    e.preventDefault();

    const token = localStorage.getItem("token");

    const res = await fetch("http://127.0.0.1:8000/wishlists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        title
      })
    });

    const data = await res.json();

    router.push(`/wishlist/${data.slug}`);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-4 text-slate-50">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              Создать новый вишлист
            </h1>
            <p className="text-sm text-slate-300">
              Придумайте название списка, чтобы друзья сразу понимали, к какому
              событию он относится.
            </p>
          </div>

          <form onSubmit={createWishlist} className="mt-6 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="title"
                className="text-sm font-medium text-slate-200"
              >
                Название списка
              </label>
              <input
                id="title"
                placeholder="Например, День рождения, Свадьба, Новый год"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-11 w-full rounded-lg border border-white/15 bg-slate-950/40 px-3 text-sm text-slate-50 placeholder:text-slate-400 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/30"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-emerald-500 px-4 text-sm font-medium text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400 hover:shadow-emerald-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              Создать список
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}