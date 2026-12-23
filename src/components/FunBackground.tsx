export default function FunBackground() {
  const clouds = [
    { top: "8%", size: 90, duration: "65s", delay: "-12s", opacity: 0.95 },
    { top: "18%", size: 64, duration: "85s", delay: "-40s", opacity: 0.8 },
    { top: "28%", size: 110, duration: "55s", delay: "-28s", opacity: 0.9 },
    { top: "5%", size: 54, duration: "95s", delay: "-60s", opacity: 0.7 },
  ];
  const stars = [
    { top: "12%", left: "8%", delay: "0s" },
    { top: "22%", left: "22%", delay: "0.4s" },
    { top: "9%", left: "44%", delay: "0.8s" },
    { top: "17%", left: "66%", delay: "0.2s" },
    { top: "11%", left: "84%", delay: "1s" },
    { top: "26%", left: "90%", delay: "0.6s" },
    { top: "30%", left: "5%", delay: "1.2s" },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden>
      {/* Langit */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-400 via-sky-300 to-amber-100" />
      {/* Matahari */}
      <div className="absolute -top-10 right-[8%] w-44 h-44 rounded-full bg-yellow-300 shadow-[0_0_80px_30px_rgba(253,224,71,0.55)] animate-bounce-soft" />
      {/* Awan bergerak */}
      {clouds.map((c, i) => (
        <div
          key={i}
          className="absolute animate-cloud"
          style={{
            top: c.top,
            animationDuration: c.duration,
            animationDelay: c.delay,
            opacity: c.opacity,
          }}
        >
          <div
            className="relative bg-white rounded-full"
            style={{ width: c.size, height: c.size * 0.38 }}
          >
            <div className="absolute -top-3 left-4 w-1/2 h-1/2 bg-white rounded-full" />
            <div className="absolute -top-2 right-3 w-2/5 h-2/5 bg-white rounded-full" />
          </div>
        </div>
      ))}
      {/* Bintang */}
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute text-yellow-200 text-2xl animate-twinkle"
          style={{ top: s.top, left: s.left, animationDelay: s.delay }}
        >
          ⭐
        </span>
      ))}
      {/* Ombak bawah */}
      <svg
        className="absolute bottom-0 left-0 w-[200%] animate-wave"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        style={{ height: 90 }}
      >
        <path
          d="M0,64 C120,20 240,20 360,64 C480,108 600,108 720,64 C840,20 960,20 1080,64 C1200,108 1320,108 1440,64 L1440,120 L0,120 Z"
          fill="#0ea5e9"
          opacity="0.9"
        />
        <path
          d="M0,84 C120,48 240,48 360,84 C480,120 600,120 720,84 C840,48 960,48 1080,84 C1200,120 1320,120 1440,84 L1440,120 L0,120 Z"
          fill="#0284c7"
        />
      </svg>
      {/* Kapal / mercusuar pelengkap */}
      <div className="absolute bottom-8 left-6 text-5xl animate-floaty">⛴️</div>
      <div className="absolute bottom-10 right-8 text-5xl animate-floaty" style={{ animationDelay: "1.2s" }}>🏝️</div>
    </div>
  );
}
