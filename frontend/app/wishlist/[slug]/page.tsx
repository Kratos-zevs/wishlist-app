"use client";

import * as React from "react";
import { useParams } from "next/navigation";

export default function WishlistPage() {

  const params = useParams();
  const slug = params.slug;

  const [wishlist, setWishlist] = React.useState<any>(null);

  async function reserveItem(itemId: number) {

    const name = prompt("Введите ваше имя");
  
    if (!name) return;
  
    const res = await fetch("http://127.0.0.1:8000/public/reservations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        item_id: itemId,
        name: name
      })
    });
  
    if (res.ok) {
      alert("Подарок забронирован!");
    }
  }

  async function contribute(itemId: number) {

    const name = prompt("Ваше имя");
    if (!name) return;
  
    const amount = prompt("Сколько хотите скинуться?");
    if (!amount) return;
  
    const res = await fetch("http://127.0.0.1:8000/public/contributions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        item_id: itemId,
        name: name,
        amount: Number(amount)
      })
    });
  
    if (res.ok) {
      alert("Спасибо за вклад!");
    }
  }

  const [showForm, setShowForm] = React.useState(false);
  const [name, setName] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [price, setPrice] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [imageUrl, setImageUrl] = React.useState("");
  const urlDebounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFetchedUrlRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    let isActive = true;

    async function loadWishlistOnce() {
      const res = await fetch(`http://127.0.0.1:8000/wishlists/${slug}`);
      const data = await res.json();

      const itemsRes = await fetch(
        `http://127.0.0.1:8000/wishlists/${data.id}/items`
      );
      const items = await itemsRes.json();

      if (!isActive) return;
      data.items = items;
      setWishlist(data);
    }

    loadWishlistOnce();

    const intervalId = setInterval(() => {
      loadWishlistOnce().catch(() => {
        // игнорируем временные ошибки при автообновлении
      });
    }, 5000);

    return () => {
      isActive = false;
      clearInterval(intervalId);
    };
  }, [slug]);

  React.useEffect(() => {
    if (urlDebounceRef.current) {
      clearTimeout(urlDebounceRef.current);
    }

    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      urlDebounceRef.current = null;
      return;
    }

    urlDebounceRef.current = setTimeout(async () => {
      if (!trimmedUrl || trimmedUrl === lastFetchedUrlRef.current) return;

      try {
        const res = await fetch(
          `https://api.microlink.io/?url=${encodeURIComponent(trimmedUrl)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          data?: { title?: string; image?: { url?: string } };
        };

        lastFetchedUrlRef.current = trimmedUrl;

        if (!name.trim() && data.data?.title) {
          setName(data.data.title);
        }
        if (data.data?.image?.url) {
          setImageUrl(data.data.image.url);
        }
      } catch {
        // тихо игнорируем ошибки автоподтягивания
      }
    }, 1000);

    return () => {
      if (urlDebounceRef.current) {
        clearTimeout(urlDebounceRef.current);
      }
    };
  }, [url, name]);

  async function addItem(e: React.FormEvent) {

    e.preventDefault();
    setFormError(null);

    const trimmedTitle = name.trim();
    const trimmedUrl = url.trim();
    const trimmedPrice = price.trim();

    if (!trimmedTitle) {
      setFormError("Укажите название подарка.");
      return;
    }
    if (!trimmedUrl) {
      setFormError("Укажите ссылку на товар.");
      return;
    }
    if (!trimmedPrice) {
      setFormError("Укажите цену подарка.");
      return;
    }

    const numericPrice = Number(trimmedPrice);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError("Цена должна быть числом больше 0.");
      return;
    }
  
    const token = localStorage.getItem("token");
  
    const res = await fetch(`http://127.0.0.1:8000/wishlists/${wishlist.id}/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        title: trimmedTitle,
        url: trimmedUrl,
        price: numericPrice,
        image_url: imageUrl || trimmedUrl
      })
    });
  
    if (!res.ok) {
      let message = "Не удалось добавить подарок. Попробуйте ещё раз.";
      try {
        const data = (await res.json()) as { detail?: unknown; message?: unknown };
        if (typeof data?.detail === "string") message = data.detail;
        else if (typeof data?.message === "string") message = data.message;
      } catch {
        // ignore
      }
      setFormError(message);
      return;
    }

    await res.json();

    const refresh = await fetch(`http://127.0.0.1:8000/wishlists/${slug}`);
    const updated = await refresh.json();
    const itemsRes = await fetch(`http://127.0.0.1:8000/wishlists/${updated.id}/items`);
    const items = await itemsRes.json();
    updated.items = items;
    setWishlist(updated);
  
    setName("");
    setUrl("");
    setPrice("");
    setImageUrl("");
  }

  if (!wishlist) {
    return (
      <main className="min-h-screen text-slate-50">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/20 backdrop-blur">
            Загрузка...
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen text-slate-50">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <header className="flex flex-col gap-4 mb-8 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold mb-2 tracking-tight">
              {wishlist.title}
            </h1>
            {wishlist.description ? (
              <p className="text-lg text-slate-300">{wishlist.description}</p>
            ) : (
              <p className="text-lg text-slate-300">
                Делитесь этой страницей с друзьями, чтобы они могли бронировать и
                скидываться на подарки.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="mb-6 rounded-lg bg-purple-600 px-5 py-2 text-white shadow-lg shadow-purple-600/20 transition hover:bg-purple-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            + Добавить подарок
          </button>
        </header>

        {showForm && (
          <section className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/20 backdrop-blur">
            <h2 className="text-xl font-semibold">Новый подарок</h2>
            <p className="mt-1 text-sm text-slate-300">
              Укажите название, ссылку на товар и стоимость.
            </p>

            <form onSubmit={addItem} className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <input
                  placeholder="Название подарка"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 w-full rounded-lg border border-white/15 bg-slate-950/40 px-3 text-sm text-slate-50 placeholder:text-slate-400 outline-none transition focus:border-blue-400/60 focus:ring-2 focus:ring-blue-400/30"
                />
              </div>

              <div className="sm:col-span-1">
                <input
                  placeholder="Ссылка на товар"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="h-11 w-full rounded-lg border border-white/15 bg-slate-950/40 px-3 text-sm text-slate-50 placeholder:text-slate-400 outline-none transition focus:border-blue-400/60 focus:ring-2 focus:ring-blue-400/30"
                />
              </div>

              <div className="sm:col-span-1 flex gap-3">
                <input
                  placeholder="Цена, ₽"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step="1"
                  className="h-11 flex-1 rounded-lg border border-white/15 bg-slate-950/40 px-3 text-sm text-slate-50 placeholder:text-slate-400 outline-none transition focus:border-blue-400/60 focus:ring-2 focus:ring-blue-400/30"
                />

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  Добавить
                </button>
              </div>
            </form>

            {formError ? (
              <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {formError}
              </div>
            ) : null}
          </section>
        )}

        <section className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold mb-2">Список подарков</h2>
            <p className="text-lg text-slate-300">
              Друзья могут бронировать подарки и скидываться на них.
            </p>
          </div>

          {wishlist.items?.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-slate-200 shadow-lg shadow-black/20 backdrop-blur">
              Пока нет подарков. Добавьте первый подарок, чтобы начать собирать
              идеи.
            </div>
          )}

          {wishlist.items?.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {wishlist.items.map((item: any) => {
                const totalContributions = item.total_contributions ?? 0;
                const priceValue = item.price ?? 0;
                const rawProgress =
                  priceValue > 0 ? (totalContributions / priceValue) * 100 : 0;
                const progress =
                  rawProgress > 100 ? 100 : rawProgress < 0 ? 0 : rawProgress;

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl backdrop-blur transition hover:bg-slate-900/90 hover:shadow-2xl"
                  >
                    <img
                      src={item.image_url || "/placeholder.png"}
                      alt={item.title}
                      className="w-full h-44 object-cover rounded-xl mb-4"
                    />

                    <h3 className="text-xl font-semibold text-slate-50">
                      {item.title}
                    </h3>
                    {item.price != null ? (
                      <p className="text-lg font-semibold text-white mb-2">
                        {item.price.toLocaleString("ru-RU")} ₽
                      </p>
                    ) : (
                      <p className="text-sm text-slate-300 mb-2">Цена не указана</p>
                    )}

                    <div className="mb-3">
                      <p className="text-sm text-slate-200">
                        Собрано:{" "}
                        <span className="font-semibold text-slate-50">
                          {totalContributions.toLocaleString("ru-RU")}
                        </span>{" "}
                        /{" "}
                        <span className="text-slate-200">
                          {priceValue ? priceValue.toLocaleString("ru-RU") : 0} ₽
                        </span>
                      </p>
                      <div className="mt-2 w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-green-500 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mb-4 inline-block text-sm text-sky-300 hover:text-sky-200 hover:underline"
                      >
                        Ссылка на товар
                      </a>
                    )}

                    <div className="flex flex-wrap gap-2 mb-4">
                      {!item.reserved_by && (
                        <button
                          type="button"
                          onClick={() => reserveItem(item.id)}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-600/15"
                        >
                          Забронировать
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => contribute(item.id)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 shadow-lg shadow-green-600/15"
                      >
                        Скинуться
                      </button>
                    </div>

                    {item.reserved_by && (
                      <div className="mb-3">
                        <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm">
                          Забронировано: {item.reserved_by}
                        </span>
                      </div>
                    )}

                    {Array.isArray(item.contributions) &&
                      item.contributions.length > 0 && (
                        <div className="mt-2">
                          <p className="mb-2 text-sm font-medium text-slate-200">
                            Вкладчики:
                          </p>
                          <ul className="space-y-1">
                            {item.contributions.map((c: any, index: number) => (
                              <li key={index} className="text-sm text-slate-300">
                                {(c.name ?? "Аноним").toString()} —{" "}
                                {Number(c.amount).toLocaleString("ru-RU")} ₽
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}