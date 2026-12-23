import type { TechCategory } from "@/data/technologies";

/** The founder's daily tools, grouped by what they are for. */
export function TechEcosystem({ categories }: { categories: TechCategory[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
      {categories.map((c) => (
        <section key={c.id} className="rounded-2xl border border-line bg-elevated p-6 xl:p-5" aria-labelledby={`tc-${c.id}`}>
          <h3 id={`tc-${c.id}`} className="font-display text-xl tracking-[-0.01em]">
            {c.name}
          </h3>
          <ul className="mt-5 space-y-3 border-t border-line pt-5 text-[0.9375rem] leading-snug text-fg2">
            {c.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
