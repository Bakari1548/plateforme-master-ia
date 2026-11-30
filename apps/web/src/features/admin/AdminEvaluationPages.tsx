import { Link, useParams } from 'react-router';
import { Alert } from '../../components/ui';
import { useCourse } from '../curriculum/use-curriculum';
import { AssessmentEditor } from './AssessmentEditor';

/** Test de diagnostic (TEST-01, ADM-02) : rattaché au bloc 0. */
export function AdminDiagnosticPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Test de diagnostic</h1>
        <p className="mt-1 text-sm text-muted">
          Passé une seule fois par chaque apprenant ; il ouvre le bloc 1 et donne un profil par
          domaine : maîtrisé (tout juste), à revoir (au moins la moitié), à apprendre.
        </p>
      </div>
      <AssessmentEditor target={{ kind: 'DIAGNOSTIC' }} heading="Réglages et questions" />
    </div>
  );
}

/** Examen de bilan d'un bloc (TEST-02, RG-05, ADM-02). */
export function AdminExamenPage() {
  const number = Number(useParams().numero);
  const { data: course, isPending, error } = useCourse({ preview: true });
  const block = course?.blocks.find((b) => b.number === number);

  if (isPending) return <p className="text-muted">Chargement…</p>;
  if (error || !block) return <Alert tone="error">{error?.message ?? 'Bloc introuvable.'}</Alert>;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/admin/contenu" className="text-sm font-semibold text-accent">
          ← Contenu du parcours
        </Link>
        <h1 className="mt-1 font-display text-3xl font-semibold">
          Examen de bilan · Bloc {block.number}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {block.title}.{' '}
          {block.hasProject
            ? 'Ce bloc a un projet : le bloc suivant s’ouvrira quand l’examen sera réussi et le projet validé.'
            : 'Réussir l’examen ouvre le bloc suivant.'}{' '}
          Rattachez chaque question à une semaine du bloc pour que le rapport indique les semaines à
          revoir.
        </p>
      </div>
      <AssessmentEditor
        key={block.id}
        target={{ kind: 'BLOCK_EXAM', blockId: block.id }}
        heading="Réglages et banque de questions"
      />
    </div>
  );
}
