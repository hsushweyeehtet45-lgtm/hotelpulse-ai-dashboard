export default function HealthRing({ score }: { score: number }) {
  const color = score >= 70 ? "#1a9d6c" : score >= 40 ? "#c47d2e" : "#c44040";
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-12 h-12 inline-flex items-center justify-center">
      <svg width="44" height="44" className="absolute inset-0" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="20" cy="20" r={radius} fill="none" stroke="#e2e4ea" strokeWidth="4" />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[11px] font-bold relative z-10" style={{ color }}>
        {score}
      </span>
    </div>
  );
}
