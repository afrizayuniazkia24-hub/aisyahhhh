import confetti from "canvas-confetti";

const COLORS = ["#fbbf24", "#f97316", "#22c55e", "#38bdf8", "#e879f9", "#ef4444"];

export function fireConfetti(big = false) {
  const defaults = { origin: { y: 0.7 }, colors: COLORS, zIndex: 9999 };
  // Ledakan tengah layar
  confetti({ ...defaults, particleCount: big ? 220 : 130, spread: 100, startVelocity: 42 });
  // Hujan dari kiri & kanan
  setTimeout(() => {
    confetti({ ...defaults, particleCount: big ? 120 : 70, angle: 60, spread: 60, origin: { x: 0, y: 0.8 } });
    confetti({ ...defaults, particleCount: big ? 120 : 70, angle: 120, spread: 60, origin: { x: 1, y: 0.8 } });
  }, 220);
  // Meriam atas
  setTimeout(() => {
    confetti({ ...defaults, particleCount: big ? 150 : 80, spread: 130, startVelocity: 55, origin: { y: 0.4 } });
    confetti({ ...defaults, shapes: ["star"], particleCount: 40, spread: 90, scalar: 1.3, origin: { y: 0.3 } });
  }, 450);
}

export function fireSmallConfetti() {
  confetti({
    particleCount: 70,
    spread: 80,
    startVelocity: 35,
    origin: { y: 0.6 },
    colors: COLORS,
    zIndex: 9999,
  });
}
