/** RAiOSH badge: navy circle, gold ring, gold R with survey crosshair and contour lines. */
export function Badge({ size = 40, gold = "#D9AE4E" }: { size?: number; gold?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="97" fill="#0F2E40" />
      <circle cx="100" cy="100" r="95" fill="none" stroke={gold} strokeWidth="4" />
      <circle cx="100" cy="100" r="86" fill="none" stroke={gold} strokeWidth="1.5" opacity="0.7" />
      <g fill="none" stroke={gold} strokeWidth="2" opacity="0.35" strokeLinecap="round">
        <path d="M44 142 Q100 116 156 142" />
        <path d="M54 156 Q100 134 146 156" />
        <path d="M68 169 Q100 152 132 169" />
      </g>
      <path
        d="M100 18v18 M100 182v-18 M18 100h18 M182 100h-18"
        stroke={gold}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <text
        x="100"
        y="131"
        textAnchor="middle"
        fontFamily="var(--font-montserrat), Montserrat, sans-serif"
        fontWeight="800"
        fontSize="100"
        fill={gold}
      >
        R
      </text>
      <circle cx="100" cy="100" r="3.5" fill="#FFFFFF" />
    </svg>
  );
}

/** Seal version with ring text, for stamps and letterheads. */
export function Seal({ size = 160 }: { size?: number }) {
  const gold = "#D9AE4E";
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="RAiOSH Engineering & Consultancy seal">
      <circle cx="100" cy="100" r="97" fill="#0F2E40" />
      <circle cx="100" cy="100" r="95" fill="none" stroke={gold} strokeWidth="4" />
      <circle cx="100" cy="100" r="74" fill="none" stroke={gold} strokeWidth="1.5" opacity="0.7" />
      <path id="seal-ring" d="M100 15 a85 85 0 1 1 -0.1 0" fill="none" />
      <text fontFamily="var(--font-montserrat), Montserrat, sans-serif" fontWeight="700" fontSize="12" letterSpacing="1.8" fill={gold}>
        <textPath href="#seal-ring">RAiOSH · ENGINEERING &amp; CONSULTANCY · SURVEY ·</textPath>
      </text>
      <g fill="none" stroke={gold} strokeWidth="2" opacity="0.35" strokeLinecap="round">
        <path d="M44 142 Q100 116 156 142" />
        <path d="M54 156 Q100 134 146 156" />
        <path d="M68 169 Q100 152 132 169" />
      </g>
      <path d="M100 30v18 M100 170v-18 M30 100h18 M170 100h-18" stroke={gold} strokeWidth="2.5" strokeLinecap="round" />
      <text x="100" y="131" textAnchor="middle" fontFamily="var(--font-montserrat), Montserrat, sans-serif" fontWeight="800" fontSize="86" fill={gold}>
        R
      </text>
      <circle cx="100" cy="100" r="3.5" fill="#FFFFFF" />
    </svg>
  );
}

/** Wordmark: "RAiOSH" in Montserrat ExtraBold, lowercase i in gold. */
export function Wordmark({ onDark = false, className = "" }: { onDark?: boolean; className?: string }) {
  return (
    <span
      className={`font-display font-extrabold tracking-tight leading-none ${onDark ? "text-white" : "text-navy"} ${className}`}
    >
      RA<span className={onDark ? "text-gold" : "text-gold-ink"}>i</span>OSH
    </span>
  );
}

export function Lockup({ onDark = false, sub = "Engineering & Consultancy" }: { onDark?: boolean; sub?: string }) {
  return (
    <span className="flex items-center gap-3">
      <Badge size={40} />
      <span className="flex flex-col gap-1">
        <Wordmark onDark={onDark} className="text-xl" />
        <span className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${onDark ? "text-mist" : "text-muted"}`}>
          {sub}
        </span>
      </span>
    </span>
  );
}
