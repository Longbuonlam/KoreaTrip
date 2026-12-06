import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Images, Wallet } from "lucide-react";
import { CurrencySwitcher } from "@/components/CurrencySwitcher";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Budget", icon: Wallet, end: true },
  { to: "/gallery", label: "Gallery", icon: Images, end: false },
];

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Seoulmate home">
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-primary shadow-soft transition-transform duration-300 group-hover:-rotate-6">
        <span className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-persimmon" />
        <span className="absolute -bottom-2 -left-2 h-6 w-6 rounded-full bg-sky-400/90" />
        <span className="relative font-display text-sm font-extrabold text-white">서</span>
      </span>
      <span className="font-display text-xl font-bold tracking-tight">Seoulmate</span>
    </Link>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo({ top: 0 }), [pathname]);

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

      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <span className="font-display font-semibold text-foreground">Seoulmate</span>
          <span>Rates are estimates you control. Set your own in the Budget page.</span>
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
                  isActive ? "text-persimmon" : "text-muted-foreground",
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
