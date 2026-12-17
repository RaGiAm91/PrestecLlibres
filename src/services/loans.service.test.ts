import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LoanInput } from "@/types/loan";

// --- Firebase mocks (hoisted so vi.mock factories can reference them) ---
const firestoreMocks = vi.hoisted(() => {
  const addDoc = vi.fn();
  const collection = vi.fn((_db: unknown, name: string) => ({ __type: "collection", name }));
  const deleteDoc = vi.fn();
  const doc = vi.fn((_db: unknown, col: string, id: string) => ({ __type: "doc", col, id }));
  const onSnapshot = vi.fn();
  const orderBy = vi.fn((field: string, dir: string) => ({ __type: "orderBy", field, dir }));
  const query = vi.fn((colRef: unknown, ...constraints: unknown[]) => ({
    __type: "query",
    colRef,
    constraints,
  }));
  const serverTimestamp = vi.fn(() => ({ __type: "serverTimestamp" }));
  const updateDoc = vi.fn();
  const where = vi.fn((field: string, op: string, value: unknown) => ({
    __type: "where",
    field,
    op,
    value,
  }));
  return {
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
  };
});

const fakeDb = vi.hoisted(() => ({ __type: "db" }));

vi.mock("firebase/firestore", () => firestoreMocks);

vi.mock("@/lib/firebase/client", () => ({
  getFirebaseDb: vi.fn(() => fakeDb),
}));

import {
  createLoan,
  deleteLoan,
  markLoanReturned,
  subscribeToUserLoans,
  updateLoan,
} from "@/services/loans.service";
import { getFirebaseDb } from "@/lib/firebase/client";

const baseInput: LoanInput = {
  userId: "user-123",
  bookTitle: "El Quixot",
  borrowerName: "Anna",
  borrowerEmail: "anna@example.com",
  loanDate: "2026-04-01",
  dueDate: "2026-04-30",
  returnDate: null,
  status: "loaned",
  notes: "Primera edició",
};

