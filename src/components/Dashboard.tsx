"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { Loan } from "@/types/loan";
import {
  createLoan,
  deleteLoan,
  markLoanReturned,
  subscribeToUserLoans,
} from "@/services/loans.service";
import { LoanForm } from "@/components/LoanForm";
import { LoanList } from "@/components/LoanList";
import { LoginCard } from "@/components/LoginCard";

export function Dashboard() {
  const { user, loading, loginWithGoogle, logout } = useAuth();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }
    const unsubscribe = subscribeToUserLoans(
      user.uid,
      user.email,
      (nextLoans) => {
        setLoans(nextLoans);
        setError(null);
      },
      (err) => {
        setError(err.message);
      },
    );
    return () => {
      unsubscribe();
    };
  }, [user]);

  const visibleLoans = user ? loans : [];
  const lentLoans = visibleLoans.filter((l) => l.userId === user?.uid);
  const borrowedLoans = visibleLoans.filter((l) => l.userId !== user?.uid);
  const activeLent = lentLoans.filter((l) => l.status === "loaned").length;
  const activeBorrowed = borrowedLoans.filter((l) => l.status === "loaned").length;

  const handleCreate = async (data: {
    bookTitle: string;
    borrowerName: string;
    borrowerEmail: string;
    loanDate: string;
    dueDate: string;
    notes: string;
  }) => {
    if (!user) return;
    setError(null);
    await createLoan({
      userId: user.uid,
      bookTitle: data.bookTitle,
      borrowerName: data.borrowerName,
      borrowerEmail: data.borrowerEmail,
      loanDate: data.loanDate,
      dueDate: data.dueDate || null,
      returnDate: null,
      status: "loaned",
      notes: data.notes,
    });
  };

  const handleLogin = async () => {
    setError(null);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No s'ha pogut iniciar sessió.");
    }
  };

  const handleReturn = async (loanId: string) => {
    setBusyId(loanId);
    setError(null);
    try {
      await markLoanReturned(loanId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconegut");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (loanId: string) => {
    setBusyId(loanId);
    setError(null);
    try {
      await deleteLoan(loanId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconegut");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-black/10 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-lg font-bold text-white shadow-sm">
              PL
            </div>
            <div>
              <p className="text-lg font-semibold leading-tight tracking-tight text-[var(--ink)]">
                PrestecLlibre
              </p>
              <p className="text-sm text-[var(--muted)]">
                Gestió de préstecs de llibres
              </p>
            </div>
          </div>

          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-[var(--ink)]">
                  {user.displayName ?? "Usuari"}
                </p>
                <p className="text-xs text-[var(--muted)]">{user.email}</p>
              </div>
              <button
                onClick={() => void logout()}
                className="rounded-lg border border-black/15 px-3 py-2 text-sm font-medium text-[var(--ink)] transition hover:bg-black/5"
              >
                Tancar sessió
              </button>
            </div>
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        {loading ? (
          <div className="rounded-2xl border border-black/10 bg-white/80 p-10 text-center text-[var(--muted)] shadow-sm">
            Carregant sessió...
          </div>
        ) : !user ? (
          <div className="space-y-4">
            {error ? (
              <div className="mx-auto max-w-lg rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}
            <LoginCard onLogin={() => void handleLogin()} />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
            <div className="min-w-0 space-y-6">
              <section className="rounded-2xl border border-black/10 bg-white/90 p-5 shadow-sm">
                <h2 className="mb-1 text-base font-semibold text-[var(--ink)]">
                  Nou préstec
                </h2>
                <p className="mb-4 text-sm text-[var(--muted)]">
                  Registra qui s&apos;enduu quin llibre. Si poses el seu correu, el podrà veure.
                </p>
                <LoanForm onSubmit={handleCreate} />
              </section>

              <section className="rounded-2xl border border-black/10 bg-[var(--accent)]/6 p-5">
                <p className="text-sm font-medium text-[var(--accent-strong)]">
                  Resum
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/80 p-3">
                    <p className="text-2xl font-semibold text-[var(--ink)]">
                      {activeLent}
                    </p>
                    <p className="text-xs text-[var(--muted)]">Prestats per mi</p>
                  </div>
                  <div className="rounded-xl bg-white/80 p-3">
                    <p className="text-2xl font-semibold text-[var(--ink)]">
                      {activeBorrowed}
                    </p>
                    <p className="text-xs text-[var(--muted)]">M&apos;han prestat</p>
                  </div>
                </div>
              </section>
            </div>

            <section className="min-w-0 rounded-2xl border border-black/10 bg-white/90 p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-[var(--ink)]">
                    Els meus préstecs
                  </h2>
                  <p className="text-sm text-[var(--muted)]">
                    Llibres que has prestat i llibres que t&apos;han prestat.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-medium text-[var(--accent-strong)]">
                  {visibleLoans.length} total
                </span>
              </div>

              {error ? (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </div>
              ) : null}

              <LoanList
                loans={visibleLoans}
                currentUserId={user.uid}
                currentUserEmail={user.email}
                busyId={busyId}
                onReturn={handleReturn}
                onDelete={handleDelete}
              />
            </section>
          </div>
        )}
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-8 pt-2 text-center text-xs text-[var(--muted)]">
        Dades guardades de forma segura a Firestore per a cada usuari.
      </footer>
    </div>
  );
}
