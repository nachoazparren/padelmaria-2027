import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, CalendarDays, ChevronRight, Dumbbell, Handshake, Medal, Trophy } from "lucide-react";
import { formatDate } from "@/components/ResultIcon";
import { latestMatch, useAppState } from "@/lib/store";
import { matchOutcome } from "@/lib/score";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "PadelMaría 2027" }, { name: "description", content: "Registro personal de partidos y entrenamientos de pádel." }, { property: "og:title", content: "PadelMaría 2027" }, { property: "og:description", content: "Registro personal de partidos y entrenamientos de pádel." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Index,
});

const TYPE_LABEL = { amistoso: "Amistoso", torneo: "Torneo", liga: "Liga" } as const;

function Index() {
  const s = useAppState();
  const last = s ? latestMatch(s.matches) : undefined;
  const matches = s?.matches ?? [];
  const wins = matches.filter((m) => matchOutcome(m.score) === "win").length;
  const losses = matches.filter((m) => matchOutcome(m.score) === "loss").length;
  const pct = wins + losses ? Math.round((wins / (wins + losses)) * 100) : 0;
  const sessions = Object.values(s?.training ?? {}).reduce((a, b) => a + b, 0);
  const count = (t: string) => matches.filter((m) => m.type === t).length;

  return (
    <div className="space-y-6 pb-2">
      <section className="retro-cover relative isolate overflow-hidden rounded-[1.4rem] p-5 text-primary-foreground shadow-xl sm:p-7">
        <div className="retro-cover-copy relative z-10">
          <p className="retro-kicker">Objetivo Premier Padel</p>
          <h1 className="retro-wordmark font-display font-extrabold leading-[0.82] tracking-tight">
            <span className="retro-wordmark-name">PadelMaría</span>
          </h1>
          <div className="retro-wordmark-subline" aria-hidden="true">
            <span className="retro-wordmark-stripes"><i /><i /></span>
            <span className="retro-wordmark-year">2027</span>
          </div>
          <div className="retro-last-match">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-primary-foreground/75">Último partido</p>
            {!s ? <div className="h-12" /> : last ? (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="rounded-sm bg-accent px-2 py-0.5 text-xs font-extrabold uppercase text-accent-foreground">{TYPE_LABEL[last.type]}</span>
                <span className="text-sm font-semibold">{last.partner} y yo · {last.score}</span>
                <span className="text-xs text-primary-foreground/75">{formatDate(last.date)}</span>
              </div>
            ) : <p className="mt-2 text-sm font-medium">Todavía no hay partidos. ¡A por el primero!</p>}
          </div>
        </div>
        <img src={`${import.meta.env.BASE_URL}pala-maria.png`} alt="" aria-hidden="true" className="retro-cover-racket" />
        <span className="retro-cover-ball" aria-hidden="true" />
        <div className="retro-checker retro-checker-cover" aria-hidden="true" />
      </section>

      <section aria-labelledby="accesos-title">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="accesos-title" className="retro-section-title">Elige pista</h2>
          <p className="pb-1 text-xs font-semibold text-muted-foreground">Accesos rápidos</p>
        </div>
        <div className="retro-menu-grid">
          <MenuTile to="/amistosos" icon={Handshake} title="Partidos" detail={`${count("amistoso")} amistosos`} tone="coral" />
          <MenuTile to="/entrenamientos" icon={Dumbbell} title="Entrenamiento" detail={`${sessions} sesiones`} tone="cream" />
          <MenuTile to="/calendario" icon={CalendarDays} title="Calendario" detail="Agenda de juego" tone="sky" />
          <a href="#evolucion" className="retro-menu-tile tone-cream">
            <span className="retro-tile-icon"><BarChart3 aria-hidden="true" /></span>
            <span className="retro-tile-copy"><span className="retro-tile-title">Estadísticas</span><span className="retro-tile-detail">Mira tu evolución</span></span>
            <ChevronRight className="retro-tile-chevron" aria-hidden="true" />
          </a>
          <MenuTile to="/torneos" icon={Trophy} title="Torneos" detail={`${count("torneo")} registrados`} tone="coral" />
          <MenuTile to="/ligas" icon={Medal} title="Ligas" detail={`${count("liga")} registradas`} tone="sky" />
        </div>
      </section>

      <section id="evolucion" className="scroll-mt-24" aria-labelledby="evolucion-title">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="evolucion-title" className="retro-section-title">Evolución</h2>
          <p className="pb-1 text-xs font-semibold text-muted-foreground">La temporada en números</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Stat label="Jugados" value={matches.length} />
          <Stat label="Victorias" value={wins} tone="text-win" />
          <Stat label="Derrotas" value={losses} tone="text-loss" />
          <Stat label="% victorias" value={`${pct}%`} />
          <Stat label="Entrenos" value={sessions} className="col-span-2 sm:col-span-1" />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, tone = "", className = "" }: { label: string; value: string | number; tone?: string; className?: string }) {
  return (
    <div className={`retro-stat ${className}`}>
      <p className={`font-display text-4xl font-extrabold leading-none ${tone}`}>{value}</p>
      <p className="mt-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
    </div>
  );
}

function MenuTile({ to, icon: Icon, title, detail, tone }: { to: "/entrenamientos" | "/amistosos" | "/torneos" | "/ligas" | "/calendario"; icon: typeof Trophy; title: string; detail: string; tone: "coral" | "cream" | "sky" }) {
  return (
    <Link to={to} className={`retro-menu-tile tone-${tone}`}>
      <span className="retro-tile-icon"><Icon aria-hidden="true" /></span>
      <span className="retro-tile-copy"><span className="retro-tile-title">{title}</span><span className="retro-tile-detail">{detail}</span></span>
      <ChevronRight className="retro-tile-chevron" aria-hidden="true" />
    </Link>
  );
}
