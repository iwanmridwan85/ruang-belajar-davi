import * as React from "react";

// Set ikon garis (line-icon) minimalis & modern. Semua 24x24, stroke currentColor.
const PATHS: Record<string, React.ReactNode> = {
  // ∫ Kalkulus
  integral: (
    <path d="M16 5c0-1-.9-1.7-2-1.7-1.7 0-2.2 1.5-2.2 3.6v10.2c0 2.1-.5 3.6-2.2 3.6-1.1 0-2-.7-2-1.7" />
  ),
  // ⚛ Fisika 1 (atom)
  atom: (
    <>
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="10" ry="4.4" />
      <ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate(120 12 12)" />
    </>
  ),
  // ⚗ Kimia 1 (labu erlenmeyer)
  flask: (
    <>
      <path d="M9 3h6" />
      <path d="M10 3v6.2L4.7 18a2 2 0 0 0 1.8 3h11a2 2 0 0 0 1.8-3L14 9.2V3" />
      <path d="M7.7 14.5h8.6" />
    </>
  ),
  // Matematika Terapan (matriks)
  matrix: (
    <>
      <path d="M7 4H5v16h2" />
      <path d="M17 4h2v16h-2" />
      <circle cx="10" cy="9" r="1" fill="currentColor" stroke="none" />
      <circle cx="14" cy="9" r="1" fill="currentColor" stroke="none" />
      <circle cx="10" cy="15" r="1" fill="currentColor" stroke="none" />
      <circle cx="14" cy="15" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  // Fisika 2 (magnet)
  magnet: (
    <>
      <path d="M5 5v6a7 7 0 0 0 14 0V5" />
      <path d="M5 9h4" />
      <path d="M15 9h4" />
    </>
  ),
  // Kimia 2 (molekul)
  molecule: (
    <>
      <circle cx="6" cy="18" r="2.3" />
      <circle cx="12" cy="6.5" r="2.3" />
      <circle cx="18" cy="16" r="2.3" />
      <path d="M7.7 16.4 10.5 8.4" />
      <path d="M13.8 7.9 16.4 13.8" />
    </>
  ),
  // Materi (buku)
  book: (
    <>
      <path d="M6 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M8 3v18" />
    </>
  ),
  // Rumus (akar/radikal)
  radical: <path d="M3 13l3 7 4-17h11" />,
  // Contoh (pena)
  pencil: (
    <>
      <path d="M4 20h4L19 9a2 2 0 0 0-3-3L5 17v3z" />
      <path d="M14.5 6.5 17.5 9.5" />
    </>
  ),
  // Latihan (target)
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  // Sumber (tautan eksternal)
  link: (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.5" />
    </>
  ),
  // Visualisasi (grafik)
  chart: (
    <>
      <path d="M4 4v16h16" />
      <path d="M7.5 14.5l3.5-4.5 3 3 4.5-6" />
    </>
  ),
  // Guru AI FAB (percik/sparkle)
  sparkles: (
    <>
      <path
        d="M12 3.5 13.7 9.6 19.8 11.3 13.7 13 12 19.1 10.3 13 4.2 11.3 10.3 9.6z"
        fill="currentColor"
        stroke="none"
      />
      <path
        d="M18.5 3.5 19.1 5.6 21.2 6.2 19.1 6.8 18.5 8.9 17.9 6.8 15.8 6.2 17.9 5.6z"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  // Avatar Guru AI (bot)
  bot: (
    <>
      <rect x="4" y="8.5" width="16" height="11.5" rx="3" />
      <path d="M12 8.5V5.2" />
      <circle cx="12" cy="4" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="9.2" cy="14" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="14" r="1.15" fill="currentColor" stroke="none" />
      <path d="M2.5 13v3.5" />
      <path d="M21.5 13v3.5" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <circle cx="12" cy="7.8" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  "chevron-left": <path d="M15 5l-7 7 7 7" />,
  "chevron-right": <path d="M9 5l7 7-7 7" />,
  check: <path d="M5 12.5l4 4L19 6.5" />,
};

export default function Icon({
  name,
  size = 24,
  strokeWidth = 1.75,
  className,
}: {
  name: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const node = PATHS[name];
  if (!node) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {node}
    </svg>
  );
}
