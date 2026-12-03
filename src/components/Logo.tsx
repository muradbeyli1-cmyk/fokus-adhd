export function Logo({ light, size = 32 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
        <defs>
          <linearGradient id="fk-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6366f1" />
            <stop offset="1" stopColor="#d946ef" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill={light ? "#ffffff" : "url(#fk-g)"} />
        <circle cx="20" cy="20" r="12" fill="none" stroke={light ? "#6366f1" : "#fff"} strokeWidth="2.5" />
        <circle cx="20" cy="20" r="6" fill="none" stroke={light ? "#a855f7" : "#fff"} strokeWidth="2.5" />
        <circle cx="20" cy="20" r="2" fill={light ? "#d946ef" : "#fff"} />
      </svg>
      <span className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
        Fokus<span className={light ? "text-fuchsia-200" : "text-fuchsia-600"}>.</span>
      </span>
    </span>
  );
}
