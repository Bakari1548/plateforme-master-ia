import { NOTE_MAX_LENGTH, type NoteDto } from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { LessonRenderer } from '../../components/LessonRenderer';
import { Alert, Button } from '../../components/ui';
import { notesApi } from '../../services/revision-api';

const SAVE_DELAY_MS = 1200;
const noteKey = (weekId: string) => ['notes', weekId] as const;

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

/**
 * Fiche de révision d'une semaine (FICHE-01) : du Markdown, avec les formules entre $…$,
 * enregistré tout seul peu après la dernière frappe, et quand on quitte l'onglet.
 */
export function NoteEditor({ weekId, blockNumber }: { weekId: string; blockNumber: number }) {
  const {
    data: note,
    isPending,
    error,
  } = useQuery({
    queryKey: noteKey(weekId),
    queryFn: () => notesApi.get(weekId),
    // Seul cet éditeur modifie la fiche : le cache fait foi, sans relecture qui écraserait la frappe.
    staleTime: Infinity,
  });
  if (isPending) return <p className="text-muted">Chargement de la fiche…</p>;
  if (error || !note) return <Alert tone="error">{error?.message ?? 'Fiche introuvable.'}</Alert>;
  return <Editor key={weekId} note={note} blockNumber={blockNumber} />;
}

function Editor({ note, blockNumber }: { note: NoteDto; blockNumber: number }) {
  const queryClient = useQueryClient();
  const textId = useId();
  const [text, setText] = useState(note.contentMarkdown);
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [savedAt, setSavedAt] = useState(note.updatedAt);
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useMutation({
    mutationFn: (content: string) => notesApi.save(note.weekId, content),
    onSuccess: (saved, content) => {
      queryClient.setQueryData(noteKey(note.weekId), saved);
      setSavedAt(saved.updatedAt);
      if (pending.current === content) pending.current = null;
    },
  });
  const saveRef = useRef(save.mutate);
  saveRef.current = save.mutate;

  const flush = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (pending.current !== null) saveRef.current(pending.current);
  };

  useEffect(() => {
    // Fermeture de la page avec une frappe pas encore envoyée : le navigateur demande confirmation.
    const warn = (event: BeforeUnloadEvent) => {
      if (pending.current !== null) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      // Changement d'onglet ou de page : ce qui reste part tout de suite, et le cache le garde.
      if (timer.current) clearTimeout(timer.current);
      const content = pending.current;
      if (content === null) return;
      queryClient.setQueryData(noteKey(note.weekId), { ...note, contentMarkdown: content });
      void notesApi
        .save(note.weekId, content)
        .then((saved) => queryClient.setQueryData(noteKey(note.weekId), saved))
        .catch(() => queryClient.invalidateQueries({ queryKey: noteKey(note.weekId) }));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onChange = (value: string) => {
    setText(value);
    pending.current = value;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  };

  const tooLong = text.length > NOTE_MAX_LENGTH;
  const dirty = pending.current !== null;
  const status = save.isPending
    ? 'Enregistrement…'
    : save.isError
      ? null
      : dirty
        ? 'Modifications non enregistrées'
        : savedAt
          ? `Enregistrée à ${formatTime(savedAt)}`
          : 'Rien d’écrit pour l’instant';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Mode d’affichage" className="flex rounded-xl bg-paper p-1">
          {(['write', 'preview'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                if (m === 'preview') flush();
                setMode(m);
              }}
              className={`min-h-10 rounded-lg px-4 text-sm font-semibold ${mode === m ? 'bg-surface text-ink shadow-sm' : 'text-muted'}`}
            >
              {m === 'write' ? 'Écrire' : 'Aperçu'}
            </button>
          ))}
        </div>
        <p role="status" className="text-sm text-muted">
          {status}
        </p>
      </div>

      {mode === 'write' ? (
        <>
          <label htmlFor={textId} className="sr-only">
            Ma fiche de révision
          </label>
          <textarea
            id={textId}
            value={text}
            onChange={(event) => onChange(event.target.value)}
            onBlur={flush}
            rows={16}
            placeholder={
              '## À retenir\n- Une définition, en une phrase\n- Une formule : $\\det(A) \\neq 0$\n\n## Mes pièges\n- …'
            }
            aria-describedby={`${textId}-aide`}
            className="min-h-80 w-full rounded-xl border-[1.5px] border-[#c9cad6] bg-surface p-4 font-mono text-[15px] leading-relaxed focus:border-accent focus:outline-none"
          />
          <p id={`${textId}-aide`} className="text-sm text-muted">
            Markdown accepté : titres avec <code>##</code>, listes avec <code>-</code>, formules
            entre <code>$…$</code>. La fiche s’enregistre toute seule.
            {text.length > NOTE_MAX_LENGTH * 0.9
              ? ` ${text.length.toLocaleString('fr-FR')} / ${NOTE_MAX_LENGTH.toLocaleString('fr-FR')} caractères.`
              : ''}
          </p>
        </>
      ) : text.trim() ? (
        <div className="rounded-xl border border-line bg-surface p-5">
          <LessonRenderer markdown={text} />
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[#c9cad6] p-6 text-center text-muted">
          La fiche est vide.
        </p>
      )}

      {tooLong ? (
        <Alert tone="error">
          La fiche dépasse {NOTE_MAX_LENGTH.toLocaleString('fr-FR')} caractères : raccourcissez-la
          pour qu’elle s’enregistre.
        </Alert>
      ) : null}
      {save.isError && !tooLong ? (
        <Alert tone="error">
          {save.error.message}{' '}
          <Button
            variant="secondary"
            className="ml-2 min-h-9 px-3 text-sm"
            onClick={() => saveRef.current(text)}
          >
            Réessayer
          </Button>
        </Alert>
      ) : null}

      <Link
        to={`/blocs/${blockNumber}/fiches`}
        className="inline-flex min-h-11 items-center self-start font-semibold text-accent"
      >
        Toutes mes fiches du bloc {blockNumber}, à relire ou imprimer
      </Link>
    </div>
  );
}
