import { DIAGNOSTIC_LEVEL_LABELS, type StartedAttempt, type ThemeResult } from '@mia/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { ChevronLeftIcon } from '../components/icons';
import { Alert, Button } from '../components/ui';
import { AttemptRunner } from '../features/quiz/AttemptRunner';
import { AttemptShell } from '../features/quiz/AttemptShell';
import { useDiagnostic, useStartAttempt } from '../features/quiz/use-quiz';

/**
 * Test de diagnostic (TEST-01, RG-04) : une seule fois, sans limite de temps, réponses
 * enregistrées au fur et à mesure. Le passer ouvre le bloc 1 (RG-10).
 */
export function DiagnosticPage() {
  const { data: info, isPending, error } = useDiagnostic();
  const start = useStartAttempt();
  const [attempt, setAttempt] = useState<StartedAttempt | null>(null);
  const back = (
    <Link
      to="/tableau-de-bord"
      className="flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#3d4048]"
    >
      <ChevronLeftIcon /> {attempt ? 'Reprendre plus tard' : 'Tableau de bord'}
    </Link>
  );

  if (attempt) {
    return <AttemptRunner attempt={attempt} heading="Test de diagnostic" back={back} persist />;
  }

  return (
    <AttemptShell back={back}>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {info ? (
        <>
          <h1 className="font-display text-3xl font-semibold">{info.title}</h1>
          {info.status === 'DONE' ? (
            <>
              <p className="text-[15px] text-muted">
                Vous avez passé le test : voici votre profil par domaine. Il sert à doser votre
                travail sur le bloc 1, qui est maintenant ouvert.
              </p>
              <DiagnosticProfile profile={info.profile ?? []} />
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/parcours"
                  className="inline-flex min-h-12 items-center rounded-xl bg-accent px-5 text-[15px] font-semibold text-white hover:bg-accent-hover"
                >
                  Voir le parcours
                </Link>
                {info.attemptId ? (
                  <Link
                    to={`/resultats/${info.attemptId}`}
                    className="inline-flex min-h-12 items-center px-2 font-semibold text-accent"
                  >
                    Revoir la correction
                  </Link>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <ul className="flex flex-col gap-1.5 text-[15px]">
                <li>{info.questionCount} questions sur cinq domaines de mathématiques.</li>
                <li>Sans aide et sans limite de temps : comptez environ 1 h 30.</li>
                <li>
                  Vos réponses sont enregistrées au fur et à mesure : vous pouvez vous arrêter et
                  reprendre plus tard.
                </li>
                <li>
                  <strong>Une seule fois</strong> : le résultat ne bloque rien, il vous dit où
                  concentrer vos efforts. Le bloc 1 s’ouvre dès que vous l’avez terminé.
                </li>
              </ul>
              {start.error ? <Alert tone="error">{start.error.message}</Alert> : null}
              <Button
                className="self-start"
                loading={start.isPending}
                onClick={() => start.mutate(info.assessmentId, { onSuccess: setAttempt })}
              >
                {info.status === 'IN_PROGRESS' ? 'Reprendre le test' : 'Commencer le test'}
              </Button>
            </>
          )}
        </>
      ) : null}
    </AttemptShell>
  );
}

const LEVEL_STYLES = {
  MASTERED: 'bg-success-soft text-success',
  TO_REVIEW: 'bg-amber-soft text-amber-ink',
  TO_LEARN: 'bg-danger-soft text-danger',
} as const;

/** Profil par domaine : maîtrisé, à revoir, à apprendre (RG-04). */
export function DiagnosticProfile({ profile }: { profile: ThemeResult[] }) {
  return (
    <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
      {profile.map((domain) => (
        <li
          key={domain.theme}
          className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3"
        >
          <span className="min-w-0 flex-1 font-semibold">{domain.theme}</span>
          <span className="text-sm text-muted">
            {domain.correct} / {domain.total}
          </span>
          {domain.level ? (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${LEVEL_STYLES[domain.level]}`}
            >
              {DIAGNOSTIC_LEVEL_LABELS[domain.level]}
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export default DiagnosticPage;
