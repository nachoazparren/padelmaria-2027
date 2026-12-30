import { Link } from "@tanstack/react-router";
import { CalendarDays, Dumbbell, Handshake, Home, Medal, Trophy } from "lucide-react";

const items = [
  { to: "/", label: "Inicio", icon: Home },
  { to: "/entrenamientos", label: "Entrenos", full: "Entrenamientos", icon: Dumbbell },
  { to: "/amistosos", label: "Amistosos", icon: Handshake },
  { to: "/torneos", label: "Torneos", icon: Trophy },
  { to: "/ligas", label: "Ligas", icon: Medal },
  { to: "/calendario", label: "Agenda", full: "Calendario", icon: CalendarDays },
] as const;
const mobileItems = [
  { to: "/", label: "Inicio", icon: Home },
  { to: "/calendario", label: "Agenda", full: "Agenda", icon: CalendarDays },
] as const;

export function AppNav() {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="tennis-ball inline-block size-6 rounded-full" aria-hidden />
            <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-foreground">PadelMaría 2027</span>
          </Link>
          <nav className="hidden gap-1 md:flex" aria-label="Principal">
            {items.map((i) => (
              <Link
                key={i.to}
                to={i.to}
                activeOptions={{ exact: true }}
                className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                activeProps={{ className: "bg-primary !text-primary-foreground hover:bg-primary" }}
              >
                {"full" in i ? i.full : i.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <nav
        aria-label="Principal móvil"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto grid max-w-sm grid-cols-2">
          {mobileItems.map((i) => (
            <li key={i.to}>
              <Link
                to={i.to}
                activeOptions={{ exact: true }}
                className="flex min-h-16 flex-col items-center justify-center gap-1 text-[10px] font-semibold text-muted-foreground"
                activeProps={{ className: "!text-primary" }}
              >
                <i.icon className="size-5" aria-hidden />
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
