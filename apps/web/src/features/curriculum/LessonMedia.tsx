import type { LessonAudio as LessonAudioDto, LessonVideo as LessonVideoDto } from '@mia/shared';
import { useEffect, useMemo, useState } from 'react';
import { formatDuration, LessonAudio } from './LessonAudio';

/** Taille lisible, en mégaoctets à la française : 3,4 Mo. */
function formatSize(bytes: number) {
  return `${(bytes / 1_000_000).toFixed(1).replace('.', ',')} Mo`;
}

/** Le MP3 est encodé à 64 kbit/s : environ 8 000 octets par seconde. */
const AUDIO_BYTES_PER_SECOND = 8_000;

/** Sous-titres WebVTT servis depuis la page (blob:), sans requête vers le stockage. */
function useSubtitlesUrl(vtt: string) {
  const url = useMemo(() => {
    if (typeof URL.createObjectURL !== 'function') return null;
    return URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }));
  }, [vtt]);
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);
  return url;
}

/**
 * Introduction d'un cours : la vidéo animée, ou l'audio seul pour économiser les données.
 * Rien n'est téléchargé avant le clic sur lecture (preload="none").
 */
export function LessonMedia({
  video,
  audio,
}: {
  video: LessonVideoDto | null;
  audio: LessonAudioDto | null;
}) {
  const [mode, setMode] = useState<'video' | 'audio'>('video');
  const subtitles = useSubtitlesUrl(video?.subtitlesVtt ?? '');

  if (!video) return audio ? <LessonAudio audio={audio} /> : null;

  const showAudio = mode === 'audio' && audio;
  const choice = (value: 'video' | 'audio', label: string) => (
    <button
      type="button"
      aria-pressed={mode === value}
      onClick={() => setMode(value)}
      className={`min-h-10 rounded-full border px-3 text-sm font-semibold transition-colors ${
        mode === value
          ? 'border-accent bg-accent text-white'
          : 'border-line bg-surface text-ink-soft hover:border-accent'
      }`}
    >
      {label}
    </button>
  );

  return (
    <section
      aria-labelledby="cours-media"
      className="mt-5 flex max-w-3xl flex-col gap-3 rounded-2xl border border-line bg-surface p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="cours-media" className="text-base font-semibold">
          Le cours en {formatDuration(video.durationSeconds)}
        </h2>
        {audio ? (
          <div role="group" aria-label="Format" className="flex gap-2">
            {choice('video', `Vidéo · ${formatSize(video.sizeBytes)}`)}
            {choice(
              'audio',
              `Audio seul · ${formatSize(audio.durationSeconds * AUDIO_BYTES_PER_SECOND)}`,
            )}
          </div>
        ) : null}
      </div>
      {showAudio ? (
        <LessonAudio audio={audio} embedded />
      ) : (
        <video
          controls
          preload="none"
          playsInline
          src={video.url}
          className="aspect-video w-full rounded-xl bg-ink"
        >
          {subtitles ? (
            <track kind="subtitles" srcLang="fr" label="Français" src={subtitles} />
          ) : null}
          Votre navigateur ne lit pas la vidéo. <a href={video.url}>Télécharger le fichier MP4</a>.
        </video>
      )}
      <p className="text-xs text-muted">
        À regarder avant de lire : la vue d’ensemble. Animations : Manim. Voix de synthèse : Kokoro,
        entraîné notamment sur les enregistrements SIWIS (licence CC BY 4.0).
      </p>
    </section>
  );
}
