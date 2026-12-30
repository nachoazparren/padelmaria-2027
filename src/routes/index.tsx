import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Dumbbell, Handshake, Medal, Trophy } from "lucide-react";
import { ResultIcon, formatDate } from "@/components/ResultIcon";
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
    <div className="space-y-6">
      <section className="match-feature relative overflow-hidden rounded-[1.75rem] p-5 text-primary-foreground shadow-xl sm:p-7">
        <div className="relative z-10 max-w-[68%] sm:max-w-[62%]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground/80">Último partido</p>
          {!s ? <div className="h-36" /> : last ? (
            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2 text-sm text-primary-foreground/85">
                <span className="rounded-sm bg-accent px-2 py-0.5 text-xs font-bold uppercase text-accent-foreground">{TYPE_LABEL[last.type]}</span>
                <span className="truncate">{last.tournament ?? last.league ?? ""}{last.phase ? ` · ${last.phase}` : ""}</span>
              </div>
              <div className="mt-3 grid gap-1">
                <p className="text-lg font-semibold">{last.partner} y yo</p>
                <p className="text-sm text-primary-foreground/75">vs {last.rivals}</p>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <ResultIcon score={last.score} className="size-6" />
                <span className="font-display text-5xl font-extrabold leading-none tracking-wide sm:text-6xl">{last.score}</span>
              </div>
              <p className="mt-3 text-sm text-primary-foreground/85">{formatDate(last.date)}</p>
            </div>
          ) : <p className="mt-4">Todavía no hay partidos.</p>}
        </div>
        <img src={`${import.meta.env.BASE_URL}pala-maria.png`} alt="" aria-hidden="true" className="match-racket" />
      </section>

      <section>
        <h2 className="accent-bar mb-3 text-2xl font-bold uppercase">Evolución</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Stat label="Jugados" value={matches.length} />
          <Stat label="Victorias" value={wins} tone="text-win" />
          <Stat label="Derrotas" value={losses} tone="text-loss" />
          <Stat label="% victorias" value={`${pct}%`} />
          <Stat label="Entrenamientos" value={sessions} className="col-span-2 sm:col-span-1" />
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 className="accent-bar text-2xl font-bold uppercase">Pista de María</h2>
          <p className="pb-0.5 text-xs font-semibold text-muted-foreground">Toca una zona para entrar</p>
        </div>
        <div className="court-map" aria-label="Accesos a las secciones de pádel">
          <div className="court-map-glass" aria-hidden="true" />
          <div className="court-map-lines" aria-hidden="true">
            <span className="court-map-net" />
            <span className="court-map-service court-map-service-top" />
            <span className="court-map-service court-map-service-bottom" />
            <span className="court-map-center court-map-center-top" />
            <span className="court-map-center court-map-center-bottom" />
          </div>
          <MapLink to="/amistosos" icon={Handshake} title="Amistosos" detail={`${count("amistoso")} partidos`} className="court-map-friendly" />
          <MapLink to="/torneos" icon={Trophy} title="Torneos" detail={`${count("torneo")} partidos`} className="court-map-tournaments" />
          <MapLink to="/entrenamientos" icon={Dumbbell} title="Entrenamientos" detail={`${sessions} sesiones`} className="court-map-training" />
          <MapLink to="/ligas" icon={Medal} title="Ligas" detail={`${count("liga")} partidos`} className="court-map-leagues" />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, tone = "", className = "" }: { label: string; value: string | number; tone?: string; className?: string }) {
  return (
    <div className={`rounded-2xl border border-border glass p-4 ${className}`}>
      <p className={`font-display text-4xl font-extrabold leading-none ${tone}`}>{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function MapLink({ to, icon: Icon, title, detail, className }: { to: "/entrenamientos" | "/amistosos" | "/torneos" | "/ligas"; icon: typeof Trophy; title: string; detail: string; className: string }) {
  return (
    <Link to={to} className={`court-map-link ${className}`}>
      <span className="court-map-link-icon"><Icon className="size-5" aria-hidden="true" /></span>
      <span><span className="block font-display text-base font-extrabold uppercase leading-tight sm:text-lg">{title}</span><span className="mt-0.5 block text-[10px] font-semibold opacity-80 sm:text-xs">{detail}</span></span>
      <ChevronRight className="court-map-chevron size-4" aria-hidden="true" />
    </Link>
  );
}
