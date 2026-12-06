import { CATEGORIES } from "@/lib/categories";
import { formatMoney } from "@/lib/currency";
import { useTrip } from "@/context/TripContext";

export function CategoryBreakdown() {
  const { expenses, toDisplay, spentDisplay, displayCurrency } = useTrip();

  const rows = CATEGORIES.map((c) => ({
    ...c,
    total: expenses.filter((e) => e.category === c.id).reduce((s, e) => s + toDisplay(e.amount, e.currency), 0),
  }))
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <h3 className="font-display text-lg font-bold">Where it's going</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Add an expense to see your spending by category.</p>
      ) : (
        <ul className="mt-4 space-y-3.5">
          {rows.map((r) => (
            <li key={r.id}>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-medium"><r.icon className="h-4 w-4 text-muted-foreground" />{r.label}</span>
                <span className="tabular-nums text-muted-foreground">{formatMoney(r.total, displayCurrency)}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div className={`h-full rounded-full transition-all duration-700 ${r.bar}`} style={{ width: `${(r.total / spentDisplay) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
