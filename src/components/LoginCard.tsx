"use client";

interface LoginCardProps {
  onLogin: () => void;
}

export function LoginCard({ onLogin }: LoginCardProps) {
  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-black/10 bg-white/90 p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)] text-xl font-bold text-white">
        PL
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-strong)]">
        PrestecLlibre
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--ink)]">
        Controla els préstecs dels teus llibres
      </h1>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[var(--muted)]">
        Entra amb el teu compte de Google per registrar a qui has deixat cada
        llibre i marcar els retorns quan tornin.
      </p>
      <button
        onClick={onLogin}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-strong)]"
      >
        <GoogleIcon />
        Continua amb Google
      </button>
      <p className="mt-4 text-xs text-[var(--muted)]">
        Les teves dades es guarden de manera privada al teu compte.
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="currentColor"
    >
      <path d="M21.35 11.1H12.18v2.96h5.26c-.23 1.5-1.8 4.4-5.26 4.4-3.17 0-5.76-2.62-5.76-5.86s2.59-5.86 5.76-5.86c1.8 0 3.01.77 3.7 1.43l2.52-2.43C16.8 4.2 14.73 3.2 12.18 3.2 7.1 3.2 3 7.35 3 12.6s4.1 9.4 9.18 9.4c5.3 0 8.82-3.73 8.82-8.98 0-.6-.07-1.06-.15-1.52Z" />
    </svg>
  );
}
