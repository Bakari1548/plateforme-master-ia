import { Link, useSearchParams } from 'react-router';
import { Alert, Logo } from '../components/ui';

const blocks = [
  ['0', 'Diagnostic et Python', '2 semaines'],
  ['1', 'Mathématiques pour l’IA', '12 semaines'],
  ['2', 'Apprentissage automatique', '9 semaines'],
  ['3', 'Deep learning', '8 semaines'],
  ['4', 'IA symbolique', '3 semaines'],
  ['5', 'NLP, vision, renforcement, génératif', '10 semaines'],
  ['6', 'MLOps, éthique, projet final', '6 semaines'],
] as const;

export function AccueilPage() {
  const accountDeleted = useSearchParams()[0].has('compte-supprime');
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-8">
        <Logo />
        <nav aria-label="Accueil" className="flex items-center gap-2">
          <Link
            to="/connexion"
            className="flex min-h-11 items-center px-3 text-sm font-semibold text-accent"
          >
            Se connecter
          </Link>
          <Link
            to="/inscription"
            className="hidden min-h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white sm:flex"
          >
            Créer un compte
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 md:px-8">
        {accountDeleted ? (
          <Alert tone="success">Votre compte et vos données ont été supprimés.</Alert>
        ) : null}
        <section className="flex max-w-2xl flex-col gap-4 py-8 md:py-14">
          <span className="self-start rounded-full bg-amber-soft px-3 py-1.5 text-xs font-semibold text-amber-ink">
            50 semaines · 10 à 12 h par semaine
          </span>
          <h1 className="font-display text-4xl font-bold leading-[1.08] md:text-[52px]">
            Le contenu d’un master en IA, à votre rythme.
          </h1>
          <p className="text-base leading-relaxed text-[#3d4048] md:text-lg">
            Des cours découpés notion par notion, des quiz chaque semaine, un examen et un projet à
            la fin de chaque bloc. Tout le parcours au même endroit, en commençant par les
            mathématiques.
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/inscription"
              className="flex min-h-12 items-center justify-center rounded-xl bg-accent px-6 font-semibold text-white"
            >
              Créer un compte
            </Link>
            <a
              href="#programme"
              className="flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-[#c9cad6] px-6 font-semibold text-ink"
            >
              Voir le programme
            </a>
          </div>
        </section>

        <section id="programme" aria-labelledby="programme-titre" className="pb-14">
          <h2 id="programme-titre" className="mb-4 font-display text-2xl font-semibold">
            Les 7 blocs
          </h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {blocks.map(([n, title, duration]) => (
              <li key={n} className="rounded-2xl border border-line bg-surface p-4">
                <p className="text-xs text-muted">
                  Bloc {n} · {duration}
                </p>
                <p className="mt-1 font-semibold">{title}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
