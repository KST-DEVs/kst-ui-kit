/*
  Ícono de advertencia: triángulo ámbar con "!" negro.
  Se usa en lugar del círculo en Alert y Toast de tipo "warning".

        ▲
       ╱!╲
      ╱___╲
*/
export function WarningTriangle({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M12 2.8 22 20.2H2z" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M12 9.2v5" stroke="#0a0a0a" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="12" cy="17.4" r="1.35" fill="#0a0a0a" />
    </svg>
  );
}
