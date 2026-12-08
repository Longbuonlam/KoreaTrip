import type { SupabaseClient } from "@supabase/supabase-js";
import type { CategoryId } from "@/lib/categories";
import { DEFAULT_KRW_PER_JPY, type Currency } from "@/lib/currency";
import {
  SAMPLE_BUDGET,
  SAMPLE_EXPENSES,
  SAMPLE_PHOTOS,
  type Budget,
  type Expense,
  type Photo,
} from "@/lib/sample-data";

export type StorageKind = "database" | "local";

export interface TripData {
  budget: Budget;
  krwPerJpy: number;
  expenses: Expense[];
  photos: Photo[];
}

export interface TripSettings {
  budget: Budget;
  krwPerJpy: number;
}

export interface TripRepository {
  readonly kind: StorageKind;
  load(): Promise<TripData>;
  saveSettings(settings: TripSettings): Promise<void>;
  createExpense(expense: Expense): Promise<void>;
  updateExpense(expense: Expense): Promise<void>;
  deleteExpense(id: string): Promise<void>;
  createPhoto(photo: Photo): Promise<void>;
  deletePhoto(id: string): Promise<void>;
  linkPhotos(photoIds: string[], expenseId: string): Promise<void>;
}

// randomUUID needs a secure context, and the dev server is often opened over plain http.
export function newId(): string {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const LOCAL_KEY = "seoulmate:v1";

function readLocal(): TripData {
  const seed: TripData = {
    budget: SAMPLE_BUDGET,
    krwPerJpy: DEFAULT_KRW_PER_JPY,
    expenses: SAMPLE_EXPENSES,
    photos: SAMPLE_PHOTOS,
  };
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? { ...seed, ...JSON.parse(raw) } : seed;
  } catch {
    return seed;
  }
}

function writeLocal(data: TripData) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
  } catch {
    throw new Error("This browser's storage is full. Remove a photo or connect the database.");
  }
}

export const localRepository: TripRepository = {
  kind: "local",
  async load() {
    return readLocal();
  },
  async saveSettings({ budget, krwPerJpy }) {
    writeLocal({ ...readLocal(), budget, krwPerJpy });
  },
  async createExpense(expense) {
    const d = readLocal();
    writeLocal({ ...d, expenses: [expense, ...d.expenses] });
  },
  async updateExpense(expense) {
    const d = readLocal();
    writeLocal({ ...d, expenses: d.expenses.map((x) => (x.id === expense.id ? expense : x)) });
  },
  async deleteExpense(id) {
    const d = readLocal();
    writeLocal({
      ...d,
      expenses: d.expenses.filter((x) => x.id !== id),
      photos: d.photos.map((p) => (p.expenseId === id ? { ...p, expenseId: undefined } : p)),
    });
  },
  async createPhoto(photo) {
    const d = readLocal();
    writeLocal({ ...d, photos: [photo, ...d.photos] });
  },
  async deletePhoto(id) {
    const d = readLocal();
    writeLocal({ ...d, photos: d.photos.filter((p) => p.id !== id) });
  },
  async linkPhotos(photoIds, expenseId) {
    const d = readLocal();
    writeLocal({
      ...d,
      photos: d.photos.map((p) => (photoIds.includes(p.id) ? { ...p, expenseId } : p)),
    });
  },
};

const TRIP_ID = "main";

interface ExpenseRow {
  id: string;
  title: string;
  category: CategoryId;
  amount: number | string;
  currency: Currency;
  expense_date: string;
  note: string | null;
}

interface PhotoRow {
  id: string;
  url: string;
  caption: string;
  expense_id: string | null;
  taken_on: string;
  source: Photo["source"];
}

interface SettingsRow {
  budget_amount: number | string;
  budget_currency: Currency;
  krw_per_jpy: number | string;
}

const toExpense = (r: ExpenseRow): Expense => ({
  id: r.id,
  title: r.title,
  category: r.category,
  amount: Number(r.amount),
  currency: r.currency,
  date: r.expense_date,
  note: r.note ?? undefined,
});

