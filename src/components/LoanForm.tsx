"use client";

import { useState } from "react";

export interface LoanFormValues {
  bookTitle: string;
  borrowerName: string;
  borrowerEmail: string;
  loanDate: string;
  dueDate: string;
  notes: string;
}

interface LoanFormProps {
  onSubmit: (values: LoanFormValues) => Promise<void>;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

const initialValues = (): LoanFormValues => ({
  bookTitle: "",
  borrowerName: "",
  borrowerEmail: "",
  loanDate: today(),
  dueDate: "",
  notes: "",
});

export function LoanForm({ onSubmit }: LoanFormProps) {
  const [values, setValues] = useState<LoanFormValues>(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError(null);

    const bookTitle = values.bookTitle.trim();
    const borrowerName = values.borrowerName.trim();
    const borrowerEmail = values.borrowerEmail.trim().toLowerCase();
    const notes = values.notes.trim();

    if (!bookTitle || !borrowerName || !values.loanDate) {
      setLocalError("El títol, la persona i la data són obligatoris.");
      return;
    }

    if (borrowerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(borrowerEmail)) {
      setLocalError("El correu electrònic no és vàlid.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        bookTitle,
        borrowerName,
        borrowerEmail,
        loanDate: values.loanDate,
        dueDate: values.dueDate,
        notes,
      });
      setValues(initialValues());
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "No s'ha pogut desar el préstec.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label
          htmlFor="bookTitle"
          className="mb-1 block text-sm font-medium text-[var(--ink)]"
        >
          Títol del llibre <span className="text-[var(--danger)]">*</span>
        </label>
        <input
          id="bookTitle"
          name="bookTitle"
          type="text"
          required
          value={values.bookTitle}
          onChange={handleChange}
          placeholder="Ex: El petit príncep"
          className="w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-[var(--ink)] outline-none ring-[var(--accent)]/30 placeholder:text-black/30 focus:ring-4"
        />
      </div>

      <div>
        <label
          htmlFor="borrowerName"
          className="mb-1 block text-sm font-medium text-[var(--ink)]"
        >
          Prestat a <span className="text-[var(--danger)]">*</span>
        </label>
        <input
          id="borrowerName"
          name="borrowerName"
          type="text"
          required
          value={values.borrowerName}
          onChange={handleChange}
          placeholder="Nom de la persona"
          className="w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-[var(--ink)] outline-none ring-[var(--accent)]/30 placeholder:text-black/30 focus:ring-4"
        />
      </div>

      <div>
        <label
          htmlFor="borrowerEmail"
          className="mb-1 block text-sm font-medium text-[var(--ink)]"
        >
          Correu de la persona{" "}
          <span className="font-normal text-[var(--muted)]">(opcional)</span>
        </label>
        <input
          id="borrowerEmail"
          name="borrowerEmail"
          type="email"
          value={values.borrowerEmail}
          onChange={handleChange}
          placeholder="persona@exemple.com"
          className="w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-[var(--ink)] outline-none ring-[var(--accent)]/30 placeholder:text-black/30 focus:ring-4"
        />
        <p className="mt-1 text-xs text-[var(--muted)]">
          Si és un usuari registrat, podrà veure aquest préstec.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="loanDate"
            className="mb-1 block text-sm font-medium text-[var(--ink)]"
          >
            Data del préstec <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="loanDate"
            name="loanDate"
            type="date"
            required
            value={values.loanDate}
            onChange={handleChange}
            className="w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-[var(--ink)] outline-none ring-[var(--accent)]/30 focus:ring-4"
          />
        </div>

        <div>
          <label
            htmlFor="dueDate"
            className="mb-1 block text-sm font-medium text-[var(--ink)]"
          >
            Data límit{" "}
            <span className="font-normal text-[var(--muted)]">(opcional)</span>
          </label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            value={values.dueDate}
            onChange={handleChange}
            className="w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-[var(--ink)] outline-none ring-[var(--accent)]/30 focus:ring-4"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="notes"
          className="mb-1 block text-sm font-medium text-[var(--ink)]"
        >
          Notes <span className="font-normal text-[var(--muted)]">(opcional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={2}
          value={values.notes}
          onChange={handleChange}
          placeholder="Edició, estat, etc."
          className="w-full resize-none rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-[var(--ink)] outline-none ring-[var(--accent)]/30 placeholder:text-black/30 focus:ring-4"
        />
      </div>

      {localError ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {localError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Desant..." : "Afegir préstec"}
      </button>
    </form>
  );
}
