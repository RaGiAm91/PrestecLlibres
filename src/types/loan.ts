export type LoanStatus = "loaned" | "returned";

export interface Loan {
  id: string;
  userId: string;
  bookTitle: string;
  borrowerName: string;
  borrowerEmail: string;
  loanDate: string;
  dueDate: string | null;
  returnDate: string | null;
  status: LoanStatus;
  notes: string;
  createdAt: number;
}

export type LoanInput = Omit<Loan, "id" | "createdAt">;
