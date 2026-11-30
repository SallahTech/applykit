export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="7" fill="#2563EB" />
      <path
        d="M10 7.5h8.5l4.5 4.5v12a1.5 1.5 0 0 1-1.5 1.5h-11.5a1.5 1.5 0 0 1-1.5-1.5v-15a1.5 1.5 0 0 1 1.5-1.5z"
        fill="#fff"
      />
      <path d="M18.5 7.5v3a1.5 1.5 0 0 0 1.5 1.5h3" fill="#BFD3FB" />
      <path
        d="M12.2 18.4l2.6 2.6 5-5.2"
        fill="none"
        stroke="#2563EB"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
