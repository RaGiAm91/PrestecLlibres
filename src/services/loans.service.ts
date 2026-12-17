import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { Loan, LoanInput, LoanStatus } from "@/types/loan";

const COLLECTION = "tasks";

type LoanDocument = Omit<Loan, "id">;

function toLoan(id: string, data: LoanDocument): Loan {
  return {
    id,
    userId: data.userId,
    bookTitle: data.bookTitle,
    borrowerName: data.borrowerName,
    borrowerEmail: data.borrowerEmail ?? "",
    loanDate: data.loanDate,
    dueDate: data.dueDate ?? null,
    returnDate: data.returnDate ?? null,
    status: data.status,
    notes: data.notes ?? "",
    createdAt: typeof data.createdAt === "number" ? data.createdAt : 0,
  };
}

function sortLoans(loans: Loan[]): Loan[] {
  return loans.sort((a, b) => b.createdAt - a.createdAt);
}

function mergeById(primary: Loan[], secondary: Loan[]): Loan[] {
  const map = new Map<string, Loan>();
  for (const loan of [...primary, ...secondary]) {
    map.set(loan.id, loan);
  }
  return sortLoans(Array.from(map.values()));
}

export function subscribeToUserLoans(
  userId: string,
  userEmail: string | null,
  onChange: (loans: Loan[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const db = getFirebaseDb();
  const ownedQuery = query(collection(db, COLLECTION), where("userId", "==", userId));

  let ownedLoans: Loan[] = [];
  let borrowedLoans: Loan[] = [];

  const emit = () => {
    onChange(mergeById(ownedLoans, borrowedLoans));
  };

  const unsubOwned = onSnapshot(
    ownedQuery,
    (snapshot) => {
      ownedLoans = snapshot.docs.map((d) => toLoan(d.id, d.data() as LoanDocument));
      emit();
    },
    (error) => {
      if (onError) onError(error);
    },
  );

  let unsubBorrowed: Unsubscribe = () => {};

  if (userEmail) {
    const borrowedQuery = query(
      collection(db, COLLECTION),
      where("borrowerEmail", "==", userEmail),
    );
    unsubBorrowed = onSnapshot(
      borrowedQuery,
      (snapshot) => {
        borrowedLoans = snapshot.docs.map((d) => toLoan(d.id, d.data() as LoanDocument));
        emit();
      },
      (error) => {
        // If rules are not updated yet, keep showing owned loans.
        borrowedLoans = [];
        emit();
        if (onError) {
          const code = (error as { code?: string }).code;
          if (code === "permission-denied") {
            onError(
              new Error(
                "No s'han pogut carregar els préstecs que t'han fet. Publica les regles de Firestore del projecte (firestore.rules) per permetre la lectura per borrowerEmail.",
              ),
            );
          } else {
            onError(error);
          }
        }
      },
    );
  }

  return () => {
    unsubOwned();
    unsubBorrowed();
  };
}

export async function createLoan(input: LoanInput): Promise<string> {
  const db = getFirebaseDb();
  const ref = await addDoc(collection(db, COLLECTION), {
    ...input,
    createdAt: Date.now(),
    createdAtServer: serverTimestamp(),
  });
  return ref.id;
}

export async function updateLoan(
  loanId: string,
  data: Partial<Omit<Loan, "id" | "userId" | "createdAt">>,
): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, COLLECTION, loanId), data);
}

export async function markLoanReturned(loanId: string): Promise<void> {
  await updateLoan(loanId, {
    status: "returned" as LoanStatus,
    returnDate: new Date().toISOString().slice(0, 10),
  });
}

export async function deleteLoan(loanId: string): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, COLLECTION, loanId));
}
