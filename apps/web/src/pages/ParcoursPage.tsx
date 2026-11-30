import { Link } from 'react-router';
import { CheckIcon, LockIcon } from '../components/icons';
import { useCourse } from '../features/curriculum/use-curriculum';

/** Les 7 blocs et leurs semaines, avec l'état de chacun (PAR-01). */
export function ParcoursPage() {
  const { data: course, isPending, error } = useCourse();

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Parcours</h1>
        <p className="mt-1 text-muted">{course?.description}</p>
      </div>

      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <p className="text-danger">{error.message}</p> : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {course?.blocks.map((block) => {
          const locked = block.state === 'LOCKED';
          const done = block.weeks.filter((w) => w.completed).length;
          return (
            <section
              key={block.id}
              aria-labelledby={`bloc-${block.number}`}
              className={`rounded-2xl border border-line p-5 ${locked ? 'bg-paper' : 'bg-surface'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted">
                    BLOC {block.number}
                    {block.status === 'DRAFT' ? ' · BROUILLON' : ''}
                  </p>
                  <h2
                    id={`bloc-${block.number}`}
                    className="mt-1 font-display text-xl font-semibold"
                  >
                    {block.title}
                  </h2>
                </div>
                {locked ? (
                  <span className="flex items-center gap-1.5 rounded-full bg-[#ececE6] px-3 py-1 text-xs font-semibold text-muted">
                    <LockIcon /> Verrouillé
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-soft px-3 py-1 text-xs font-semibold text-amber-ink">
                    {done} / {block.weeks.length} semaines
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-muted">{block.objective}</p>

              {block.weeks.length === 0 ? (
                <p className="mt-4 text-sm text-muted">Contenu en préparation.</p>
              ) : (
                <ul className="mt-3 flex flex-col">
                  {block.weeks.map((week) => (
                    <li key={week.id} className="border-t border-[#efefea] first:border-t-0">
                      {locked ? (
                        <span className="flex min-h-11 items-center gap-2 text-sm text-muted">
                          <span className="w-8 shrink-0 font-semibold">S{week.number}</span>
                          {week.title}
                        </span>
                      ) : (
                        <Link
                          to={`/semaines/${week.number}`}
                          className="flex min-h-11 items-center gap-2 text-sm text-ink hover:text-accent"
                        >
                          <span className="w-8 shrink-0 font-semibold">S{week.number}</span>
                          <span className="flex-1">{week.title}</span>
                          {week.status === 'DRAFT' ? (
                            <span className="text-xs font-semibold text-amber-ink">Brouillon</span>
                          ) : null}
                          {week.completed ? (
                            <span className="text-success" aria-label="Terminée">
                              <CheckIcon />
                            </span>
                          ) : null}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
