import { createFileRoute } from "@tanstack/react-router";
import { MatchSection } from "@/components/MatchSection";

export const Route = createFileRoute("/amistosos")({
  head: () => ({ meta: [{ title: "Amistosos · PadelMaría 2027" }, { name: "description", content: "Partidos amistosos." }, { property: "og:title", content: "Amistosos · PadelMaría 2027" }, { property: "og:description", content: "Partidos amistosos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <MatchSection type="amistoso" title="Amistosos" subtitle="Partidos entre amigos" />,
});
