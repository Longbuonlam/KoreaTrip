import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { CURRENCIES, CURRENCY_META, type Currency } from "@/lib/currency";
import type { Expense } from "@/lib/sample-data";
import { useTrip } from "@/context/TripContext";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense?: Expense | null;
}

const today = () => new Date().toISOString().slice(0, 10);

export function ExpenseDialog({ open, onOpenChange, expense }: Props) {
  const { addExpense, updateExpense, displayCurrency } = useTrip();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CategoryId>("food");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<Currency>("KRW");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ title?: string; amount?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setTitle(expense?.title ?? "");
    setCategory(expense?.category ?? "food");
    setAmount(expense ? String(expense.amount) : "");
    setCurrency(expense?.currency ?? displayCurrency);
    setDate(expense?.date ?? today());
    setNote(expense?.note ?? "");
  }, [open, expense, displayCurrency]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    const next: typeof errors = {};
    if (!title.trim()) next.title = "Give this expense a name";
    if (!amount || !Number.isFinite(value) || value <= 0) next.amount = "Enter an amount greater than 0";
    setErrors(next);
    if (Object.keys(next).length) return;

    const payload = { title: title.trim(), category, amount: value, currency, date, note: note.trim() || undefined };
    setSaving(true);
    const ok = expense ? await updateExpense(expense.id, payload) : await addExpense(payload);
    setSaving(false);
    if (ok) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl">{expense ? "Edit expense" : "Add expense"}</DialogTitle>
          <DialogDescription>Enter the amount in the currency you actually paid with.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="exp-title">Title</Label>
            <Input id="exp-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Tteokbokki at Gwangjang" />
            {errors.title && <p className="text-xs font-medium text-destructive">{errors.title}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as CategoryId)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      <span className="flex items-center gap-2"><c.icon className="h-4 w-4" />{c.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="exp-date">Date</Label>
              <Input id="exp-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exp-amount">Amount</Label>
            <div className="flex gap-2">
              <Input id="exp-amount" inputMode="decimal" type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="flex-1" />
              <div role="radiogroup" aria-label="Currency paid" className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
                {CURRENCIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={currency === c}
                    onClick={() => setCurrency(c)}
                    className={cn(
                      "rounded-md px-3 text-sm font-semibold transition-all",
                      currency === c ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {CURRENCY_META[c].symbol} {c}
                  </button>
                ))}
              </div>
            </div>
            {errors.amount && <p className="text-xs font-medium text-destructive">{errors.amount}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exp-note">Note <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Textarea id="exp-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Anything to remember about this one" />
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving} className="rounded-full px-6">
              {saving ? "Saving…" : expense ? "Save changes" : "Add expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
