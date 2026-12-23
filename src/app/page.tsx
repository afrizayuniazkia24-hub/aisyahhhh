"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import FunBackground from "@/components/FunBackground";
import { AVATARS, MAX_PLAYERS, QUESTION_TIME, QUESTIONS } from "@/lib/questions";

export default function Home() {
  const router = useRouter();

  // Form guru
  const [teacherName, setTeacherName] = useState("");
  const [creating, setCreating] = useState(false);
  const [teacherError, setTeacherError] = useState("");

  // Form murid
  const [studentName, setStudentName] = useState("");
  const [code, setCode] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [joining, setJoining] = useState(false);
  const [studentError, setStudentError] = useState("");

  async function handleCreate() {
    if (!teacherName.trim()) {
      setTeacherError("Isi nama guru dulu ya! 👩‍🏫");
      return;
    }
    setCreating(true);
    setTeacherError("");
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacherName: teacherName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal membuat ruangan.");
      localStorage.setItem(`teacher:${data.code}`, JSON.stringify({ token: data.teacherToken, name: data.teacherName }));
      router.push(`/guru/${data.code}`);
    } catch (e) {
      setTeacherError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setCreating(false);
    }
  }

  async function handleJoin() {
    if (!studentName.trim()) {
      setStudentError("Isi namamu dulu ya! ✍️");
      return;
    }
    if (code.trim().length < 3) {
      setStudentError("Masukkan kode ruangan dari gurumu! 🔑");
      return;
    }
    setJoining(true);
    setStudentError("");
    try {
      const res = await fetch(`/api/sessions/${code.trim().toUpperCase()}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: studentName.trim(), avatar }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal bergabung.");
      localStorage.setItem(
        `player:${data.code}`,
        JSON.stringify({ playerId: data.playerId, name: data.name, avatar: data.avatar })
      );
      router.push(`/murid/${data.code}`);
    } catch (e) {
      setStudentError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="relative min-h-screen">
      <FunBackground />

      <main className="relative z-10 max-w-6xl mx-auto px-4 pt-10 pb-40">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white/90 border-2 border-black/70 rounded-full px-4 py-1.5 font-display font-semibold text-sm shadow-chunky-sm mb-4">
            <span className="animate-bounce-soft inline-block">🏆</span> KUIS INTERAKTIF ANAK HEBAT
          </div>
          <h1 className="font-display font-bold text-5xl md:text-7xl leading-tight text-white drop-shadow-[0_5px_0_rgba(2,132,199,0.9)]">
            MISI SIAGA
            <span className="block text-gradient-sun drop-shadow-none" style={{ WebkitTextStroke: "2px rgba(255,255,255,0.7)" }}>
              BENCANA PADANG
            </span>
          </h1>
          <p className="mt-4 text-lg md:text-xl font-bold text-white drop-shadow-[0_2px_0_rgba(2,132,199,0.9)]">
            Upaya Mengurangi Risiko Bencana di Lingkungan Kota Padang
          </p>
          <p className="mt-1 font-bold text-sky-900/80">
            🌊 Gempa • Tsunami • Banjir • Longsor — belajar sambil bermain, jadi juara!
          </p>
        </motion.div>

        {/* Badge info */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {[
            { icon: "❓", text: `${QUESTIONS.length} Soal Seru` },
            { icon: "⏱️", text: `${QUESTION_TIME} Detik / Soal` },
            { icon: "👧🧒", text: `Maksimal ${MAX_PLAYERS} Anak` },
            { icon: "🎉", text: "Benar = Confetti!" },
            { icon: "💣", text: "Salah = BOOM!" },
            { icon: "🏆", text: "Ada Podium Juara" },
          ].map((b, i) => (
            <motion.span
              key={b.text}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 + i * 0.07 }}
              className="bg-white border-2 border-black/70 rounded-full px-4 py-2 font-display font-semibold shadow-chunky-sm"
            >
              {b.icon} {b.text}
            </motion.span>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-stretch">
          {/* KARTU GURU */}
          <motion.section
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6 md:p-8 flex flex-col"
          >
            <div className="flex items-center gap-4 mb-5">
              <span className="text-6xl animate-floaty">👩‍🏫</span>
              <div>
                <h2 className="font-display font-bold text-3xl text-orange-600">Saya Guru</h2>
                <p className="font-bold text-slate-500">Buat ruangan & bagikan kodenya</p>
              </div>
            </div>
            <label className="font-display font-semibold mb-2">Nama Guru</label>
            <input
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="cth: Bu Rini"
              className="w-full border-2 border-black rounded-2xl px-4 py-3 font-bold text-lg outline-none focus:ring-4 focus:ring-orange-300 bg-amber-50"
            />
            {teacherError && (
              <p className="mt-2 font-bold text-red-600 text-sm animate-pop-in">⚠️ {teacherError}</p>
            )}
            <button
              onClick={handleCreate}
              disabled={creating}
              className="pressable mt-5 w-full bg-gradient-to-r from-orange-500 to-red-500 text-white font-display font-bold text-xl py-4 rounded-2xl border-2 border-black shadow-chunky-red disabled:opacity-60"
            >
              {creating ? "⏳ Membuat ruangan..." : "🚀 BUAT RUANGAN & DAPATKAN KODE"}
            </button>
            <ul className="mt-5 space-y-2 text-sm font-bold text-slate-600">
              <li>✅ Guru menerima kode ruangan unik</li>
              <li>✅ Murid masuk dengan kode & nama mereka</li>
              <li>✅ Guru mulai kuis, soal berjalan otomatis</li>
              <li>✅ Lihat papan skor & podium juara secara langsung</li>
            </ul>
          </motion.section>

          {/* KARTU MURID */}
          <motion.section
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6 md:p-8 flex flex-col"
          >
            <div className="flex items-center gap-4 mb-5">
              <span className="text-6xl animate-floaty" style={{ animationDelay: "0.6s" }}>🧒</span>
              <div>
                <h2 className="font-display font-bold text-3xl text-sky-600">Saya Murid</h2>
                <p className="font-bold text-slate-500">Masuk pakai kode dari guru</p>
              </div>
            </div>
            <label className="font-display font-semibold mb-2">Namamu</label>
            <input
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="cth: Andini"
              className="w-full border-2 border-black rounded-2xl px-4 py-3 font-bold text-lg outline-none focus:ring-4 focus:ring-sky-300 bg-sky-50"
            />
            <label className="font-display font-semibold mt-4 mb-2">Kode Ruangan</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
              placeholder="cth: KLMNP"
              maxLength={5}
              className="w-full border-2 border-black rounded-2xl px-4 py-3 font-display font-bold text-2xl tracking-[0.4em] outline-none focus:ring-4 focus:ring-sky-300 bg-sky-50 uppercase"
            />
            <label className="font-display font-semibold mt-4 mb-2">Pilih Avatarmu</label>
            <div className="flex flex-wrap gap-2">
              {AVATARS.slice(0, 12).map((a) => (
                <button
                  key={a}
                  onClick={() => setAvatar(a)}
                  className={`w-12 h-12 text-3xl rounded-2xl border-2 transition-all ${
                    avatar === a
                      ? "border-black bg-yellow-300 shadow-chunky-sm scale-110"
                      : "border-slate-200 bg-slate-50 hover:border-sky-400 hover:scale-105"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
            {studentError && (
              <p className="mt-3 font-bold text-red-600 text-sm animate-pop-in">⚠️ {studentError}</p>
            )}
            <button
              onClick={handleJoin}
              disabled={joining}
              className="pressable mt-5 w-full bg-gradient-to-r from-sky-500 to-blue-600 text-white font-display font-bold text-xl py-4 rounded-2xl border-2 border-black shadow-chunky-blue disabled:opacity-60"
            >
              {joining ? "⏳ Masuk..." : "🎮 MASUK & MAIN!"}
            </button>
            <p className="mt-4 text-sm font-bold text-slate-500 text-center">
              Jawab cepat dapat poin lebih banyak! Makin cepat, makin besar poinnya. 🏅
            </p>
          </motion.section>
        </div>

        {/* Cara main */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-10 bg-white/95 border-2 border-black rounded-3xl shadow-chunky p-6 md:p-8"
        >
          <h3 className="font-display font-bold text-2xl mb-5 text-center">🎯 Cara Mainnya</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            {[
              { emoji: "🔑", title: "1. Ambil Kode", desc: "Guru membuat ruangan, lalu bagikan kode 5 huruf ke kelas." },
              { emoji: "🎒", title: "2. Gabung", desc: "Murid masuk dengan kode, isi nama, dan pilih avatar lucu." },
              { emoji: "⚡", title: "3. Jawab Cepat!", desc: `${QUESTIONS.length} soal, ${QUESTION_TIME} detik tiap soal. Benar = 🎉 confetti, salah = 💣 BOOM!` },
              { emoji: "🏆", title: "4. Jadi Juara", desc: "Poin terbanyak naik podium Juara 1, 2, dan 3. Ayo jadi yang terbaik!" },
            ].map((s) => (
              <div key={s.title} className="rounded-2xl bg-amber-50 border-2 border-dashed border-amber-400 p-4">
                <div className="text-4xl mb-2">{s.emoji}</div>
                <p className="font-display font-bold">{s.title}</p>
                <p className="text-sm font-bold text-slate-600 mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
