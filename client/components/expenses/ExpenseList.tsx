import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Pencil, Plus, Trash2, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CATEGORIES, CATEGORY_MAP, type CategoryId } from "@/lib/categories";
import { formatMoney } from "@/lib/currency";
import type { Expense } from "@/lib/sample-data";
import { useTrip } from "@/context/TripContext";
import { ExpenseDialog } from "./ExpenseDialog";
import { cn } from "@/lib/utils";

export function ExpenseList() {
  const { expenses, photos, deleteExpense, restoreExpense, displayCurrency, toDisplay } = useTrip();
  const [filter, setFilter] = useState<CategoryId | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);

  const visible = useMemo(
    () =>
      expenses
        .map((e, index) => ({ e, index }))
        .filter(({ e }) => filter === "all" || e.category === filter)
        .sort((a, b) => b.e.date.localeCompare(a.e.date) || a.index - b.index),
    [expenses, filter],
  );

  const openNew = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const remove = async (expense: Expense, index: number) => {
    const photoIds = photos.filter((p) => p.expenseId === expense.id).map((p) => p.id);
    const ok = await deleteExpense(expense.id);
    if (!ok) return;
    toast(`Deleted “${expense.title}”`, {
      action: { label: "Undo", onClick: () => restoreExpense(expense, index, photoIds) },
    });
  };

  return (
    <section aria-labelledby="expenses-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="expenses-heading" className="text-2xl font-bold sm:text-3xl">Expenses</h2>
          <p className="text-sm text-muted-foreground">
            Original amount on the left of each row, converted to {displayCurrency} on the right.
          </p>
        </div>
        <Button onClick={openNew} className="rounded-full bg-primary px-5 text-primary-foreground shadow-soft hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Add expense
        </Button>
      </div>

      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter by category">
        {[{ id: "all" as const, label: "All" }, ...CATEGORIES].map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={filter === c.id}
            onClick={() => setFilter(c.id)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all",
              filter === c.id
                ? "border-primary bg-primary text-primary-foreground shadow-soft"
                : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-3xl bg-secondary text-muted-foreground"><WalletCards className="h-7 w-7" /></span>
          <p className="mt-4 font-display text-lg font-bold">{expenses.length === 0 ? "No expenses yet" : "Nothing in this category"}</p>
          <p className="mt-1 text-sm text-muted-foreground">Log your first purchase and watch the budget update.</p>
          <Button variant="outline" className="mt-5 rounded-full" onClick={openNew}><Plus className="h-4 w-4" /> Add expense</Button>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {visible.map(({ e, index }, i) => {
            const cat = CATEGORY_MAP[e.category];
            const sameCurrency = e.currency === displayCurrency;
            return (
              <li
                key={e.id}
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
                className="group animate-fade-up rounded-3xl border border-border bg-card p-4 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="flex items-start gap-3 sm:items-center sm:gap-4">
                  <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", cat.chip)}>
                    <cat.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold sm:text-base">{e.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {cat.label} · {format(parseISO(e.date), "MMM d, yyyy")}
                    </p>
                    {e.note && <p className="mt-1 line-clamp-1 text-xs italic text-muted-foreground">“{e.note}”</p>}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-lg font-bold tabular-nums">{formatMoney(toDisplay(e.amount, e.currency), displayCurrency)}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {sameCurrency ? `Paid in ${e.currency}` : `Paid ${formatMoney(e.amount, e.currency)}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-0.5 sm:flex-row sm:gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground"
                      aria-label={`Edit ${e.title}`}
                      onClick={() => {
                        setEditing(e);
                        setDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Delete ${e.title}`}
                      onClick={() => remove(e, index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ExpenseDialog open={dialogOpen} onOpenChange={setDialogOpen} expense={editing} />
    </section>
  );
}
