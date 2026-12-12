import { PEDAGOGY_PRINCIPLES, PROGRAMME, programmeTotals } from '@mia/shared';
import { Link, useSearchParams } from 'react-router';
import { PublicHeader } from '../components/PublicHeader';
import { Alert } from '../components/ui';

const totals = programmeTotals();

/** Site vitrine : présentation du parcours, des 7 blocs et de la pédagogie. */
export function AccueilPage() {
  const accountDeleted = useSearchParams()[0].has('compte-supprime');
  return (
    <div className="min-h-dvh">
      <PublicHeader />

      <main className="mx-auto max-w-6xl px-5 md:px-8">
        {accountDeleted ? (
          <Alert tone="success">Votre compte et vos données ont été supprimés.</Alert>
        ) : null}
        <section className="flex max-w-2xl flex-col gap-4 py-8 md:py-14">
          <span className="self-start rounded-full bg-amber-soft px-3 py-1.5 text-xs font-semibold text-amber-ink">
            {totals.weeks} semaines · {totals.lessons} cours · environ 500 heures
          </span>
          <h1 className="font-display text-4xl font-bold leading-[1.08] md:text-[52px]">
            Le socle d’un M1 en IA, à votre rythme.
          </h1>
          <p className="text-base leading-relaxed text-ink-soft md:text-lg">
            Des mathématiques jusqu’aux grands modèles de langage, avec des ouvertures vers le M2 :
            des cours découpés notion par notion, des exercices corrigés, un TP et un quiz chaque
            semaine, un examen et des projets à la fin des blocs. Tout le parcours au même endroit,
            en français.
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/inscription"
              className="flex min-h-12 items-center justify-center rounded-xl bg-accent px-6 font-semibold text-white"
            >
              Créer un compte
            </Link>
            <Link
              to="/programme"
              className="flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-field px-6 font-semibold text-ink"
            >
              Voir le programme détaillé
            </Link>
          </div>
        </section>

        <section aria-labelledby="blocs-titre" className="pb-14">
          <h2 id="blocs-titre" className="font-display text-2xl font-semibold">
            Les {totals.blocks} blocs du parcours
          </h2>
          <p className="mt-1 text-muted">
            Chaque bloc s’appuie sur le précédent et se termine par un examen de bilan.
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAMME.map((block) => {
              const lessons = block.weeks.reduce((n, w) => n + w.lessons.length, 0);
              return (
                <li key={block.number}>
                  <Link
                    to={`/programme#bloc-${block.number}`}
                    className="flex h-full flex-col gap-1.5 rounded-2xl border border-line bg-surface p-4 text-ink no-underline hover:border-accent"
                  >
                    <span className="text-xs text-muted">
                      Bloc {block.number} · {block.weeks.length} semaines · {lessons} cours
                    </span>
                    <span className="font-semibold">{block.title}</span>
                    <span className="text-sm text-ink-soft">{block.objective}</span>
                    <span className="mt-auto pt-1 text-xs font-semibold text-accent">
                      {block.validation}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="semaine-titre" className="pb-14">
          <h2 id="semaine-titre" className="font-display text-2xl font-semibold">
            Une semaine type
          </h2>
          <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [
                'Les cours',
                '3 à 8 cours d’environ une heure, un par notion, avec illustrations et code.',
              ],
              [
                'Les exercices',
                '2 à 3 exercices corrigés à la fin de chaque cours, à chercher avant la correction.',
              ],
              ['Le TP', 'Un travail pratique en Python, publié dans votre dépôt GitHub.'],
              [
                'Le quiz',
                'Une dizaine de questions, réussi à 70 % : la semaine est alors terminée.',
              ],
            ].map(([title, text], i) => (
              <li key={title} className="rounded-2xl border border-line bg-surface p-4">
                <span className="text-xs text-muted">Étape {i + 1}</span>
                <p className="mt-1 font-semibold">{title}</p>
                <p className="mt-1 text-sm text-ink-soft">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="pedagogie-titre" className="pb-16">
          <h2 id="pedagogie-titre" className="font-display text-2xl font-semibold">
            Une pédagogie fondée sur la recherche
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {PEDAGOGY_PRINCIPLES.map((principle) => (
              <li key={principle.title} className="rounded-2xl border border-line bg-surface p-4">
                <p className="font-semibold">{principle.title}</p>
                <p className="mt-1 text-sm text-ink-soft">{principle.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
