"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import FunBackground from "@/components/FunBackground";
import BombEffect from "@/components/BombEffect";
import Leaderboard from "@/components/Leaderboard";
import Podium from "@/components/Podium";
import TimerBar from "@/components/TimerBar";
import { fireConfetti } from "@/lib/celebrate";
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
  myAnswer: { selectedIndex: number; isCorrect: boolean; points: number } | null;
}

interface AnswerResult {
  questionIndex: number;
  selectedIndex: number;
  correct: boolean;
  correctIndex: number;
  points: number;
  explanation: string;
  funFact: string;
}

const LETTERS = ["A", "B", "C", "D"];
const OPTION_STYLES = [
  "from-sky-400 to-blue-500",
  "from-emerald-400 to-green-500",
  "from-amber-400 to-orange-500",
  "from-fuchsia-400 to-purple-500",
];

export default function StudentGame() {
  const params = useParams();
  const router = useRouter();
  const code = String(params.code ?? "").toUpperCase();

  const [me, setMe] = useState<{ playerId: number; name: string; avatar: string } | null>(null);
  const [state, setState] = useState<StateData | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showBomb, setShowBomb] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [timedOut, setTimedOut] = useState<number | null>(null); // questionIndex yang timeout
  const finishedCelebrated = useRef(false);
  const lastQuestionRef = useRef(-1);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`player:${code}`);
      if (raw) setMe(JSON.parse(raw));
      else setError("Kamu belum bergabung. Masuk dulu dengan kode dari gurumu ya!");
    } catch {
      setError("Data pemain tidak ditemukan.");
    }
  }, [code]);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch(`/api/sessions/${code}/state${me ? `?playerId=${me.playerId}` : ""}`);
      if (!res.ok) throw new Error("Ruangan tidak ditemukan.");
      const data: StateData = await res.json();
      setState(data);
      // Soal baru -> reset umpan balik
      if (lastQuestionRef.current !== data.currentQuestion) {
        lastQuestionRef.current = data.currentQuestion;
        setResult(null);
        setTimedOut(null);
      }
      // Pulih dari server jika halaman dimuat ulang setelah menjawab
      if (data.status === "active" && data.myAnswer && !result) {
        setResult({
          questionIndex: data.currentQuestion,
          selectedIndex: data.myAnswer.selectedIndex,
          correct: data.myAnswer.isCorrect,
          correctIndex: -1,
          points: data.myAnswer.points,
          explanation: "",
          funFact: "",
        });
      }
    } catch (e) {
      setError((prev) => prev || (e instanceof Error ? e.message : "Gagal memuat."));
    }
  }, [code, me, result]);

  useEffect(() => {
    if (!me) return;
    fetchState();
    const id = setInterval(fetchState, 1200);
    return () => clearInterval(id);
  }, [me, fetchState]);

  // Perayaan besar saat selesai
  useEffect(() => {
    if (state?.status === "finished" && !finishedCelebrated.current) {
      finishedCelebrated.current = true;
      setTimeout(() => fireConfetti(true), 400);
    }
  }, [state?.status]);

  async function handleAnswer(selectedIndex: number) {
    if (!me || !state?.question || result || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/sessions/${code}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerId: me.playerId,
          questionIndex: state.currentQuestion,
          selectedIndex,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Soal sudah lanjut / waktu habis -> biarkan polling yang mengurus
        await fetchState();
        return;
      }
      const r: AnswerResult = {
        questionIndex: state.currentQuestion,
        selectedIndex,
        correct: data.correct,
        correctIndex: data.correctIndex,
        points: data.points,
        explanation: data.explanation,
        funFact: data.funFact,
      };
      setResult(r);
      if (data.correct) {
        fireConfetti();
      } else {
        setShaking(true);
        setTimeout(() => setShaking(false), 650);
        setShowBomb(true);
      }
      await fetchState();
    } catch {
      /* abaikan, polling akan sinkronkan */
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !me) {
    return (
      <div className="relative min-h-screen">
        <FunBackground />
        <main className="relative z-10 max-w-lg mx-auto px-4 pt-24 text-center">
          <p className="text-6xl mb-4">😢</p>
          <h1 className="font-display font-bold text-3xl mb-3">Ups! Ada yang kurang</h1>
          <p className="font-bold text-slate-700 mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="pressable bg-sky-500 text-white font-display font-bold px-6 py-3 rounded-2xl border-2 border-black shadow-chunky-blue"
          >
            🏠 Ke Beranda
          </button>
        </main>
      </div>
    );
  }

  const players = state?.players ?? [];
  const myRank = me ? players.findIndex((p) => p.id === me.playerId) : -1;
  const myScore = me ? (players.find((p) => p.id === me.playerId)?.score ?? 0) : 0;
  const waiting = state?.status === "waiting";
  const active = state?.status === "active";
  const finished = state?.status === "finished";
  const answered = result?.questionIndex === state?.currentQuestion;
  const isTimeout = timedOut === state?.currentQuestion && !answered;

  function optionClass(i: number): string {
    if (!answered) return `bg-gradient-to-r ${OPTION_STYLES[i]} text-white`;
    if (result?.correctIndex === i) return "bg-gradient-to-r from-green-500 to-emerald-600 text-white ring-4 ring-green-300";
    if (result?.selectedIndex === i) return "bg-gradient-to-r from-red-500 to-rose-600 text-white ring-4 ring-red-300";
    return "bg-slate-200 text-slate-500 opacity-70";
  }

  return (
    <div className={`relative min-h-screen ${shaking ? "animate-shake-hard" : ""}`}>
      <FunBackground />
      <BombEffect show={showBomb} onDone={() => setShowBomb(false)} />

      <main className="relative z-10 max-w-3xl mx-auto px-4 pt-6 pb-40">
        {/* Header pemain */}
        {me && (
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3 bg-white rounded-full border-2 border-black shadow-chunky-sm pl-2 pr-4 py-1.5">
              <span className="text-4xl">{me.avatar}</span>
              <div className="leading-tight">
                <p className="font-display font-bold">{me.name}</p>
                <p className="text-xs font-bold text-slate-500">
                  {state?.teacherName ? `Kelas ${state.teacherName}` : "Siap bermain!"} • Kode {code}
                </p>
              </div>
            </div>
            <div className="bg-yellow-300 rounded-full border-2 border-black shadow-chunky-sm px-4 py-2 font-display font-bold text-right leading-tight">
              <span className="text-lg">{myScore} pts</span>
              <span className="block text-[11px]">{myRank >= 0 ? `Peringkat #${myRank + 1}` : "—"}</span>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* ===== LOBI ===== */}
          {waiting && (
            <motion.div
              key="lobby"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <div className="bg-white rounded-3xl border-2 border-black shadow-chunky p-8">
                <p className="text-7xl mb-4 animate-bounce-soft">🚌</p>
                <h1 className="font-display font-bold text-3xl md:text-4xl mb-2">Kamu sudah masuk!</h1>
                <p className="font-bold text-slate-500 mb-6">
                  {players.length} murid di ruangan • Menunggu guru menekan tombol mulai… 🎉
                </p>
                <div className="flex justify-center flex-wrap gap-2 mb-6">
                  {players.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-display font-semibold border-2 ${
                        p.id === me?.playerId ? "bg-yellow-300 border-yellow-500" : "bg-sky-50 border-sky-300"
                      }`}
                    >
                      <span className="text-2xl">{p.avatar}</span> {p.name}
                    </motion.span>
                  ))}
                </div>
                <div className="rounded-2xl bg-amber-50 border-2 border-dashed border-amber-400 p-4 font-bold text-sm text-slate-700">
                  💡 <strong>Tips:</strong> Jawab makin cepat = poin makin besar! Siap-siap… soal pertama datang!
                </div>
              </div>
            </motion.div>
          )}

          {/* ===== SOAL ===== */}
          {active && state?.question && (
            <motion.div
              key={`q-${state.currentQuestion}`}
              initial={{ opacity: 0, x: 60, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -60 }}
              transition={{ type: "spring", stiffness: 200, damping: 22 }}
            >
              <div className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6 md:p-8">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <span className="font-display font-bold bg-amber-100 border-2 border-amber-400 rounded-full px-3 py-1 text-sm">
                    {state.question.icon} {state.question.topic}
                  </span>
                  <span className="font-display font-bold text-lg">
                    Soal {state.currentQuestion + 1} <span className="text-slate-400">/ {state.totalQuestions}</span>
                  </span>
                </div>

                <h2 className="font-display font-bold text-2xl md:text-3xl leading-snug mb-5">
                  {state.question.question}
                </h2>

                <div className="mb-6">
                  <TimerBar
                    startedAt={state.questionStartedAt}
                    onExpire={() => {
                      if (!answered) setTimedOut(state.currentQuestion);
                    }}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {state.question.options.map((opt, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 * i }}
                      onClick={() => handleAnswer(i)}
                      disabled={answered || submitting || isTimeout}
                      className={`pressable flex items-center gap-3 text-left rounded-2xl border-2 border-black px-4 py-4 font-display font-semibold text-lg disabled:cursor-default ${optionClass(i)} ${
                        !answered ? "shadow-chunky-sm" : ""
                      }`}
                    >
                      <span className="w-9 h-9 shrink-0 rounded-full bg-white/25 border-2 border-white/60 flex items-center justify-center font-bold">
                        {LETTERS[i]}
                      </span>
                      <span className="flex-1">{opt}</span>
                      {answered && result?.correctIndex === i && <span className="text-2xl">✅</span>}
                      {answered && result?.selectedIndex === i && result.correctIndex !== i && <span className="text-2xl">💥</span>}
                    </motion.button>
                  ))}
                </div>

                {/* Umpan balik */}
                <AnimatePresence>
                  {answered && result && (
                    <motion.div
                      initial={{ opacity: 0, y: 16, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={`mt-6 rounded-2xl border-2 p-4 ${
                        result.correct ? "bg-green-50 border-green-500" : "bg-red-50 border-red-400"
                      }`}
                    >
                      {result.correct ? (
                        <p className="font-display font-bold text-xl text-green-700">
                          🎉 BENAR! +{result.points} poin! Kerja bagus, {me?.name}! 🌟
                        </p>
                      ) : result.correctIndex >= 0 ? (
                        <p className="font-display font-bold text-xl text-red-700">
                          💣 BOOM! Itu belum tepat… Jawaban benar: <span className="text-green-700">{LETTERS[result.correctIndex]}. {state.question.options[result.correctIndex]}</span>
                        </p>
                      ) : (
                        <p className="font-display font-bold text-xl text-red-700">
                          💥 {result.correct ? "Hebat!" : "Yah, belum tepat…"} {result.correct ? `+${result.points} poin!` : "Pelajari penjelasannya ya!"}
                        </p>
                      )}
                      {result.explanation && (
                        <p className="font-bold text-slate-700 mt-2 text-sm">📖 {result.explanation}</p>
                      )}
                      {result.funFact && (
                        <p className="font-bold text-amber-700 mt-1 text-sm">💡 Fakta seru: {result.funFact}</p>
                      )}
                      <p className="text-sm font-bold text-slate-500 mt-3 animate-bounce-soft">⏳ Soal berikutnya sebentar lagi…</p>
                    </motion.div>
                  )}
                  {isTimeout && (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 rounded-2xl border-2 border-orange-400 bg-orange-50 p-4 text-center"
                    >
                      <p className="font-display font-bold text-xl text-orange-700">⏰ WAKTU HABIS!</p>
                      <p className="font-bold text-slate-600 text-sm mt-1">Jawabanmu tidak tercatat. Semangat di soal berikutnya ya!</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* ===== FINISH ===== */}
          {finished && (
            <motion.div
              key="finished"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {myRank === 0 && (
                <div className="bg-gradient-to-r from-yellow-300 to-amber-400 rounded-3xl border-2 border-black shadow-chunky p-6 text-center">
                  <p className="text-6xl mb-2 animate-bounce-soft">👑</p>
                  <p className="font-display font-bold text-3xl">KAMU JUARA 1, {me?.name.toUpperCase()}! 🏆</p>
                  <p className="font-bold text-amber-900">Kelas bertepuk tangan untukmu! 🎉🎉🎉</p>
                </div>
              )}
              {myRank === 1 && (
                <div className="bg-gradient-to-r from-slate-200 to-slate-300 rounded-3xl border-2 border-black shadow-chunky p-6 text-center">
                  <p className="text-6xl mb-2 animate-bounce-soft">🥈</p>
                  <p className="font-display font-bold text-3xl">KAMU JUARA 2! Hebat sekali!</p>
                </div>
              )}
              {myRank === 2 && (
                <div className="bg-gradient-to-r from-orange-300 to-amber-400 rounded-3xl border-2 border-black shadow-chunky p-6 text-center">
                  <p className="text-6xl mb-2 animate-bounce-soft">🥉</p>
                  <p className="font-display font-bold text-3xl">KAMU JUARA 3! Kerja bagus!</p>
                </div>
              )}
              {myRank > 2 && (
                <div className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6 text-center">
                  <p className="text-6xl mb-2">🌟</p>
                  <p className="font-display font-bold text-2xl">Kamu peringkat #{myRank + 1} dengan {myScore} poin</p>
                  <p className="font-bold text-slate-500">Hebat sudah berjuang! Latihan lagi, pasti juara! 💪</p>
                </div>
              )}

              <div className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6 md:p-8">
                <h2 className="font-display font-bold text-3xl text-center mb-6">🏆 PODIUM JUARA 🏆</h2>
                <Podium players={players} />
              </div>

              <div className="bg-white rounded-3xl border-2 border-black shadow-chunky p-6">
                <h3 className="font-display font-bold text-2xl mb-4">🏅 Klasemen Akhir</h3>
                <Leaderboard players={players} highlightId={me?.playerId} />
              </div>

              <button
                onClick={() => router.push("/")}
                className="pressable w-full bg-orange-500 text-white font-display font-bold text-xl py-4 rounded-2xl border-2 border-black shadow-chunky-red"
              >
                🔁 Main Lagi di Kuis Lain
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {!state && !error && (
          <p className="text-center font-bold text-white text-xl animate-bounce-soft">⏳ Menghubungkan ke ruangan…</p>
        )}
      </main>
    </div>
  );
}
