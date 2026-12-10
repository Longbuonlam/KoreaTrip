import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Heart, Images, Wallet } from "lucide-react";
import { Bow } from "@/components/Bow";
import { CurrencySwitcher } from "@/components/CurrencySwitcher";
import { useTrip } from "@/context/TripContext";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Budget", icon: Wallet, end: true },
  { to: "/gallery", label: "Gallery", icon: Images, end: false },
];

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Seoulmate home">
      <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-card shadow-soft ring-2 ring-blush transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <Bow className="h-5 w-7 text-bow" />
      </span>
      <span className="flex items-center gap-1 font-display text-xl font-semibold tracking-tight">
        HelloBaoThi
        <Heart className="h-3.5 w-3.5 fill-primary text-primary" />
      </span>
    </Link>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const { storage } = useTrip();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                    isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
          <CurrencySwitcher />
        </div>
      </header>

      <main className="flex-1 pb-24 sm:pb-0">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-card/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <span className="flex items-center gap-2 font-display font-semibold text-foreground">
            <Bow className="h-3.5 w-5 text-bow" /> HelloBaoThi
          </span>
          <span className="text-center">
            {storage === "database"
              ? "Synced with your database. Changes show up on every device."
              : "Saved on this device. Connect Supabase to sync across devices."}
          </span>
        </div>
      </footer>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
      >
        <div className="grid grid-cols-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-1 py-2.5 text-xs font-semibold transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground",
                )
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
