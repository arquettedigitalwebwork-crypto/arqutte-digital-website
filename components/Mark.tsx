/** The place where the 3D letter A stands. The flat logo mark inside shows only when a device cannot draw 3D. */
export default function Mark({ id }: { id: string }) {
  return (
    <div className="anchor" id={id} aria-hidden="true">
      <svg viewBox="0 0 1.343 1">
        <linearGradient id={`${id}-fire`} x1="0" y1="0" x2=".35" y2="1">
          <stop stopColor="#ee1f22" /><stop offset=".45" stopColor="#ff4f22" /><stop offset="1" stopColor="#ff9417" />
        </linearGradient>
        <path className="l" d="M.01 1h.245L.653.2615.529.0383z" />
        <path fill={`url(#${id}-fire)`} d="M.529.026.548 0h.166q.072 0 .121.089L1.333 1h-.16q-.116 0-.1845-.126z" />
      </svg>
    </div>
  );
}
