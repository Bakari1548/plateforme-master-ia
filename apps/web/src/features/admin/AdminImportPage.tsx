import { contentBundleSchema, type ContentBundle, type ImportReport } from '@mia/shared';
import { useMutation } from '@tanstack/react-query';
import { useState, type ChangeEvent } from 'react';
import { z } from 'zod';
import { Alert, Button } from '../../components/ui';
import { contentAdminApi } from '../../services/curriculum-api';
import { useInvalidateCurriculum } from '../curriculum/use-curriculum';

const ACTION_LABELS = {
  CREATE: 'Création',
  UPDATE: 'Mise à jour',
  UNCHANGED: 'Inchangée',
} as const;

/**
 * Import du contenu (ADM-05) : le fichier produit par `npm run content:bundle` est vérifié, simulé,
 * puis importé. Les nouvelles semaines arrivent en brouillon.
 */
export function AdminImportPage() {
  const invalidate = useInvalidateCurriculum();
  const [bundle, setBundle] = useState<ContentBundle | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);

  const run = useMutation({
    mutationFn: ({ dryRun }: { dryRun: boolean }) => contentAdminApi.importContent(bundle!, dryRun),
    onSuccess: async (result) => {
      setReport(result);
      if (!result.dryRun) await invalidate();
    },
  });

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    setBundle(null);
    setReport(null);
    setFileError(null);
    run.reset();
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = contentBundleSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) setFileError(z.prettifyError(parsed.error));
      else setBundle(parsed.data);
    } catch {
      setFileError('Ce fichier n’est pas un JSON valide.');
    }
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Importer du contenu</h1>
        <p className="mt-2 text-muted">
          Choisissez le fichier produit par <code>npm run content:bundle</code> (dossier{' '}
          <code>content/dist</code>). Faites d’abord une simulation : rien n’est enregistré avant la
          confirmation.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="import-file" className="text-sm font-semibold">
          Fichier d’import (.json)
        </label>
        <input
          id="import-file"
          type="file"
          accept="application/json,.json"
          onChange={onFile}
          className="min-h-12 rounded-xl border-[1.5px] border-dashed border-accent/50 bg-accent-soft/40 p-3 text-sm"
        />
      </div>

      {fileError ? (
        <Alert tone="error">
          <pre className="whitespace-pre-wrap font-sans">{fileError}</pre>
        </Alert>
      ) : null}
      {bundle ? (
        <Alert tone="info">
          {bundle.weeks.length} semaine(s) trouvée(s) dans le fichier
          {bundle.diagnostic ? ', avec le test de diagnostic' : ''}
          {bundle.exams?.length ? `, ${bundle.exams.length} examen(s) de bilan` : ''}.
        </Alert>
      ) : null}
      {run.error ? <Alert tone="error">{run.error.message}</Alert> : null}

      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          disabled={!bundle}
          loading={run.isPending && run.variables?.dryRun}
          onClick={() => run.mutate({ dryRun: true })}
        >
          Simuler l’import
        </Button>
        <Button
          disabled={!report?.dryRun}
          loading={run.isPending && run.variables?.dryRun === false}
          onClick={() => run.mutate({ dryRun: false })}
        >
          Importer
        </Button>
      </div>

      {report ? (
        <section
          aria-labelledby="rapport"
          className="rounded-2xl border border-line bg-surface p-5"
        >
          <h2 id="rapport" className="font-display text-lg font-semibold">
            {report.dryRun ? 'Résultat de la simulation' : 'Import terminé'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {report.created} création(s) · {report.updated} mise(s) à jour · {report.unchanged}{' '}
            inchangée(s)
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th scope="col" className="border-b border-line py-2">
                    SEMAINE
                  </th>
                  <th scope="col" className="border-b border-line py-2">
                    TITRE
                  </th>
                  <th scope="col" className="border-b border-line py-2">
                    COURS
                  </th>
                  <th scope="col" className="border-b border-line py-2">
                    ACTION
                  </th>
                  <th scope="col" className="border-b border-line py-2">
                    VERSION
                  </th>
                </tr>
              </thead>
              <tbody>
                {report.weeks.map((w) => (
                  <tr key={w.number}>
                    <td className="border-b border-line-soft py-2 font-semibold">{w.number}</td>
                    <td className="border-b border-line-soft py-2">{w.title}</td>
                    <td className="border-b border-line-soft py-2">{w.lessons}</td>
                    <td className="border-b border-line-soft py-2">{ACTION_LABELS[w.action]}</td>
                    <td className="border-b border-line-soft py-2">{w.newWeekVersion ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {report.assessments.length > 0 ? (
            <>
              <h3 className="mt-5 font-semibold">Évaluations des blocs</h3>
              <ul className="mt-2 flex flex-col gap-1 text-sm">
                {report.assessments.map((a) => (
                  <li key={a.label}>
                    <span className="font-semibold">{a.label}</span> · {ACTION_LABELS[a.action]} ·{' '}
                    {a.questions} question{a.questions > 1 ? 's' : ''}
                    {a.action === 'CREATE' ? ' · arrive en brouillon, à publier' : ''}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
