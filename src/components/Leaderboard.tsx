import { motion } from "framer-motion";
import type { LeaderboardPlayer } from "./Podium";

const RANK_ICONS = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];

export default function Leaderboard({
  players,
  highlightId,
  showRank = true,
}: {
  players: LeaderboardPlayer[];
  highlightId?: number | null;
  showRank?: boolean;
}) {
  if (players.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 font-bold">
        <p className="text-4xl mb-2">👀</p>
        Belum ada pemain yang bergabung.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {players.map((p, i) => {
        const isMe = highlightId === p.id;
        const top = i < 3;
        return (
          <motion.div
            key={p.id}
            layout
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 ${
              isMe
                ? "bg-yellow-300 border-yellow-500 shadow-chunky-sm"
                : top
                  ? "bg-amber-50 border-amber-300"
                  : "bg-white border-slate-200"
            }`}
          >
            {showRank && (
              <span className="w-8 text-center text-xl shrink-0">{RANK_ICONS[i] ?? `${i + 1}`}</span>
            )}
            <span className="text-3xl shrink-0">{p.avatar}</span>
            <div className="flex-1 min-w-0">
              <p className="font-display font-semibold truncate">
                {p.name} {isMe && <span className="text-xs">(Kamu)</span>}
              </p>
              <p className="text-xs font-bold text-slate-500">✅ {p.correctCount} benar</p>
            </div>
            <span className="font-display font-bold text-lg shrink-0">{p.score} <span className="text-xs">pts</span></span>
          </motion.div>
        );
      })}
    </div>
  );
}
