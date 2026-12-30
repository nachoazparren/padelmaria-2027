import { createFileRoute } from "@tanstack/react-router";
import { MatchSection } from "@/components/MatchSection";

export const Route = createFileRoute("/torneos")({
  head: () => ({ meta: [{ title: "Torneos · PadelMaría 2027" }, { name: "description", content: "Partidos de torneos." }, { property: "og:title", content: "Torneos · PadelMaría 2027" }, { property: "og:description", content: "Partidos de torneos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <MatchSection type="torneo" title="Torneos" subtitle="Competición por fases" />,
});
