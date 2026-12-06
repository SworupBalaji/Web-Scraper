export default function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill="#E2F66B" />
      <path d="M11 8H8v16h3M21 8h3v16h-3" fill="none" stroke="#0B2A3A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="3" fill="#0B2A3A" />
    </svg>
  );
}