describe("loans.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("subscribeToUserLoans", () => {
    it("subscribes to owned and borrowed loans, merges and sorts by createdAt desc", () => {
      const onChange = vi.fn();
      const onError = vi.fn();
      const unsubOwned = vi.fn();
      const unsubBorrowed = vi.fn();
      firestoreMocks.onSnapshot
        .mockReturnValueOnce(unsubOwned)
        .mockReturnValueOnce(unsubBorrowed);

      const result = subscribeToUserLoans("user-123", "anna@example.com", onChange, onError);

      expect(getFirebaseDb).toHaveBeenCalledTimes(1);
      expect(firestoreMocks.where).toHaveBeenCalledWith("userId", "==", "user-123");
      expect(firestoreMocks.where).toHaveBeenCalledWith("borrowerEmail", "==", "anna@example.com");
      expect(firestoreMocks.query).toHaveBeenCalledTimes(2);
      expect(firestoreMocks.onSnapshot).toHaveBeenCalledTimes(2);

      const ownedCallback = firestoreMocks.onSnapshot.mock.calls[0][1] as (snap: {
        docs: Array<{ id: string; data: () => Record<string, unknown> }>;
      }) => void;
      const borrowedCallback = firestoreMocks.onSnapshot.mock.calls[1][1] as (snap: {
        docs: Array<{ id: string; data: () => Record<string, unknown> }>;
      }) => void;

      ownedCallback({
        docs: [
          {
            id: "loan-1",
            data: () => ({
              userId: "user-123",
              bookTitle: "El Quixot",
              borrowerName: "Anna",
              borrowerEmail: "anna@example.com",
              loanDate: "2026-04-01",
              dueDate: "2026-04-30",
              returnDate: null,
              status: "loaned",
              notes: "Primera edició",
              createdAt: 1000,
            }),
          },
        ],
      });

      // Owned loans are emitted immediately; borrowed loans are merged in later.
      expect(onChange).toHaveBeenCalledWith([
        expect.objectContaining({ id: "loan-1" }),
      ]);

      borrowedCallback({
        docs: [
          {
            id: "loan-2",
            data: () => ({
              userId: "user-999",
              bookTitle: "1984",
              borrowerName: "Joan",
              borrowerEmail: "anna@example.com",
              loanDate: "2026-04-02",
              dueDate: null,
              returnDate: "2026-04-10",
              status: "returned",
              // notes missing on purpose -> defaults to ""
              // createdAt missing on purpose -> defaults to 0
            }),
          },
        ],
      });

      expect(onChange).toHaveBeenLastCalledWith([
        {
          id: "loan-1",
          userId: "user-123",
          bookTitle: "El Quixot",
          borrowerName: "Anna",
          borrowerEmail: "anna@example.com",
          loanDate: "2026-04-01",
          dueDate: "2026-04-30",
          returnDate: null,
          status: "loaned",
          notes: "Primera edició",
          createdAt: 1000,
        },
        {
          id: "loan-2",
          userId: "user-999",
          bookTitle: "1984",
          borrowerName: "Joan",
          borrowerEmail: "anna@example.com",
          loanDate: "2026-04-02",
          dueDate: null,
          returnDate: "2026-04-10",
          status: "returned",
          notes: "",
          createdAt: 0,
        },
      ]);

      result();
      expect(unsubOwned).toHaveBeenCalledTimes(1);
      expect(unsubBorrowed).toHaveBeenCalledTimes(1);
    });

    it("subscribes only to owned loans when email is missing", () => {
      const onChange = vi.fn();
      const unsubOwned = vi.fn();
      firestoreMocks.onSnapshot.mockReturnValueOnce(unsubOwned);

      subscribeToUserLoans("user-123", null, onChange);

      expect(firestoreMocks.onSnapshot).toHaveBeenCalledTimes(1);
      expect(firestoreMocks.where).toHaveBeenCalledTimes(1);
      expect(firestoreMocks.where).toHaveBeenCalledWith("userId", "==", "user-123");
    });

    it("forwards snapshot errors to onError when provided", () => {
      const onChange = vi.fn();
      const onError = vi.fn();
      firestoreMocks.onSnapshot.mockReturnValue(vi.fn());

      subscribeToUserLoans("user-123", "anna@example.com", onChange, onError);

      const errorCallback = firestoreMocks.onSnapshot.mock.calls[0][2] as (e: Error) => void;
      const err = new Error("boom");
      errorCallback(err);

      expect(onError).toHaveBeenCalledWith(err);
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("createLoan", () => {
    it("adds a document to the tasks collection with createdAt metadata", async () => {
      vi.spyOn(Date, "now").mockReturnValue(1_700_000_000_000);
      firestoreMocks.addDoc.mockResolvedValue({ id: "new-loan-id" });

      const id = await createLoan(baseInput);

      expect(firestoreMocks.collection).toHaveBeenCalledWith(fakeDb, "tasks");
      expect(firestoreMocks.addDoc).toHaveBeenCalledTimes(1);
      const [colRef, payload] = firestoreMocks.addDoc.mock.calls[0] as [unknown, Record<string, unknown>];
      expect(colRef).toEqual({ __type: "collection", name: "tasks" });
      expect(payload).toMatchObject({
        ...baseInput,
        createdAt: 1_700_000_000_000,
        createdAtServer: { __type: "serverTimestamp" },
      });
      expect(id).toBe("new-loan-id");
    });
  });

  describe("updateLoan", () => {
    it("updates the target task document with the given partial data", async () => {
      firestoreMocks.updateDoc.mockResolvedValue(undefined);

      await updateLoan("loan-1", { notes: "Actualitzat", bookTitle: "Nou títol" });

      expect(firestoreMocks.doc).toHaveBeenCalledWith(fakeDb, "tasks", "loan-1");
      expect(firestoreMocks.updateDoc).toHaveBeenCalledWith(
        { __type: "doc", col: "tasks", id: "loan-1" },
        { notes: "Actualitzat", bookTitle: "Nou títol" },
      );
    });
  });

  describe("markLoanReturned", () => {
    it("marks the loan as returned with today's date", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-04-16T10:00:00Z"));
      firestoreMocks.updateDoc.mockResolvedValue(undefined);

      await markLoanReturned("loan-9");

      expect(firestoreMocks.updateDoc).toHaveBeenCalledWith(
        { __type: "doc", col: "tasks", id: "loan-9" },
        { status: "returned", returnDate: "2026-04-16" },
      );

      vi.useRealTimers();
    });
  });

  describe("deleteLoan", () => {
    it("deletes the target task document", async () => {
      firestoreMocks.deleteDoc.mockResolvedValue(undefined);

      await deleteLoan("loan-5");

      expect(firestoreMocks.doc).toHaveBeenCalledWith(fakeDb, "tasks", "loan-5");
      expect(firestoreMocks.deleteDoc).toHaveBeenCalledWith({
        __type: "doc",
        col: "tasks",
        id: "loan-5",
      });
    });
  });
});
