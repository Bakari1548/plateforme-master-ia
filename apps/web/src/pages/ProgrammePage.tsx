import { PROGRAMME, programmeTotals } from '@mia/shared';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { PublicHeader } from '../components/PublicHeader';

const totals = programmeTotals();

/**
 * Programme détaillé, public : chaque bloc, chaque semaine, son objectif et ses cours.
 * Les données viennent du plan de référence (@mia/shared, PROGRAMME).
 */
export default function ProgrammePage() {
  const { hash } = useLocation();

  // Arrivée depuis l'accueil sur « #bloc-N » : on fait défiler jusqu'au bloc.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <div className="min-h-dvh">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-5 pb-16 md:px-8">
        <section className="py-8 md:py-12">
          <h1 className="font-display text-3xl font-bold leading-tight md:text-[44px]">
            Le programme détaillé
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft md:text-lg">
            {totals.blocks} blocs, {totals.weeks} semaines et {totals.lessons} cours pour acquérir,
            en environ 500 heures (10 à 12 h par semaine), le socle de connaissances d’un M1 en IA,
            avec des ouvertures vers le M2 : comprendre les mathématiques, coder les algorithmes,
            entraîner et déployer des modèles, puis mener un projet de recherche appliquée.
          </p>
          <nav aria-label="Blocs" className="mt-5 flex flex-wrap gap-2">
            {PROGRAMME.map((block) => (
              <a
                key={block.number}
                href={`#bloc-${block.number}`}
                className="flex min-h-10 items-center rounded-full border border-line bg-surface px-3.5 text-sm font-semibold text-ink-soft no-underline hover:border-accent"
              >
                Bloc {block.number}
              </a>
            ))}
          </nav>
        </section>

        {PROGRAMME.map((block) => {
          const first = block.weeks[0]!.number;
          const last = block.weeks.at(-1)!.number;
          return (
            <section
              key={block.number}
              id={`bloc-${block.number}`}
              aria-labelledby={`bloc-${block.number}-titre`}
              className="scroll-mt-4 border-t border-line py-8"
            >
              <p className="text-sm text-muted">
                Bloc {block.number} · semaines {first} à {last}
              </p>
              <h2
                id={`bloc-${block.number}-titre`}
                className="mt-1 font-display text-2xl font-semibold"
              >
                {block.title}
              </h2>
              <p className="mt-2 text-ink-soft">{block.objective}</p>
              <p className="mt-2 text-sm">
                <span className="font-semibold">Validation :</span> {block.validation}
              </p>

              <ol className="mt-5 flex flex-col gap-2.5">
                {block.weeks.map((week) => (
                  <li key={week.number}>
                    <details className="group rounded-2xl border border-line bg-surface">
                      <summary className="flex min-h-12 cursor-pointer list-none flex-col gap-1 p-4 [&::-webkit-details-marker]:hidden">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-semibold">
                            Semaine {week.number} · {week.title}
                          </span>
                          <span className="shrink-0 text-xs text-muted">
                            {week.lessons.length} cours
                            <span
                              aria-hidden="true"
                              className="ml-1.5 inline-block transition group-open:rotate-90"
                            >
                              ›
                            </span>
                          </span>
                        </span>
                        <span className="text-sm text-ink-soft">{week.objective}</span>
                      </summary>
                      <ol className="list-decimal border-t border-line px-4 py-3 pl-9 text-sm leading-relaxed">
                        {week.lessons.map((lesson) => (
                          <li key={lesson}>{lesson}</li>
                        ))}
                      </ol>
                    </details>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}

        <section className="border-t border-line py-8 text-center">
          <p className="font-display text-xl font-semibold">Prêt à commencer ?</p>
          <Link
            to="/inscription"
            className="mt-4 inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-6 font-semibold text-white"
          >
            Créer un compte
          </Link>
        </section>
      </main>
    </div>
  );
}
