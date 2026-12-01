import { Link } from 'react-router';
import { LockIcon } from '../components/icons';
import { Alert } from '../components/ui';
import { useCourse } from '../features/curriculum/use-curriculum';
import { StatusBadge } from '../features/projects/SubmissionHistory';

/** Les projets de fin de bloc et l'état de mon dernier dépôt pour chacun. */
export function ProjetsPage() {
  const { data: course, isPending, error } = useCourse();
  const blocks = course?.blocks.filter((b) => b.project) ?? [];

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Projets</h1>
        <p className="mt-1 text-muted">
          Un projet clôt certains blocs : il faut le faire valider, en plus de l’examen, pour ouvrir
          le bloc suivant.
        </p>
      </div>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {course && blocks.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#c9cad6] p-6 text-center text-muted">
          Aucun projet publié pour l’instant.
        </p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {blocks.map((block) => {
          const project = block.project!;
          const locked = block.state === 'LOCKED';
          const body = (
            <>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold tracking-wide text-muted">
                  BLOC {block.number} · {block.title.toUpperCase()}
                </span>
                <span className="mt-0.5 block font-display text-lg font-semibold">
                  {project.title}
                </span>
              </span>
              {locked ? (
                <span className="flex items-center gap-1.5 rounded-full bg-[#ececE6] px-3 py-1 text-xs font-semibold text-muted">
                  <LockIcon /> Verrouillé
                </span>
              ) : project.status ? (
                <StatusBadge status={project.status} />
              ) : (
                <span className="text-sm font-semibold text-accent">Commencer</span>
              )}
            </>
          );
          return (
            <li key={project.id}>
              {locked ? (
                <div className="flex min-h-20 flex-wrap items-center gap-3 rounded-2xl border border-line bg-paper p-5">
                  {body}
                </div>
              ) : (
                <Link
                  to={`/projets/${project.id}`}
                  className="flex min-h-20 flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-5 hover:border-accent"
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
