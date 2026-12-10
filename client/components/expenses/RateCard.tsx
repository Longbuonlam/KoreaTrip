import { useEffect, useState } from "react";
import { ArrowRightLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_KRW_PER_JPY } from "@/lib/currency";
import { useTrip } from "@/context/TripContext";

export function RateCard() {
  const { krwPerJpy, setKrwPerJpy } = useTrip();
  const [value, setValue] = useState(String(krwPerJpy));

  useEffect(() => {
    setValue(String(krwPerJpy));
  }, [krwPerJpy]);

  const parsed = Number(value);
  const valid = Number.isFinite(parsed) && parsed > 0;
  const dirty = valid && parsed !== krwPerJpy;

  const save = () => {
    if (valid) setKrwPerJpy(Math.round(parsed * 1000) / 1000);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <ArrowRightLeft className="h-4 w-4 text-persimmon" /> Exchange rate
      </div>
      <p className="mt-3 font-display text-lg font-bold">
        ¥1 = ₩{krwPerJpy.toLocaleString("en-US", { maximumFractionDigits: 3 })}
      </p>
      <p className="text-xs text-muted-foreground">
        ₩1,000 ≈ ¥{(1000 / krwPerJpy).toLocaleString("en-US", { maximumFractionDigits: 1 })}
      </p>
      <form
        className="mt-4 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₩</span>
          <Input
            aria-label="Won per 1 yen"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="pl-7"
          />
        </div>
        <Button type="submit" size="sm" disabled={!dirty} className="h-10 rounded-lg">
          Update
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label="Reset to default rate"
          disabled={krwPerJpy === DEFAULT_KRW_PER_JPY}
          onClick={() => setKrwPerJpy(DEFAULT_KRW_PER_JPY)}
          className="h-10 w-10 shrink-0"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">Won per 1 yen. Check your card or exchange desk for today's rate.</p>
    </div>
  );
}
