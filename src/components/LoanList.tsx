"use client";

import type { Loan } from "@/types/loan";

interface LoanListProps {
  loans: Loan[];
  currentUserId: string;
  currentUserEmail: string | null;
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

function isOverdue(loan: Loan): boolean {
  if (loan.status !== "loaned" || !loan.dueDate) return false;
  return loan.dueDate < new Date().toISOString().slice(0, 10);
}

export function LoanList({
  loans,
  currentUserId,
  currentUserEmail,
  busyId,
  onReturn,
  onDelete,
}: LoanListProps) {
  if (loans.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-black/15 bg-[var(--bg)]/60 px-6 py-10 text-center">
        <p className="text-sm font-medium text-[var(--ink)]">
          Encara no hi ha cap préstec
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Afegeix-ne un o demana que t&apos;assignin un préstec amb el teu correu.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {loans.map((loan) => {
        const busy = busyId === loan.id;
        const isLoaned = loan.status === "loaned";
        const isOwner = loan.userId === currentUserId;
        const isBorrower =
          !isOwner &&
          !!currentUserEmail &&
          loan.borrowerEmail.toLowerCase() === currentUserEmail.toLowerCase();
        const overdue = isOverdue(loan);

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
                  {isOwner ? (
                    <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-800">
                      Prestat per mi
                    </span>
                  ) : isBorrower ? (
                    <span className="inline-flex items-center rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-violet-800">
                      M&apos;han prestat
                    </span>
                  ) : null}
                  {overdue ? (
                    <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-red-800">
                      Vençut
                    </span>
                  ) : null}
                </div>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {isOwner ? (
                    <>
                      Prestat a{" "}
                      <span className="font-medium text-[var(--ink)]">
                        {loan.borrowerName}
                      </span>
                      {loan.borrowerEmail ? (
                        <span className="text-[var(--muted)]">
                          {" "}
                          ({loan.borrowerEmail})
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <>
                      De{" "}
                      <span className="font-medium text-[var(--ink)]">
                        {loan.borrowerName ? "propietari" : "propietari"}
                      </span>
                      <span className="text-[var(--muted)]">
                        {" "}
                        (prestat a tu)
                      </span>
                    </>
                  )}
                </p>

                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                  <span>Data préstec: {formatDate(loan.loanDate)}</span>
                  <span className={overdue ? "font-medium text-red-700" : ""}>
                    Límit: {formatDate(loan.dueDate)}
                  </span>
                  <span>Retorn: {formatDate(loan.returnDate)}</span>
                </div>
                {loan.notes ? (
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {loan.notes}
                  </p>
                ) : null}
              </div>

              {isOwner ? (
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
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
