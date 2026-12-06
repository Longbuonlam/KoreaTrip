import { CURRENCIES, CURRENCY_META } from "@/lib/currency";
import { useTrip } from "@/context/TripContext";
import { cn } from "@/lib/utils";

export function CurrencySwitcher({ className }: { className?: string }) {
  const { displayCurrency, setDisplayCurrency } = useTrip();
  return (
    <div
      role="radiogroup"
      aria-label="Display currency"
      className={cn("relative inline-grid grid-cols-2 rounded-full bg-secondary p-1 shadow-inner", className)}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-primary shadow-soft transition-transform duration-300 ease-out",
          displayCurrency === "KRW" && "translate-x-full",
        )}
      />
      {CURRENCIES.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={displayCurrency === c}
          onClick={() => setDisplayCurrency(c)}
          className={cn(
            "relative z-10 flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            displayCurrency === c ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span className="text-base leading-none">{CURRENCY_META[c].symbol}</span>
          {c}
        </button>
      ))}
    </div>
  );
}
