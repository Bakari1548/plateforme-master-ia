import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { ChevronLeftIcon } from '../components/icons';
import { LessonRenderer } from '../components/LessonRenderer';
import { Alert, Button } from '../components/ui';
import { notesApi } from '../services/revision-api';

/**
 * Fiches de révision d'un bloc (FICHE-02), semaine par semaine. Le bouton d'impression passe par
 * le navigateur, qui propose aussi « Enregistrer au format PDF » : formules et accents compris.
 */
export function FichesBlocPage() {
  const number = Number(useParams().numero);
  const { data, isPending, error } = useQuery({
    queryKey: ['notes', 'block', number],
    queryFn: () => notesApi.forBlock(number),
  });

  if (isPending) return <p className="mx-auto max-w-3xl px-5 py-8 text-muted">Chargement…</p>;
  if (error || !data) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-8 md:px-8">
        <Alert tone="error">{error?.message ?? 'Bloc introuvable.'}</Alert>
      </main>
    );
  }

  const written = data.weeks.filter((w) => w.contentMarkdown);
  const missing = data.weeks.filter((w) => !w.contentMarkdown);
  const today = new Date().toLocaleDateString('fr-FR', { dateStyle: 'long' });

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-6 md:px-8 md:py-8 print:max-w-none print:p-0">
      <div className="flex flex-col gap-1">
        <Link
          to="/parcours"
          className="flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-[#3d4048] print:hidden"
        >
          <ChevronLeftIcon /> Parcours
        </Link>
        <p className="text-sm text-muted">
          Fiches de révision · {data.learnerName} · {today}
        </p>
        <h1 className="font-display text-3xl font-semibold">
          Bloc {data.block.number} · {data.block.title}
        </h1>
      </div>

      {written.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <Button onClick={() => window.print()}>Imprimer ou enregistrer en PDF</Button>
          <p className="text-sm text-muted">
            Dans la fenêtre d’impression, choisissez « Enregistrer au format PDF ».
          </p>
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-[#c9cad6] p-6 text-center text-muted">
          Aucune fiche pour ce bloc. Écrivez-les dans l’onglet « Ma fiche » de chaque semaine.
        </p>
      )}

      {written.map((week) => (
        <article
          key={week.weekId}
          aria-labelledby={`fiche-${week.number}`}
          className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5 print:break-inside-avoid-page print:rounded-none print:border-0 print:border-t print:px-0"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id={`fiche-${week.number}`} className="font-display text-2xl font-semibold">
              Semaine {week.number} · {week.title}
            </h2>
            <Link
              to={`/semaines/${week.number}`}
              state={{ tab: 'fiche' }}
              className="inline-flex min-h-10 items-center text-sm font-semibold text-accent print:hidden"
            >
              Modifier
            </Link>
          </div>
          {/* Les titres de la fiche restent sous celui de la semaine. */}
          <LessonRenderer
            markdown={week.contentMarkdown!}
            className="prose-h1:text-xl prose-h2:mt-4 prose-h2:text-lg prose-h3:text-base"
          />
        </article>
      ))}

      {written.length > 0 && missing.length > 0 ? (
        <p className="text-sm text-muted print:hidden">
          Sans fiche : {missing.map((w) => `semaine ${w.number}`).join(', ')}.
        </p>
      ) : null}
    </main>
  );
}

export default FichesBlocPage;
