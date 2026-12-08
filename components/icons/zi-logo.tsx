export function ZiLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" fill="none" aria-hidden="true">
      <path
        d="M 176 218 L 284 218 L 176 344 L 254 344 Q 332 344 332 266 L 332 232 L 332 344"
        stroke="currentColor"
        strokeWidth="38"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="332" cy="166" r="22" fill="currentColor" />
    </svg>
  );
}
