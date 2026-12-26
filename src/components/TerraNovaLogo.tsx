import { useId } from "react";

type TerraNovaLogoProps = {
  theme?: "dark" | "light";
  compact?: boolean;
};

function safeSvgId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "");
}

export function TerraNovaLogo({ theme = "dark", compact = false }: TerraNovaLogoProps) {
  const uid = safeSvgId(useId());
  const glowId = `tn-glow-${uid}`;
  const globeId = `tn-globe-${uid}`;
  const ringId = `tn-ring-${uid}`;
  const landId = `tn-land-${uid}`;
  const clipId = `tn-clip-${uid}`;

  const ink = theme === "light" ? "#0f172a" : "#f8fbff";
  const muted = theme === "light" ? "#0369a1" : "#7dd3fc";
  const disc = theme === "light" ? "#071827" : "#030b14";
  const rim = theme === "light" ? "#0284c7" : "#22d3ee";

  return (
    <svg
      className={compact ? "terranova-logo compact" : "terranova-logo"}
      viewBox={compact ? "0 0 64 64" : "0 0 328 64"}
      role="img"
      aria-label="TerraNova"
      focusable="false"
    >
      <defs>
        <radialGradient id={glowId} cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.42" />
          <stop offset="62%" stopColor="#0e7490" stopOpacity="0.12" />
          <stop offset="100%" stopColor={disc} stopOpacity="1" />
        </radialGradient>
        <linearGradient id={globeId} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#164e63" />
          <stop offset="55%" stopColor="#0e7490" />
          <stop offset="100%" stopColor="#083344" />
        </linearGradient>
        <linearGradient id={ringId} x1="0%" y1="20%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="58%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#f5b942" />
        </linearGradient>
        <linearGradient id={landId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bbf7d0" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
        <clipPath id={clipId}>
          <circle cx="32" cy="32" r="16.2" />
        </clipPath>
      </defs>

      <g>
        <circle cx="32" cy="32" r="30.2" fill={disc} />
        <circle cx="32" cy="32" r="30.2" fill={`url(#${glowId})`} />
        <circle cx="32" cy="32" r="28.6" fill="none" stroke={rim} strokeWidth="1.35" />
        <circle
          cx="32"
          cy="32"
          r="25.8"
          fill="none"
          stroke="#f5b942"
          strokeOpacity="0.62"
          strokeWidth="0.75"
          strokeDasharray="1.6 2.8"
        />

        <ellipse
          cx="32"
          cy="32"
          rx="27.4"
          ry="10.6"
          fill="none"
          stroke={`url(#${ringId})`}
          strokeWidth="1.45"
          transform="rotate(-26 32 32)"
        />
        <path
          d="M10.8 39.6c6.4 8.6 16.2 13.2 26.8 12.2"
          fill="none"
          stroke="#f5b942"
          strokeOpacity="0.9"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <ellipse
          cx="32"
          cy="32"
          rx="26.2"
          ry="8.6"
          fill="none"
          stroke="#67e8f9"
          strokeOpacity="0.78"
          strokeWidth="1.05"
          transform="rotate(32 32 32)"
        />

        <circle cx="32" cy="32" r="16.4" fill={`url(#${globeId})`} stroke="#a5f3fc" strokeWidth="1.1" />
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx="32" cy="32" rx="16.4" ry="6" fill="none" stroke="#bae6fd" strokeOpacity="0.55" strokeWidth="0.65" />
          <ellipse cx="32" cy="32" rx="16.4" ry="11.2" fill="none" stroke="#7dd3fc" strokeOpacity="0.4" strokeWidth="0.6" />
          <ellipse cx="32" cy="32" rx="6.4" ry="16.4" fill="none" stroke="#bae6fd" strokeOpacity="0.55" strokeWidth="0.65" />
          <ellipse cx="32" cy="32" rx="11.4" ry="16.4" fill="none" stroke="#7dd3fc" strokeOpacity="0.4" strokeWidth="0.6" />
          <path d="M15.6 32h32.8" fill="none" stroke="#e0f2fe" strokeOpacity="0.5" strokeWidth="0.65" />
          <path
            d="M23.4 23.2c1.8-2.4 5.2-2.8 7.2-1.1 1.4 1.2 1.2 3.1-.4 4.1-1.8 1.1-2.2-.2-4.1.6-2.2.9-4.2-.4-3.8-2.2.2-.6.6-1.1 1.1-1.4Z"
            fill={`url(#${landId})`}
          />
          <path
            d="M33.2 21.8c3.4-.8 6.8 1.1 7.6 3.8.6 2-.6 3.6-2.6 4-1.5.3-2.2-.8-3.8.1-2.1 1.2-4.4-.2-4.1-2.4.3-2.3 1.2-4.8 2.9-5.5Z"
            fill={`url(#${landId})`}
          />
          <path
            d="M26.6 35.4c2.8-1.2 6.6.1 7.6 2.4.8 1.8-.4 3.6-2.4 4-2.3.5-3.4-1-5.4-.3-1.8.6-3.2-.8-2.6-2.6.4-1.4 1.4-2.8 2.8-3.5Z"
            fill={`url(#${landId})`}
          />
          <path
            d="M38.4 34.8c2.1.1 3.6 1.8 3.3 3.6-.3 1.6-1.9 2.5-3.4 2-.1.1-1.8-1.8-1.3-3.4.3-1.2 1-2.2 1.4-2.2Z"
            fill={`url(#${landId})`}
          />
        </g>

        <circle cx="50.2" cy="17.8" r="2.05" fill="#f5b942" />
        <circle cx="50.2" cy="17.8" r="3.35" fill="none" stroke="#fde68a" strokeOpacity="0.75" strokeWidth="0.7" />
        <circle cx="15.6" cy="45.6" r="1.3" fill="#67e8f9" />
      </g>

      {compact ? null : (
        <g>
          <text
            x="74"
            y="29.5"
            fill={ink}
            fontFamily='"Segoe UI", "Avenir Next", system-ui, sans-serif'
            fontSize="22"
            fontWeight="800"
            letterSpacing="3.6"
          >
            TERRANOVA
          </text>
          <rect x="74" y="34.2" width="118" height="1.2" fill={rim} opacity="0.85" />
          <text
            x="74"
            y="47"
            fill={muted}
            fontFamily='ui-monospace, "Cascadia Code", "SF Mono", Menlo, Consolas, monospace'
            fontSize="8.2"
            fontWeight="700"
            letterSpacing="1.55"
          >
            2030 WORLD STRATEGY SIMULATOR
          </text>
        </g>
      )}
    </svg>
  );
}
