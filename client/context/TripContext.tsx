import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { Bow } from "@/components/Bow";
import { convertAmount, DEFAULT_KRW_PER_JPY, formatMoney, type Currency } from "@/lib/currency";
import { SAMPLE_BUDGET, type Budget, type Expense, type Photo } from "@/lib/sample-data";
import { supabase } from "@/lib/supabase";
import {
  createDatabaseRepository,
  localRepository,
  newId,
  type StorageKind,
  type TripData,
  type TripRepository,
} from "@/lib/trip-repository";

const DISPLAY_CURRENCY_KEY = "seoulmate:display-currency";
const databaseRepository = supabase ? createDatabaseRepository(supabase) : null;
const EMPTY: TripData = { budget: SAMPLE_BUDGET, krwPerJpy: DEFAULT_KRW_PER_JPY, expenses: [], photos: [] };

function readDisplayCurrency(): Currency {
  try {
    return localStorage.getItem(DISPLAY_CURRENCY_KEY) === "KRW" ? "KRW" : "JPY";
  } catch {
    return "JPY";
  }
}

interface TripContextValue extends TripData {
  storage: StorageKind;
  displayCurrency: Currency;
  setDisplayCurrency: (c: Currency) => void;
  setBudget: (b: Budget) => Promise<boolean>;
  setKrwPerJpy: (rate: number) => Promise<boolean>;
  addExpense: (e: Omit<Expense, "id">) => Promise<boolean>;
  updateExpense: (id: string, e: Omit<Expense, "id">) => Promise<boolean>;
  deleteExpense: (id: string) => Promise<boolean>;
  restoreExpense: (e: Expense, index: number, photoIds: string[]) => Promise<boolean>;
  addPhoto: (p: Omit<Photo, "id" | "createdAt">) => Promise<boolean>;
  deletePhoto: (id: string) => Promise<boolean>;
  toDisplay: (amount: number, from: Currency) => number;
  fmt: (amount: number, from: Currency) => string;
  budgetDisplay: number;
  spentDisplay: number;
  remainingDisplay: number;
}

const TripContext = createContext<TripContextValue | null>(null);

function TripLoading() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Bow className="h-10 w-16 animate-pulse text-bow" />
        <p className="font-display text-sm font-semibold">Packing your trip…</p>
      </div>
    </div>
  );
}

export function TripProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<TripData | null>(null);
  const [storage, setStorage] = useState<StorageKind>("local");
  const [displayCurrency, setDisplayCurrency] = useState<Currency>(readDisplayCurrency);
  const dataRef = useRef<TripData | null>(null);
  const repoRef = useRef<TripRepository>(localRepository);

  const commit = useCallback((next: TripData) => {
    dataRef.current = next;
    setData(next);
  }, []);

  useEffect(() => {
    async function init() {
      if (databaseRepository) {
        try {
          const loaded = await databaseRepository.load();
          repoRef.current = databaseRepository;
          setStorage("database");
          commit(loaded);
          return;
        } catch (err) {
          toast.warning("Couldn't reach the database", {
            description: `Showing this device's copy instead. ${err instanceof Error ? err.message : ""}`,
          });
        }
      }
      commit(await localRepository.load());
    }
    void init();
  }, [commit]);

  useEffect(() => {
    try {
      localStorage.setItem(DISPLAY_CURRENCY_KEY, displayCurrency);
    } catch {
      // Storage unavailable: the choice simply lasts for this visit.
    }
  }, [displayCurrency]);

  const run = useCallback(
    async (change: (d: TripData) => TripData, persist: (repo: TripRepository, next: TripData) => Promise<void>) => {
      const prev = dataRef.current;
      if (!prev) return false;
      const next = change(prev);
      commit(next);
      try {
        await persist(repoRef.current, next);
        return true;
      } catch (err) {
        commit(prev);
        toast.error("Couldn't save that change", { description: err instanceof Error ? err.message : undefined });
        return false;
      }
    },
    [commit],
  );

  const value = useMemo<TripContextValue>(() => {
    const current = data ?? EMPTY;
    const toDisplay = (amount: number, from: Currency) =>
      convertAmount(amount, from, displayCurrency, current.krwPerJpy);
    const fmt = (amount: number, from: Currency) => formatMoney(toDisplay(amount, from), displayCurrency);
    const budgetDisplay = toDisplay(current.budget.amount, current.budget.currency);
    const spentDisplay = current.expenses.reduce((sum, e) => sum + toDisplay(e.amount, e.currency), 0);

    return {
      ...current,
      storage,
      displayCurrency,
      setDisplayCurrency,
      setBudget: (budget) => run((d) => ({ ...d, budget }), (repo, next) => repo.saveSettings(next)),
      setKrwPerJpy: (krwPerJpy) => run((d) => ({ ...d, krwPerJpy }), (repo, next) => repo.saveSettings(next)),
      addExpense: (e) => {
        const expense: Expense = { ...e, id: newId() };
        return run((d) => ({ ...d, expenses: [expense, ...d.expenses] }), (repo) => repo.createExpense(expense));
      },
      updateExpense: (id, e) => {
        const expense: Expense = { ...e, id };
        return run(
          (d) => ({ ...d, expenses: d.expenses.map((x) => (x.id === id ? expense : x)) }),
          (repo) => repo.updateExpense(expense),
        );
      },
      deleteExpense: (id) =>
        run(
          (d) => ({
            ...d,
            expenses: d.expenses.filter((x) => x.id !== id),
            photos: d.photos.map((p) => (p.expenseId === id ? { ...p, expenseId: undefined } : p)),
          }),
          (repo) => repo.deleteExpense(id),
        ),
      restoreExpense: (expense, index, photoIds) =>
        run(
          (d) => {
            const expenses = [...d.expenses];
            expenses.splice(index, 0, expense);
            return {
              ...d,
              expenses,
              photos: d.photos.map((p) => (photoIds.includes(p.id) ? { ...p, expenseId: expense.id } : p)),
            };
          },
          async (repo) => {
            await repo.createExpense(expense);
            if (photoIds.length) await repo.linkPhotos(photoIds, expense.id);
          },
        ),
      addPhoto: (p) => {
        const photo: Photo = { ...p, id: newId(), createdAt: new Date().toISOString().slice(0, 10) };
        return run((d) => ({ ...d, photos: [photo, ...d.photos] }), (repo) => repo.createPhoto(photo));
      },
      deletePhoto: (id) =>
        run((d) => ({ ...d, photos: d.photos.filter((p) => p.id !== id) }), (repo) => repo.deletePhoto(id)),
      toDisplay,
      fmt,
      budgetDisplay,
      spentDisplay,
      remainingDisplay: budgetDisplay - spentDisplay,
    };
  }, [data, displayCurrency, storage, run]);

  if (!data) return <TripLoading />;

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error("useTrip must be used inside TripProvider");
  return ctx;
}