const toPhoto = (r: PhotoRow): Photo => ({
  id: r.id,
  url: r.url,
  caption: r.caption,
  expenseId: r.expense_id ?? undefined,
  createdAt: r.taken_on,
  source: r.source,
});

const expenseToRow = (e: Expense) => ({
  id: e.id,
  title: e.title,
  category: e.category,
  amount: e.amount,
  currency: e.currency,
  expense_date: e.date,
  note: e.note ?? null,
});

const photoToRow = (p: Photo) => ({
  id: p.id,
  url: p.url,
  caption: p.caption,
  expense_id: p.expenseId ?? null,
  taken_on: p.createdAt,
  source: p.source,
});

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

// Inserts the sample trip only the first time: the settings insert is the claim, so
// a second device or a repeated load does nothing.
async function seedIfNew(db: SupabaseClient) {
  const claim = await db
    .from("trip_settings")
    .upsert(
      {
        id: TRIP_ID,
        budget_amount: SAMPLE_BUDGET.amount,
        budget_currency: SAMPLE_BUDGET.currency,
        krw_per_jpy: DEFAULT_KRW_PER_JPY,
      },
      { onConflict: "id", ignoreDuplicates: true },
    )
    .select("id");
  check(claim.error);
  if (!claim.data?.length) return;

  const expenseRows = SAMPLE_EXPENSES.map((e) => ({ ...expenseToRow(e), id: newId() }));
  const expenseIds = new Map(SAMPLE_EXPENSES.map((e, i) => [e.id, expenseRows[i].id] as const));
  const photoRows = SAMPLE_PHOTOS.map((p) => ({
    ...photoToRow(p),
    id: newId(),
    expense_id: p.expenseId ? (expenseIds.get(p.expenseId) ?? null) : null,
  }));

  check((await db.from("expenses").insert(expenseRows)).error);
  check((await db.from("photos").insert(photoRows)).error);
}

export function createDatabaseRepository(db: SupabaseClient): TripRepository {
  return {
    kind: "database",
    async load() {
      await seedIfNew(db);
      const [settings, expenses, photos] = await Promise.all([
        db.from("trip_settings").select("budget_amount, budget_currency, krw_per_jpy").eq("id", TRIP_ID).single(),
        db.from("expenses").select("*").order("expense_date", { ascending: false }).order("created_at", { ascending: false }),
        db.from("photos").select("*").order("taken_on", { ascending: false }).order("created_at", { ascending: false }),
      ]);
      check(settings.error);
      check(expenses.error);
      check(photos.error);

      const s = settings.data as SettingsRow;
      return {
        budget: { amount: Number(s.budget_amount), currency: s.budget_currency },
        krwPerJpy: Number(s.krw_per_jpy),
        expenses: (expenses.data as ExpenseRow[]).map(toExpense),
        photos: (photos.data as PhotoRow[]).map(toPhoto),
      };
    },
    async saveSettings({ budget, krwPerJpy }) {
      check(
        (
          await db.from("trip_settings").upsert({
            id: TRIP_ID,
            budget_amount: budget.amount,
            budget_currency: budget.currency,
            krw_per_jpy: krwPerJpy,
          })
        ).error,
      );
    },
    async createExpense(expense) {
      check((await db.from("expenses").insert(expenseToRow(expense))).error);
    },
    async updateExpense(expense) {
      check((await db.from("expenses").update(expenseToRow(expense)).eq("id", expense.id)).error);
    },
    async deleteExpense(id) {
      check((await db.from("expenses").delete().eq("id", id)).error);
    },
    async createPhoto(photo) {
      check((await db.from("photos").insert(photoToRow(photo))).error);
    },
    async deletePhoto(id) {
      check((await db.from("photos").delete().eq("id", id)).error);
    },
    async linkPhotos(photoIds, expenseId) {
      check((await db.from("photos").update({ expense_id: expenseId }).in("id", photoIds)).error);
    },
  };
}
