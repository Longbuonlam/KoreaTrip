import { useState } from "react";
import { PiggyBank, Pencil, Receipt, Scale } from "lucide-react";
import { formatMoney } from "@/lib/currency";
import { useTrip } from "@/context/TripContext";
import { BudgetDialog } from "./BudgetDialog";
import { cn } from "@/lib/utils";

export function SummaryCards() {
  const { displayCurrency, budget, budgetDisplay, spentDisplay, remainingDisplay, expenses } = useTrip();
  const [budgetOpen, setBudgetOpen] = useState(false);

  const pct = budgetDisplay > 0 ? Math.min(100, (spentDisplay / budgetDisplay) * 100) : 0;
  const over = remainingDisplay < 0;
  const fmt = (n: number) => formatMoney(n, displayCurrency);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <article className="group rounded-2xl border border-border bg-card p-5 shadow-lift transition-transform duration-300 hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-secondary text-primary"><PiggyBank className="h-4 w-4" /></span>
              Total budget
            </div>
            <button
              type="button"
              onClick={() => setBudgetOpen(true)}
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="Edit budget"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          </div>
          <p className="mt-4 font-display text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">{fmt(budgetDisplay)}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {budget.currency === displayCurrency ? `Set in ${budget.currency}` : `Set as ${formatMoney(budget.amount, budget.currency)}`}
          </p>
        </article>

        <article className="rounded-2xl border border-border bg-card p-5 shadow-lift transition-transform duration-300 hover:-translate-y-0.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-persimmon-soft text-persimmon"><Receipt className="h-4 w-4" /></span>
            Total spent
          </div>
          <p className="mt-4 font-display text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">{fmt(spentDisplay)}</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Budget used">
            <div
              className={cn("h-full rounded-full transition-all duration-700 ease-out", over ? "bg-destructive" : "bg-persimmon")}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {Math.round(budgetDisplay > 0 ? (spentDisplay / budgetDisplay) * 100 : 0)}% of budget · {expenses.length} expense{expenses.length === 1 ? "" : "s"}
          </p>
        </article>

        <article
          className={cn(
            "rounded-2xl border p-5 shadow-lift transition-all duration-300 hover:-translate-y-0.5",
            over ? "border-destructive/30 bg-destructive/5" : "border-jade/20 bg-jade-soft",
          )}
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <span className={cn("grid h-8 w-8 place-items-center rounded-lg bg-card", over ? "text-destructive" : "text-jade")}><Scale className="h-4 w-4" /></span>
            Remaining balance
          </div>
          <p className={cn("mt-4 font-display text-3xl font-bold tabular-nums tracking-tight sm:text-4xl", over ? "text-destructive" : "text-jade")}>
            {over ? "−" : ""}{fmt(Math.abs(remainingDisplay))}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{over ? "Over budget. Time to skip a cafe or two." : "Still available to spend"}</p>
        </article>
      </div>
      <BudgetDialog open={budgetOpen} onOpenChange={setBudgetOpen} />
    </>
  );
}
