import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, MapPin, Plane } from "lucide-react";
import { SummaryCards } from "@/components/expenses/SummaryCards";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { CategoryBreakdown } from "@/components/expenses/CategoryBreakdown";
import { RateCard } from "@/components/expenses/RateCard";
import { useTrip } from "@/context/TripContext";
import { CATEGORY_MAP } from "@/lib/categories";
import { optimizeImageUrl } from "@/lib/cloudinary";

const HERO_IMG =
  "https://images.pexels.com/photos/11687718/pexels-photo-11687718.jpeg?auto=compress&cs=tinysrgb&w=1800";

export default function Index() {
  const { photos, expenses, fmt } = useTrip();
  const recent = photos.slice(0, 4);

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary text-primary-foreground shadow-lift">
          <img src={HERO_IMG} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-primary/10" />
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-persimmon/40 blur-3xl" />
          <div className="relative px-6 pb-24 pt-10 sm:px-12 sm:pb-28 sm:pt-16 md:max-w-2xl">
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur"><MapPin className="h-3.5 w-3.5" /> Seoul &amp; Busan</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur"><CalendarDays className="h-3.5 w-3.5" /> Spring 2027 · 8 days</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur"><Plane className="h-3.5 w-3.5" /> From Tokyo</span>
            </div>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              Korea on budget,<br />
              <span className="text-persimmon">in yen or won.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base text-primary-foreground/80 sm:text-lg">
              Track every purchase in the currency you paid with, flip the whole trip between ¥ and ₩ in one tap, and keep your photos right beside the spending.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-14 max-w-6xl px-4 sm:-mt-16 sm:px-6">
        <SummaryCards />
      </div>

      <div className="mx-auto mt-12 grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_20rem]">
        <ExpenseList />
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <RateCard />
          <CategoryBreakdown />
        </aside>
      </div>

      <section className="mx-auto mt-16 max-w-6xl px-4 pb-16 sm:px-6" aria-labelledby="moments-heading">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="moments-heading" className="text-2xl font-bold sm:text-3xl">Latest moments</h2>
            <p className="text-sm text-muted-foreground">The memories behind the receipts.</p>
          </div>
          <Link to="/gallery" className="group flex items-center gap-1.5 text-sm font-semibold text-persimmon">
            Open gallery <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {recent.map((p) => {
            const linked = expenses.find((e) => e.id === p.expenseId);
            const Icon = linked ? CATEGORY_MAP[linked.category].icon : null;
            return (
              <Link
                key={p.id}
                to="/gallery"
                className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted shadow-soft"
              >
                <img
                  src={optimizeImageUrl(p.url, 600)}
                  alt={p.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                  <p className="line-clamp-2 text-sm font-semibold leading-snug">{p.caption || "Untitled moment"}</p>
                  {linked && Icon && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-white/80">
                      <Icon className="h-3 w-3" /> {fmt(linked.amount, linked.currency)}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
          {recent.length === 0 && (
            <p className="col-span-full rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No photos yet. <Link to="/gallery" className="font-semibold text-persimmon">Upload your first one.</Link>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
