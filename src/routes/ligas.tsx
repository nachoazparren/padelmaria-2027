import { createFileRoute } from "@tanstack/react-router";
import { MatchSection } from "@/components/MatchSection";

export const Route = createFileRoute("/ligas")({
  head: () => ({ meta: [{ title: "Ligas · PadelMaría 2027" }, { name: "description", content: "Partidos de ligas." }, { property: "og:title", content: "Ligas · PadelMaría 2027" }, { property: "og:description", content: "Partidos de ligas." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <MatchSection type="liga" title="Ligas" subtitle="Jornadas de liga" />,
});
