"use client";
// Sillu, the SillyMedia agent mascot. Pure SVG + CSS, no images.
export type Mood = "idle" | "thinking" | "happy" | "celebrate" | "love" | "oops" | "sleepy";

export default function Sillu({ mood = "idle", size = 96, className = "" }: { mood?: Mood; size?: number; className?: string }) {
  return (
    <div
      className={`sillu sillu-${mood} relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Sillu is ${mood === "idle" ? "here" : mood}`}
    >
      <svg viewBox="0 0 120 120" width={size} height={size} className="sillu-body overflow-visible">
        {/* antenna */}
        <line x1="60" y1="22" x2="60" y2="8" stroke="#16140f" strokeWidth="3" strokeLinecap="round" />
        <g className="sillu-antenna">
          {mood === "love" ? (
            <path d="M60 10 l-5 -5 a3.5 3.5 0 0 1 5 -5 a3.5 3.5 0 0 1 5 5 z" fill="#ff4d6d" transform="translate(0 2)" />
          ) : (
            <circle cx="60" cy="7" r="5" fill={mood === "oops" ? "#ff6b6b" : "#ff8a00"} />
          )}
        </g>
        {/* body */}
        <path
          d="M60 20 C92 20 106 42 106 66 C106 94 86 110 60 110 C34 110 14 94 14 66 C14 42 28 20 60 20 Z"
          fill="#ffcc00"
          stroke="#16140f"
          strokeWidth="3"
        />
        {/* little arms */}
        <g className="sillu-arm-left">
          <path d="M16 72 q-10 -2 -12 -12" stroke="#16140f" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
        <g className="sillu-arm-right">
          <path d="M104 72 q10 -2 12 -12" stroke="#16140f" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
        {/* cheeks */}
        <ellipse cx="34" cy="74" rx="7" ry="4.5" fill="#ff9aa2" opacity={mood === "oops" ? 0.3 : 0.8} />
        <ellipse cx="86" cy="74" rx="7" ry="4.5" fill="#ff9aa2" opacity={mood === "oops" ? 0.3 : 0.8} />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
        {mood === "oops" && <path d="M96 40 q4 8 0 12 q-4 -4 0 -12z" fill="#5ec8ff" stroke="#16140f" strokeWidth="1.5" />}
      </svg>

      {mood === "thinking" && (
        <div className="sillu-think absolute -right-3 -top-1 flex gap-0.5 rounded-full border-2 border-brand-ink bg-white px-1.5 py-1">
          <span /> <span /> <span />
        </div>
      )}
      {mood === "sleepy" && <div className="sillu-zzz absolute -right-2 top-0 text-sm font-black">z<sup>z</sup></div>}
      {mood === "celebrate" && (
        <div className="pointer-events-none absolute inset-0">
          {["🎉", "✨", "⭐", "🎊", "✨"].map((e, i) => (
            <span key={i} className={`sillu-confetti sillu-confetti-${i}`}>
              {e}
            </span>
          ))}
        </div>
      )}
      {mood === "love" && (
        <div className="pointer-events-none absolute inset-0">
          {["💛", "❤️", "💛"].map((e, i) => (
            <span key={i} className={`sillu-heart sillu-heart-${i}`}>
              {e}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Eyes({ mood }: { mood: Mood }) {
  if (mood === "happy" || mood === "celebrate") {
    return (
      <g stroke="#16140f" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M38 60 q7 -9 14 0" />
        <path d="M68 60 q7 -9 14 0" />
      </g>
    );
  }
  if (mood === "love") {
    const heart = (x: number) => (
      <path
        d={`M${x} 64 l-7 -7 a4.5 4.5 0 0 1 7 -6 a4.5 4.5 0 0 1 7 6 z`}
        fill="#ff4d6d"
        stroke="#16140f"
        strokeWidth="1.5"
      />
    );
    return (
      <g>
        {heart(45)}
        {heart(75)}
      </g>
    );
  }
  if (mood === "sleepy") {
    return (
      <g stroke="#16140f" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M38 60 h14" />
        <path d="M68 60 h14" />
      </g>
    );
  }
  const look = mood === "thinking" ? { dx: 2, dy: -3 } : { dx: 0, dy: 0 };
  const big = mood === "oops";
  return (
    <g className="sillu-eyes">
      <ellipse cx="45" cy="58" rx={big ? 9 : 8} ry={big ? 11 : 10} fill="#fff" stroke="#16140f" strokeWidth="2.5" />
      <ellipse cx="75" cy="58" rx={big ? 9 : 8} ry={big ? 11 : 10} fill="#fff" stroke="#16140f" strokeWidth="2.5" />
      <circle cx={46 + look.dx} cy={60 + look.dy} r={big ? 3.5 : 4.5} fill="#16140f" />
      <circle cx={76 + look.dx} cy={60 + look.dy} r={big ? 3.5 : 4.5} fill="#16140f" />
      <circle cx={47.5 + look.dx} cy={57.5 + look.dy} r="1.5" fill="#fff" />
      <circle cx={77.5 + look.dx} cy={57.5 + look.dy} r="1.5" fill="#fff" />
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case "oops":
      return <ellipse cx="60" cy="84" rx="5" ry="6" fill="#16140f" />;
    case "thinking":
      return <path d="M53 86 q4 -3 7 -1 t7 -2" stroke="#16140f" strokeWidth="3" fill="none" strokeLinecap="round" />;
    case "sleepy":
      return <ellipse cx="60" cy="84" rx="3" ry="2.5" fill="#16140f" />;
    case "happy":
    case "celebrate":
    case "love":
      return <path d="M48 80 q12 16 24 0 z" fill="#16140f" stroke="#16140f" strokeWidth="2" strokeLinejoin="round" />;
    default:
      return <path d="M50 81 q10 9 20 0" stroke="#16140f" strokeWidth="3" fill="none" strokeLinecap="round" />;
  }
}
