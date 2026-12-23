"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import FunBackground from "@/components/FunBackground";
import Leaderboard from "@/components/Leaderboard";
import Podium from "@/components/Podium";
import TimerBar from "@/components/TimerBar";
import { MAX_PLAYERS } from "@/lib/questions";
import type { LeaderboardPlayer } from "@/components/Podium";

interface StateData {
  code: string;
  teacherName: string;
  status: "waiting" | "active" | "finished";
  currentQuestion: number;
  totalQuestions: number;
  questionStartedAt: string | null;
  question: { question: string; options: string[]; topic: string; icon: string } | null;
  players: LeaderboardPlayer[];
}

export default function TeacherDashboard() {
  const params = useParams();
  const router = useRouter();
  const code = String(params.code ?? "").toUpperCase();

  const [teacher, setTeacher] = useState<{ token: string; name: string } | null>(null);
  const [state, setState] = useState<StateData | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const firstLoad = useRef(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`teacher:${code}`);
      if (raw) setTeacher(JSON.parse(raw));
      else setError("Kamu belum membuat ruangan dari halaman utama. Silakan kembali dan buat ruangan dulu ya.");
    } catch {
      setError("Sesi guru tidak ditemukan.");
    }
  }, [code]);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch(`/api/sessions/${code}/state`);
      if (!res.ok) throw new Error("Ruangan tidak ditemukan.");
      const data = await res.json();
      setState(data);
    } catch (e) {
      if (firstLoad.current) setError(e instanceof Error ? e.message : "Gagal memuat.");
    } finally {
      firstLoad.current = false;
    }
  }, [code]);

  useEffect(() => {
    fetchState();
    const id = setInterval(fetchState, 1500);
    return () => clearInterval(id);
  }, [fetchState]);

  async function control(action: "start" | "next" | "finish") {
    if (!teacher) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/sessions/${code}/control`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, teacherToken: teacher.token }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal.");
      await fetchState();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  function copyCode() {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (error && !teacher) {
    return (
      <div className="relative min-h-screen">
        <FunBackground />
        <main className="relative z-10 max-w-lg mx-auto px-4 pt-24 text-center">
          <p className="text-6xl mb-4">🔒</p>
          <h1 className="font-display font-bold text-3xl mb-3">Akses Guru Diperlukan</h1>
          <p className="font-bold text-slate-700 mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="pressable bg-orange-500 text-white font-display font-bold px-6 py-3 rounded-2xl border-2 border-black shadow-chunky-red"
          >
            🏠 Ke Beranda
          </button>
        </main>
      </div>
    );
  }

  const players: LeaderboardPlayer[] = state?.players ?? [];
  const waiting = state?.status === "waiting";
  const active = state?.status === "active";
  const finished = state?.status === "finished";

  return (
    <div className="relative min-h-screen">
      <FunBackground />
      <main className="relative z-10 max-w-5xl mx-auto px-4 pt-8 pb-40">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <p className="font-display font-semibold text-white drop-shadow-[0_2px_0_rgba(2,132,199,0.9)] text-sm">👩‍🏫 Panel Guru</p>
            <h1 className="font-display font-bold text-3xl md:text-4xl text-white drop-shadow-[0_3px_0_rgba(2,132,199,0.9)]">
              Halo, {teacher?.name ?? "Guru"}! 🌟
            </h1>
          </div>
          <button
            onClick={() => router.push("/")}
            className="pressable bg-white font-display font-bold px-4 py-2 rounded-full border-2 border-black shadow-chunky-sm text-sm"
          >
            🏠 Beranda
          </button>
        </div>

        {/* KODE RUANGAN */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6 md:p-8 text-center mb-6"
        >
          <p className="font-display font-semibold text-slate-500">Kode Ruangan — Bagikan ke Muridmu!</p>
          <div className="font-display font-bold text-6xl md:text-8xl tracking-[0.2em] my-3 text-gradient-sun">{code}</div>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <button
              onClick={copyCode}
              className="pressable bg-sky-500 text-white font-display font-bold px-5 py-2.5 rounded-2xl border-2 border-black shadow-chunky-blue text-sm"
            >
              {copied ? "✅ Tersalin!" : "📋 Salin Kode"}
            </button>
            <span className="font-display font-bold bg-amber-100 border-2 border-amber-400 rounded-full px-4 py-2 text-sm">
              👧🧒 {players.length}/{MAX_PLAYERS} murid sudah gabung
            </span>
            {waiting && (
              <span className="font-display font-bold bg-green-100 border-2 border-green-500 rounded-full px-4 py-2 text-sm animate-pulse-ring">
                🟢 MENUNGGU PEMAIN
              </span>
            )}
            {active && (
              <span className="font-display font-bold bg-red-100 border-2 border-red-500 rounded-full px-4 py-2 text-sm">
                🔴 KUIS BERLANGSUNG
              </span>
            )}
            {finished && (
              <span className="font-display font-bold bg-purple-100 border-2 border-purple-500 rounded-full px-4 py-2 text-sm">
                🏆 KUIS SELESAI
              </span>
            )}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* ===== MENUNGGU ===== */}
          {waiting && (
            <motion.div
              key="waiting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid md:grid-cols-5 gap-6"
            >
              <div className="md:col-span-3 bg-white rounded-3xl border-2 border-black shadow-chunky p-6">
                <h2 className="font-display font-bold text-2xl mb-1">👀 Murid yang Bergabung</h2>
                <p className="font-bold text-slate-500 text-sm mb-4">Murid memasukkan kode di beranda, lalu namanya muncul di sini.</p>
                <div className="max-h-80 overflow-y-auto pr-1">
                  {players.length === 0 ? (
                    <div className="text-center py-10">
                      <p className="text-5xl mb-3 animate-bounce-soft">🙋</p>
                      <p className="font-bold text-slate-500">Belum ada murid…<br />Minta mereka masukkan kode <span className="text-sky-600">{code}</span> di beranda!</p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {players.map((p) => (
                        <motion.span
                          key={p.id}
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="inline-flex items-center gap-2 bg-amber-50 border-2 border-amber-400 rounded-full px-3 py-1.5 font-display font-semibold"
                        >
                          <span className="text-2xl">{p.avatar}</span> {p.name}
                        </motion.span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-2 bg-gradient-to-b from-orange-400 to-red-500 rounded-3xl border-2 border-black shadow-chunky p-6 flex flex-col items-center justify-center text-center text-white">
                <p className="text-6xl mb-3 animate-bounce-soft">🚦</p>
                <p className="font-display font-bold text-2xl mb-2">Siap Memulai?</p>
                <p className="font-bold text-white/90 text-sm mb-5">
                  {players.length === 0
                    ? "Tunggu minimal 1 murid bergabung dulu ya!"
                    : `${players.length} murid siap! Tekan tombol di bawah untuk mulai kuis.`}
                </p>
                <button
                  onClick={() => control("start")}
                  disabled={busy || players.length === 0}
                  className="pressable w-full bg-yellow-300 text-yellow-900 font-display font-bold text-xl py-4 rounded-2xl border-2 border-black shadow-chunky-yellow disabled:opacity-50"
                >
                  {busy ? "⏳ Memulai..." : "▶️ MULAI KUIS!"}
                </button>
                <p className="text-xs font-bold mt-4 text-white/80">10 soal • 15 detik tiap soal • otomatis lanjut</p>
              </div>
            </motion.div>
          )}

          {/* ===== BERLANGSUNG ===== */}
          {active && state?.question && (
            <motion.div
              key={`active-${state.currentQuestion}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid md:grid-cols-5 gap-6"
            >
              <div className="md:col-span-3 space-y-4">
                <div className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-display font-bold bg-sky-100 border-2 border-sky-400 rounded-full px-3 py-1 text-sm">
                      {state.question.icon} {state.question.topic}
                    </span>
                    <span className="font-display font-bold text-lg">
                      Soal {state.currentQuestion + 1} <span className="text-slate-400">/ {state.totalQuestions}</span>
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-2xl md:text-3xl mb-4">{state.question.question}</h2>
                  <div className="space-y-2">
                    {state.question.options.map((opt, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-3 font-bold"
                      >
                        <span className="w-8 h-8 shrink-0 rounded-full bg-sky-500 text-white flex items-center justify-center font-display font-bold">
                          {["A", "B", "C", "D"][i]}
                        </span>
                        {opt}
                      </div>
                    ))}
                  </div>
                  <div className="mt-5">
                    <TimerBar startedAt={state.questionStartedAt} />
                  </div>
                </div>

                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={() => control("next")}
                    disabled={busy}
                    className="pressable flex-1 bg-green-500 text-white font-display font-bold text-lg py-3.5 rounded-2xl border-2 border-black shadow-chunky-sm disabled:opacity-50"
                  >
                    {state.currentQuestion + 1 >= state.totalQuestions ? "🏁 Selesai & Lihat Juara" : "⏭️ Soal Berikutnya"}
                  </button>
                  <button
                    onClick={() => confirm("Akhiri kuis sekarang?") && control("finish")}
                    disabled={busy}
                    className="pressable bg-red-500 text-white font-display font-bold text-lg py-3.5 px-5 rounded-2xl border-2 border-black shadow-chunky-red disabled:opacity-50"
                  >
                    🏁 Akhiri
                  </button>
                </div>
                <p className="text-sm font-bold text-sky-900/70 text-center">
                  💡 Soal otomatis lanjut setelah 15 detik atau semua murid sudah menjawab.
                </p>
              </div>

              <div className="md:col-span-2 bg-white rounded-3xl border-2 border-black shadow-chunky p-5 h-fit">
                <h3 className="font-display font-bold text-xl mb-4">🏅 Papan Skor Langsung</h3>
                <Leaderboard players={players} />
              </div>
            </motion.div>
          )}

          {/* ===== SELESAI ===== */}
          {finished && (
            <motion.div
              key="finished"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6 md:p-8">
                <h2 className="font-display font-bold text-3xl md:text-4xl text-center mb-1">
                  🎉 KUIS SELESAI! 🎉
                </h2>
                <p className="text-center font-bold text-slate-500 mb-6">Inilah para juara hebat kita!</p>
                <Podium players={players} />
              </div>
              <div className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6">
                <h3 className="font-display font-bold text-2xl mb-4">🏅 Klasemen Akhir</h3>
                <Leaderboard players={players} />
              </div>
              <div className="flex justify-center gap-3 flex-wrap">
                <button
                  onClick={() => router.push("/")}
                  className="pressable bg-orange-500 text-white font-display font-bold text-lg px-6 py-3.5 rounded-2xl border-2 border-black shadow-chunky-red"
                >
                  🔁 Buat Kuis Baru
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!state && !error && (
          <p className="text-center font-bold text-white mt-10 animate-bounce-soft text-xl">⏳ Memuat ruangan...</p>
        )}
      </main>
    </div>
  );
}
