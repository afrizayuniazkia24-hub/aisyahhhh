import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Misi Siaga Bencana Padang — Kuis Interaktif",
  description:
    "Kuis interaktif 10 soal tentang Upaya Mengurangi Risiko Bencana di Lingkungan Kota Padang. Guru membuat kode ruangan, murid menjawab dalam 15 detik, ada confetti, bom, dan podium juara!",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-sky-300 text-slate-900 antialiased font-body">{children}</body>
    </html>
  );
}
