import { describe, expect, it } from "vitest";
import { eventsOn } from "@/lib/calendar";

describe("calendario personal", () => {
  it("empieza sin entrenamientos de otra persona", () => {
    expect(eventsOn("2026-12-02", [], {})).toEqual([]);
  });
  it("no aparece un miércoles festivo", () => {
    expect(eventsOn("2027-09-08", [], {})).toEqual([]);
  });
  it("no aparece otro día de la semana", () => {
    expect(eventsOn("2026-12-03", [], {})).toEqual([]);
  });
  it("se puede editar y borrar", () => {
    const edited = { id: "rec-2026-12-02", date: "2026-12-02", concept: "Entreno", time: "15:00", place: "Pista" };
    expect(eventsOn("2026-12-02", [], { "2026-12-02": edited })[0]?.time).toBe("15:00");
    expect(eventsOn("2026-12-02", [], { "2026-12-02": null })).toEqual([]);
  });
});
