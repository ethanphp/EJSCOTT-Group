/** A blue ribbon bow with a green knot, drawn in the sticker style. Decorative only. */
export default function Bow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 160" className={className}>
      <g stroke="#0e1210" strokeWidth="5" strokeLinejoin="round">
        <path d="M100 80 C 60 20, 10 30, 20 70 C 28 104, 70 96, 100 80 Z" fill="#3d63ff" />
        <path d="M100 80 C 140 20, 190 30, 180 70 C 172 104, 130 96, 100 80 Z" fill="#3d63ff" />
        <path d="M92 86 L 70 150 L 86 140 L 96 156 L 104 92 Z" fill="#3d63ff" />
        <path d="M108 86 L 130 150 L 114 140 L 104 156 L 100 92 Z" fill="#3d63ff" />
        <rect x="84" y="64" width="32" height="32" rx="9" fill="#5ee392" />
      </g>
    </svg>
  );
}
