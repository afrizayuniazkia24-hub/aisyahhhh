import { motion } from "framer-motion";

export interface LeaderboardPlayer {
  id: number;
  name: string;
  avatar: string;
  score: number;
  correctCount: number;
}

const RANK_META = [
  { place: 1, medal: "🥇", label: "JUARA 1", bg: "from-yellow-300 to-amber-500", ring: "ring-yellow-300", height: "h-36 md:h-44", text: "text-yellow-900" },
  { place: 2, medal: "🥈", label: "JUARA 2", bg: "from-slate-200 to-slate-400", ring: "ring-slate-300", height: "h-28 md:h-32", text: "text-slate-800" },
  { place: 3, medal: "🥉", label: "JUARA 3", bg: "from-orange-300 to-amber-600", ring: "ring-orange-300", height: "h-24 md:h-28", text: "text-orange-900" },
];

export default function Podium({ players, compact = false }: { players: LeaderboardPlayer[]; compact?: boolean }) {
  const top3 = players.slice(0, 3);
  if (top3.length === 0) return null;
  // Urutan visual podium: 2 - 1 - 3, dengan nomor tempat dari ranking
  const order: { player: LeaderboardPlayer; place: number }[] = [];
  if (top3[1]) order.push({ player: top3[1], place: 2 });
  order.push({ player: top3[0], place: 1 });
  if (top3[2]) order.push({ player: top3[2], place: 3 });

  return (
    <div className="flex items-end justify-center gap-3 md:gap-5">
      {order.map(({ player: p, place }) => {
        const meta = RANK_META[place - 1];
        const isFirst = meta.place === 1;
        return (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 40, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: isFirst ? 0.6 : meta.place === 2 ? 0.3 : 0.9, type: "spring", stiffness: 120, damping: 14 }}
            className="flex flex-col items-center w-28 md:w-40"
          >
            <div className={`text-4xl md:text-5xl mb-1 ${isFirst ? "animate-bounce-soft" : ""}`}>{meta.medal}</div>
            <div
              className={`relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-white ring-4 ${meta.ring} shadow-chunky-sm flex items-center justify-center text-5xl md:text-6xl ${isFirst ? "animate-pulse-ring" : ""}`}
            >
              {p.avatar}
              {isFirst && <span className="absolute -top-4 -right-2 text-3xl animate-wiggle">👑</span>}
            </div>
            <div className="mt-2 text-center">
              <p className="font-display font-semibold text-sm md:text-lg leading-tight truncate max-w-full">{p.name}</p>
              <p className={`font-display font-bold text-xs md:text-sm ${meta.text}`}>
                {meta.label} • {p.score} pts
              </p>
              <p className="text-xs text-slate-600 font-bold">✅ {p.correctCount} benar</p>
            </div>
            <div
              className={`mt-3 w-full ${meta.height} rounded-t-2xl bg-gradient-to-b ${meta.bg} border-2 border-black/80 flex flex-col items-center justify-start pt-2`}
            >
              <span className="font-display font-bold text-3xl md:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.45)]">
                {meta.place}
              </span>
              {!compact && <span className="text-xs font-display font-semibold text-white/90">{p.score} poin</span>}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
