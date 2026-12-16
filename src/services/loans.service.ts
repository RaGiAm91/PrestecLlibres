import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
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
    loanDate: data.loanDate,
    returnDate: data.returnDate ?? null,
    status: data.status,
    notes: data.notes ?? "",
    createdAt: typeof data.createdAt === "number" ? data.createdAt : 0,
  };
}

export function subscribeToUserLoans(
  userId: string,
  onChange: (loans: Loan[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const db = getFirebaseDb();
  const q = query(
    collection(db, COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const loans = snapshot.docs.map((d) =>
        toLoan(d.id, d.data() as LoanDocument),
      );
      onChange(loans);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    },
  );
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
