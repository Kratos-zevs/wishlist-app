import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Social wishlist application"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <div className="relative min-h-screen overflow-hidden">
          {/* Background */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900" />
            <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-indigo-600/25 blur-3xl" />
            <div className="absolute top-24 -right-40 h-[520px] w-[520px] rounded-full bg-sky-500/20 blur-3xl" />
            <div className="absolute -bottom-40 left-1/3 h-[520px] w-[520px] rounded-full bg-emerald-500/10 blur-3xl" />
            <div className="absolute inset-0 opacity-[0.08] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
          </div>

          <div className="relative">{children}</div>
        </div>
      </body>
    </html>
  );
}

