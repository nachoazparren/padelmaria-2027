import type { ReactNode } from "react";

/** Moqueta azul con líneas blancas de pista de pádel, dibujada con CSS. */
export function Court({ children }: { children: ReactNode }) {
  return (
    <section className="court-surface relative overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-lg sm:p-8">
      <div aria-hidden className="pointer-events-none absolute inset-3 rounded-xl border-2 border-primary-foreground/70">
        <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-primary-foreground/80" />
        <div className="absolute inset-y-0 left-[17%] w-0.5 bg-primary-foreground/60" />
        <div className="absolute inset-y-0 right-[17%] w-0.5 bg-primary-foreground/60" />
        <div className="absolute left-[17%] right-1/2 top-1/2 h-0.5 bg-primary-foreground/60" />
        <div className="absolute left-1/2 right-[17%] top-1/2 h-0.5 bg-primary-foreground/60" />
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}
