import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Heart, MapPin, Plane, Sparkles } from "lucide-react";
import { Bow } from "@/components/Bow";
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
        <div className="relative overflow-hidden rounded-[2.5rem] bg-primary text-primary-foreground shadow-lift">
          <img src={HERO_IMG} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/85 to-primary/30" />
          <Sparkles className="absolute right-8 top-8 hidden h-9 w-9 animate-float text-sunny sm:block" aria-hidden />
          <Heart className="absolute right-[38%] top-10 h-5 w-5 animate-float fill-white/70 text-white/70" style={{ animationDelay: "1.2s" }} aria-hidden />
          <Bow className="absolute bottom-8 right-6 h-20 w-28 animate-float text-bow drop-shadow-lg sm:right-12" aria-hidden />
          <div className="relative px-6 pb-24 pt-10 sm:px-12 sm:pb-28 sm:pt-16 md:max-w-2xl">
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 backdrop-blur"><MapPin className="h-3.5 w-3.5" /> Seoul &amp; Busan</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 backdrop-blur"><CalendarDays className="h-3.5 w-3.5" /> Spring 2027 · 8 days</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 backdrop-blur"><Plane className="h-3.5 w-3.5" /> From Tokyo</span>
            </div>
            <h1 className="mt-5 text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-6xl">
              Korea on budget,
              <br />
              <span className="mt-2 inline-block -rotate-1 rounded-2xl bg-sunny px-3 py-1 text-foreground shadow-soft">
                in yen or won.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base font-medium text-primary-foreground/90 sm:text-lg">
              Track every purchase in the currency you paid with, flip the whole trip between ¥ and ₩ in one tap, and keep your photos right beside the spending.
            </p>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-14 max-w-6xl px-4 sm:-mt-16 sm:px-6">
        <SummaryCards />
      </div>

      <div className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <ExpenseList />
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <RateCard />
          <CategoryBreakdown />
        </aside>
      </div>

      <section className="mx-auto mt-16 max-w-6xl px-4 pb-16 sm:px-6" aria-labelledby="moments-heading">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="moments-heading" className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
              Latest moments <Heart className="h-5 w-5 fill-primary text-primary" aria-hidden />
            </h2>
            <p className="text-sm text-muted-foreground">The memories behind the receipts.</p>
          </div>
          <Link to="/gallery" className="group flex items-center gap-1.5 text-sm font-bold text-primary">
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
                className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-muted shadow-soft ring-4 ring-card"
              >
                <img
                  src={optimizeImageUrl(p.url, 600)}
                  alt={p.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                  <p className="line-clamp-2 text-sm font-bold leading-snug">{p.caption || "Untitled moment"}</p>
                  {linked && Icon && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-white/85">
                      <Icon className="h-3 w-3" /> {fmt(linked.amount, linked.currency)}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
          {recent.length === 0 && (
            <p className="col-span-full rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground">
              No photos yet. <Link to="/gallery" className="font-bold text-primary">Upload your first one.</Link>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
