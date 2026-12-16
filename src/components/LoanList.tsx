"use client";

import type { Loan } from "@/types/loan";

interface LoanListProps {
  loans: Loan[];
  busyId: string | null;
  onReturn: (loanId: string) => Promise<void>;
  onDelete: (loanId: string) => Promise<void>;
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  const [y, m, d] = value.split("-");
  if (!y || !m || !d) return value;
  return `${d}/${m}/${y}`;
}

export function LoanList({ loans, busyId, onReturn, onDelete }: LoanListProps) {
  if (loans.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-black/15 bg-[var(--bg)]/60 px-6 py-10 text-center">
        <p className="text-sm font-medium text-[var(--ink)]">
          Encara no hi ha cap préstec
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Afegeix el primer amb el formulari de l&apos;esquerra.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {loans.map((loan) => {
        const busy = busyId === loan.id;
        const isLoaned = loan.status === "loaned";
        return (
          <li
            key={loan.id}
            className="rounded-xl border border-black/10 bg-white p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-[var(--ink)]">
                    {loan.bookTitle}
                  </h3>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                      isLoaned
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {isLoaned ? "En préstec" : "Retornat"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Prestat a{" "}
                  <span className="font-medium text-[var(--ink)]">
                    {loan.borrowerName}
                  </span>
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                  <span>Data préstec: {formatDate(loan.loanDate)}</span>
                  <span>Retorn: {formatDate(loan.returnDate)}</span>
                </div>
                {loan.notes ? (
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {loan.notes}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {isLoaned ? (
                  <button
                    onClick={() => void onReturn(loan.id)}
                    disabled={busy}
                    className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--accent-strong)] disabled:opacity-50"
                  >
                    {busy ? "..." : "Marcar retornat"}
                  </button>
                ) : null}
                <button
                  onClick={() => void onDelete(loan.id)}
                  disabled={busy}
                  className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                  aria-label={`Eliminar préstec de ${loan.bookTitle}`}
                >
                  Eliminar
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
