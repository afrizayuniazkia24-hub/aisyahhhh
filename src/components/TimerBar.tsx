"use client";

import { useEffect, useState } from "react";

export default function TimerBar({
  startedAt,
  durationSeconds = 15,
  onExpire,
}: {
  startedAt: string | null;
  durationSeconds?: number;
  onExpire?: () => void;
}) {
  const [remaining, setRemaining] = useState(durationSeconds);

  useEffect(() => {
    if (!startedAt) {
      setRemaining(durationSeconds);
      return;
    }
    const start = new Date(startedAt).getTime();
    const tick = () => {
      const elapsed = (Date.now() - start) / 1000;
      const left = Math.max(0, durationSeconds - elapsed);
      setRemaining(left);
      if (left <= 0 && onExpire) onExpire();
    };
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [startedAt, durationSeconds, onExpire]);

  const pct = (remaining / durationSeconds) * 100;
  const danger = remaining <= 5;
  const color = danger ? "from-red-500 to-orange-500" : remaining <= 10 ? "from-amber-400 to-orange-500" : "from-green-400 to-emerald-500";

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-display font-semibold text-sm flex items-center gap-1.5">
          <span className={danger ? "animate-wiggle inline-block" : ""}>⏱️</span> Sisa waktu
        </span>
        <span
          className={`font-display font-bold text-2xl leading-none ${
            danger ? "text-red-600 animate-wiggle inline-block" : "text-slate-800"
          }`}
        >
          {Math.ceil(remaining)}<span className="text-sm"> detik</span>
        </span>
      </div>
      <div className="h-5 rounded-full border-2 border-black/80 bg-white overflow-hidden shadow-chunky-sm">
        <div
          className={`h-full bg-gradient-to-r ${color} transition-[width] duration-100 ease-linear`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
