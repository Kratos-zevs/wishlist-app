"use client";

import { useRouter } from "next/navigation";

export default function DashboardPage() {

  const router = useRouter();

  function createWishlist() {
    router.push("/create");
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-4 py-10 text-slate-50">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-3 border-b border-white/5 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Мои вишлисты
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Создавайте списки желаний и делитесь ими с друзьями.
            </p>
          </div>

          <button
            type="button"
            onClick={createWishlist}
            className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400 hover:shadow-emerald-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <span className="mr-2 text-base">+</span>
            Создать список
          </button>
        </header>

        <section className="space-y-4">
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-6 text-sm text-slate-200">
            <p className="font-medium">Списков пока нет.</p>
            <p className="mt-1 text-slate-300">
              Нажмите на «Создать список», чтобы собрать первый вишлист и
              отправить ссылку друзьям.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}