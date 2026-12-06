import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  convertAmount,
  DEFAULT_KRW_PER_JPY,
  formatMoney,
  type Currency,
} from "@/lib/currency";
import {
  SAMPLE_BUDGET,
  SAMPLE_EXPENSES,
  SAMPLE_PHOTOS,
  type Budget,
  type Expense,
  type Photo,
} from "@/lib/sample-data";

const STORAGE_KEY = "seoulmate:v1";

interface PersistedState {
  displayCurrency: Currency;
  budget: Budget;
  krwPerJpy: number;
  expenses: Expense[];
  photos: Photo[];
}

function loadState(): PersistedState {
  const fallback: PersistedState = {
    displayCurrency: "JPY",
    budget: SAMPLE_BUDGET,
    krwPerJpy: DEFAULT_KRW_PER_JPY,
    expenses: SAMPLE_EXPENSES,
    photos: SAMPLE_PHOTOS,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

interface TripContextValue extends PersistedState {
  setDisplayCurrency: (c: Currency) => void;
  setBudget: (b: Budget) => void;
  setKrwPerJpy: (rate: number) => void;
  addExpense: (e: Omit<Expense, "id">) => void;
  updateExpense: (id: string, e: Omit<Expense, "id">) => void;
  deleteExpense: (id: string) => void;
  restoreExpense: (e: Expense, index: number) => void;
  addPhoto: (p: Omit<Photo, "id" | "createdAt">) => void;
  deletePhoto: (id: string) => void;
  toDisplay: (amount: number, from: Currency) => number;
  fmt: (amount: number, from: Currency) => string;
  budgetDisplay: number;
  spentDisplay: number;
  remainingDisplay: number;
}

const TripContext = createContext<TripContextValue | null>(null);

const uid = () => Math.random().toString(36).slice(2, 10);

export function TripProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full (large local photos): keep working in memory.
    }
  }, [state]);

  const { displayCurrency, budget, krwPerJpy, expenses, photos } = state;

  const toDisplay = useCallback(
    (amount: number, from: Currency) => convertAmount(amount, from, displayCurrency, krwPerJpy),
    [displayCurrency, krwPerJpy],
  );
  const fmt = useCallback(
    (amount: number, from: Currency) => formatMoney(toDisplay(amount, from), displayCurrency),
    [toDisplay, displayCurrency],
  );

  const value = useMemo<TripContextValue>(() => {
    const budgetDisplay = toDisplay(budget.amount, budget.currency);
    const spentDisplay = expenses.reduce((sum, e) => sum + toDisplay(e.amount, e.currency), 0);
    return {
      ...state,
      setDisplayCurrency: (c) => setState((s) => ({ ...s, displayCurrency: c })),
      setBudget: (b) => setState((s) => ({ ...s, budget: b })),
      setKrwPerJpy: (rate) => setState((s) => ({ ...s, krwPerJpy: rate })),
      addExpense: (e) => setState((s) => ({ ...s, expenses: [{ ...e, id: uid() }, ...s.expenses] })),
      updateExpense: (id, e) =>
        setState((s) => ({ ...s, expenses: s.expenses.map((x) => (x.id === id ? { ...e, id } : x)) })),
      deleteExpense: (id) => setState((s) => ({ ...s, expenses: s.expenses.filter((x) => x.id !== id) })),
      restoreExpense: (e, index) =>
        setState((s) => {
          const next = [...s.expenses];
          next.splice(index, 0, e);
          return { ...s, expenses: next };
        }),
      addPhoto: (p) =>
        setState((s) => ({
          ...s,
          photos: [{ ...p, id: uid(), createdAt: new Date().toISOString().slice(0, 10) }, ...s.photos],
        })),
      deletePhoto: (id) => setState((s) => ({ ...s, photos: s.photos.filter((x) => x.id !== id) })),
      toDisplay,
      fmt,
      budgetDisplay,
      spentDisplay,
      remainingDisplay: budgetDisplay - spentDisplay,
    };
  }, [state, budget, expenses, toDisplay, fmt]);

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error("useTrip must be used inside TripProvider");
  return ctx;
}
