import { cn } from "@/lib/utils";

/**
 * Self-made 3D-style battery illustration for the sidebar promo card.
 * Fallback for the illustration image, same visual language (soft gradients, floating spheres).
 */
export function PromoIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 120"
      role="img"
      aria-label="Illustration of a charged battery cell"
      className={cn(className)}
    >
      <defs>
        <linearGradient id="pi-body" x1="0" x2="1">
          <stop offset="0" stopColor="#4a2fb0" />
          <stop offset="0.45" stopColor="#8a7bf0" />
          <stop offset="0.7" stopColor="#c9c2fb" />
          <stop offset="1" stopColor="#5b44c8" />
        </linearGradient>
        <linearGradient id="pi-cap" x1="0" x2="1">
          <stop offset="0" stopColor="#2b2b2b" />
          <stop offset="0.5" stopColor="#6b6b6b" />
          <stop offset="1" stopColor="#1e1e1e" />
        </linearGradient>
        <radialGradient id="pi-sphere" cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#f3d6ff" />
          <stop offset="0.5" stopColor="#a04dc9" />
          <stop offset="1" stopColor="#4b1466" />
        </radialGradient>
        <radialGradient id="pi-sphere-2" cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#ffd2b8" />
          <stop offset="0.55" stopColor="#f2600c" />
          <stop offset="1" stopColor="#7a2a00" />
        </radialGradient>
      </defs>
      <g transform="rotate(-28 100 62)">
        <ellipse cx="100" cy="98" rx="20" ry="6" fill="#000" opacity="0.12" />
        <rect x="80" y="26" width="40" height="70" rx="8" fill="url(#pi-body)" />
        <rect x="80" y="26" width="40" height="14" rx="7" fill="url(#pi-cap)" />
        <rect x="92" y="18" width="16" height="10" rx="3" fill="url(#pi-cap)" />
        <path d="M103 48 92 64h8l-3 14 12-17h-8z" fill="#d9f26b" />
        <rect x="86" y="40" width="5" height="52" rx="2.5" fill="#fff" opacity="0.35" />
      </g>
      <circle cx="44" cy="40" r="11" fill="url(#pi-sphere)" />
      <circle cx="160" cy="30" r="7" fill="url(#pi-sphere)" />
      <circle cx="152" cy="86" r="9" fill="url(#pi-sphere-2)" />
      <circle cx="58" cy="92" r="5" fill="url(#pi-sphere)" />
      <circle cx="30" cy="74" r="3.5" fill="#1e1e1e" />
      <circle cx="176" cy="60" r="3" fill="#1e1e1e" />
    </svg>
  );
}
