import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="text-slate-50">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <section className="py-10 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 backdrop-blur">
              Вишлисты • Бронирование • Совместные взносы
            </span>

            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-6xl">
              Социальный вишлист
            </h1>
            <p className="mt-4 text-lg text-slate-300">
              Создавайте списки подарков и делитесь ими с друзьями — пусть они
              бронируют подарки и скидываются на них в пару кликов.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row">
              <Link
                href="/dashboard"
                className="w-full sm:w-auto rounded-lg bg-blue-600 px-6 py-3 text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                Создать вишлист
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto rounded-lg border border-white/15 bg-white/5 px-6 py-3 text-white backdrop-blur transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                Войти
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20 backdrop-blur">
              <p className="text-sm font-semibold">Без спойлеров</p>
              <p className="mt-2 text-sm text-slate-300">
                Друзья могут бронировать и скидываться, а владелец видит только
                прогресс.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20 backdrop-blur">
              <p className="text-sm font-semibold">Публичная ссылка</p>
              <p className="mt-2 text-sm text-slate-300">
                Делитесь вишлистом одним линком — без регистрации для гостей.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20 backdrop-blur">
              <p className="text-sm font-semibold">В реальном времени</p>
              <p className="mt-2 text-sm text-slate-300">
                Обновления брони и взносов приходят сразу, без перезагрузки.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

