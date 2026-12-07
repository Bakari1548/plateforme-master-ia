import type { LessonAudio as LessonAudioDto } from '@mia/shared';

export function formatDuration(seconds: number) {
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const rest = String(total % 60).padStart(2, '0');
  return `${minutes} min ${rest} s`;
}

/**
 * Résumé audio d'un cours : à écouter avant la lecture pour avoir une vue d'ensemble.
 * Le fichier n'est chargé qu'au clic (preload="none") : rien n'est téléchargé pour qui ne l'écoute pas.
 */
export function LessonAudio({
  audio,
  embedded = false,
}: {
  audio: LessonAudioDto;
  /** Affiché dans l'encadré de la vidéo : sans titre ni cadre propres. */
  embedded?: boolean;
}) {
  const player = (
    <>
      <audio controls preload="none" src={audio.url} className="w-full">
        Votre navigateur ne lit pas l’audio. <a href={audio.url}>Télécharger le fichier MP3</a>.
      </audio>
      <details className="text-sm">
        <summary className="min-h-10 cursor-pointer py-2 font-semibold text-accent">
          Lire la transcription
        </summary>
        <div className="flex flex-col gap-3 pb-1 leading-relaxed text-ink-soft">
          {audio.transcript.split(/\n{2,}/).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </details>
    </>
  );
  if (embedded) return player;
  return (
    <section
      aria-labelledby="cours-audio"
      className="mt-5 flex max-w-3xl flex-col gap-2 rounded-2xl border border-line bg-surface p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="cours-audio" className="text-base font-semibold">
          Le cours en {formatDuration(audio.durationSeconds)}
        </h2>
        <span className="text-xs text-muted">À écouter avant de lire : la vue d’ensemble</span>
      </div>
      {player}
      <p className="text-xs text-muted">
        Voix de synthèse : Kokoro, entraîné notamment sur les enregistrements SIWIS (licence CC BY
        4.0).
      </p>
    </section>
  );
}
