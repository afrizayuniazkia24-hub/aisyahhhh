"use client";

import { useEffect, useState } from "react";

/**
 * Overlay ledakan bom: 💣 membesar, lalu 💥 + getaran layar + kilat merah.
 * Muncul selama ~1.8 detik lalu menghilang sendiri.
 */
export default function BombEffect({ show, onDone }: { show: boolean; onDone?: () => void }) {
  const [phase, setPhase] = useState<"bomb" | "boom" | "hide">("hide");

  useEffect(() => {
    if (!show) return;
    setPhase("bomb");
    const t1 = setTimeout(() => setPhase("boom"), 550);
    const t2 = setTimeout(() => {
      setPhase("hide");
      onDone?.();
    }, 1900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [show, onDone]);

  if (!show && phase === "hide") return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center pointer-events-none">
      {phase === "boom" && <div className="absolute inset-0 bg-red-500 animate-flash-red" />}
      {phase === "bomb" && (
        <div className="animate-bomb-grow text-[11rem] leading-none select-none">💣</div>
      )}
      {phase === "boom" && (
        <div className="relative flex items-center justify-center select-none">
          <div className="absolute text-[16rem] leading-none animate-explosion">💥</div>
          <div className="relative animate-pop-in text-center">
            <div className="font-display text-5xl md:text-6xl font-bold text-red-600 drop-shadow-[0_4px_0_rgba(0,0,0,0.6)]">
              BOOM! 💥
            </div>
            <p className="font-display text-xl md:text-2xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.6)] mt-2">
              Jawabanmu meledak! Coba lagi ya! 😅
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
