/**
 * Regroupe le dossier `content/` en un fichier d'import validé (ADM-05).
 *
 * Structure attendue, une semaine par dossier :
 *   content/bloc-<n>/semaine-<nn>/
 *     semaine.json   { bloc, numero, titre, objectif, heures?, ressources?: [{ titre, url, type, langue }] }
 *     cours/01-<nom>.md            un cours : « # Titre », puis « Durée : 45 min » (facultatif),
 *                                  puis le contenu (Markdown, formules entre $…$ ou $$…$$)
 *     cours/01-<nom>.exercices.md  les exercices corrigés de ce cours (facultatif)
 *     lecon.md       ancien format : une leçon unique, sans dossier cours/ (un seul cours)
 *     tp.md          l'énoncé du TP guidé (facultatif)
 *     exercices.md   exercices de la semaine sans cours (facultatif)
 *   Exercices : « ## Exercice 1 — Titre », l'énoncé, puis « ### Correction » et la correction.
 *     quiz.md        les questions du quiz hebdomadaire (facultatif, format : parseQuestionFile)
 *   content/bloc-0/diagnostic.md   le test de diagnostic (facultatif)
 *   content/bloc-<n>/examen.md     l'examen de bilan du bloc (facultatif)
 *
 * Usage : npm run content:bundle [dossier-source] [fichier-de-sortie]
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RESOURCE_TYPES,
  contentBundleSchema,
  type Difficulty,
  type QuestionType,
  type ContentBundle,
  type ContentBundleInput,
} from '@mia/shared';
import { z } from 'zod';

const weekMetaSchema = z.object({
  bloc: z.int().min(0),
  numero: z.int().min(1),
  titre: z.string().min(1),
  objectif: z.string().min(1),
  heures: z.int().min(1).max(40).optional(),
  ressources: z
    .array(
      z.object({
        titre: z.string(),
        url: z.string(),
        type: z.enum(RESOURCE_TYPES),
        langue: z.string().default('fr'),
      }),
    )
    .default([]),
});

/**
 * Découpe un fichier d'exercices : chaque « ## » ouvre un exercice, « ### Correction » sépare la
 * correction. Le titre (« ## Exercice 1 — Formes et axes ») est gardé en gras en tête de l'énoncé ;
 * l'interface numérote elle-même les exercices.
 */
export function parseExercises(markdown: string, source: string) {
  const parts = markdown.split(/^## (.*)$/m).slice(1);
  const exercises = [];
  for (let i = 0; i < parts.length; i += 2) {
    const heading = parts[i]!.trim();
    const [statement, solution] = parts[i + 1]!.split(/^### Correction\s*$/m);
    if (!statement?.trim() || !solution?.trim()) {
      throw new Error(
        `${source} : l'exercice ${i / 2 + 1} doit avoir un énoncé et une section « ### Correction ».`,
      );
    }
    const title = heading.replace(/^Exercice\s*\d*\s*[—–:-]?\s*/i, '').trim();
    exercises.push({
      statementMarkdown: `${title ? `**${title}**\n\n` : ''}${statement.trim()}`,
      solutionMarkdown: solution.trim(),
    });
  }
  return exercises;
}

/**
 * Lit les cours d'une semaine (dossier cours/, triés par nom de fichier). Chaque fichier commence
 * par « # Titre », éventuellement suivi de « Durée : 45 min » ; ses exercices sont dans le
 * fichier de même nom terminé par « .exercices.md ».
 */
const IMAGE_TYPES: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};
const MAX_IMAGE_BYTES = 300_000;

/**
 * Intègre les illustrations d'un cours : chaque « ![texte](images/nom.svg "Légende") » qui pointe
 * vers un fichier local (légende entre guillemets droits ou apostrophes) devient une image intégrée (data URI), pour que le cours tienne dans le
 * fichier d'import. Les adresses http(s) restent telles quelles.
 */
export function inlineImages(markdown: string, dir: string, source: string) {
  const result = markdown.replace(
    /!\[([^\]]*)\]\(([^)\s]+)((?:\s+(?:"[^"]*"|'[^']*'))?)\)/g,
    (whole, alt: string, target: string, title: string) => {
      if (/^(https?:|data:)/.test(target)) return whole;
      if (!alt.trim())
        throw new Error(`${source} : l'image ${target} n'a pas de texte alternatif.`);
      const type = IMAGE_TYPES[target.slice(target.lastIndexOf('.')).toLowerCase()];
      if (!type) throw new Error(`${source} : format d'image non pris en charge (${target}).`);
      const file = join(dir, target);
      if (!existsSync(file)) throw new Error(`${source} : image introuvable (${target}).`);
      const bytes = readFileSync(file);
      if (bytes.length > MAX_IMAGE_BYTES) {
        throw new Error(`${source} : image trop lourde (${target}, 300 Ko au plus).`);
      }
      return `![${alt}](data:${type};base64,${bytes.toString('base64')}${title})`;
    },
  );
  // Une image restée en chemin local n'a pas été reconnue (crochets dans le texte alternatif, par exemple).
  const missed = /!\[[^\n]*?\]\((?!https?:|data:)[^)\s]+/.exec(result);
  if (missed) {
    throw new Error(
      `${source} : image non intégrée (« ${missed[0].slice(0, 60)}… ») ; évitez les crochets dans le texte alternatif.`,
    );
  }
  return result;
}

/**
 * Manifeste des audios (content/audio/manifeste.json), tenu à jour par generer_audio.py.
 * Un cours reçoit son audio seulement si le texte « NN-nom.audio.txt » n'a pas changé depuis
 * la génération : sinon, l'audio en ligne ne correspondrait plus au texte.
 */
interface AudioManifest {
  baseUrl: string;
  voix: string;
  vitesse?: string;
  items: Record<string, { cle: string; sha256: string; duree: number }>;
}

export type AudioResolver = (
  lessonFile: string,
) => { url: string; durationSeconds: number; transcript: string } | null;

export function audioResolver(contentDir: string): (lessonsDir: string) => AudioResolver {
  const file = join(contentDir, 'audio', 'manifeste.json');
  const manifest: AudioManifest | null = existsSync(file)
    ? (JSON.parse(readFileSync(file, 'utf8')) as AudioManifest)
    : null;
  return (lessonsDir) => (lessonFile) => {
    const textFile = join(lessonsDir, lessonFile.replace(/\.md$/, '.audio.txt'));
    if (!existsSync(textFile)) return null;
    const transcript = readFileSync(textFile, 'utf8').replace(/\r\n/g, '\n').trim();
    // bloc-1/semaine-04/01-matrice-transformation
    const id = `${relative(contentDir, dirname(lessonsDir)).split(/[\\/]/).join('/')}/${lessonFile.replace(/\.md$/, '')}`;
    const item = manifest?.items[id];
    // Même empreinte que generer_audio.py : voix | vitesse | texte.
    const sha = createHash('sha256')
      .update(`${manifest?.voix}|${manifest?.vitesse ?? '1.0'}|${transcript}`)
      .digest('hex');
    if (!manifest?.baseUrl || !item || item.sha256 !== sha) {
      console.warn(`  (audio à générer : ${id})`);
      return null;
    }
    return { url: `${manifest.baseUrl}/${item.cle}`, durationSeconds: item.duree, transcript };
  };
}

/**
 * Manifeste des vidéos (content/video/manifeste.json), tenu à jour par generer_videos.py.
 * Même principe que pour l'audio : la vidéo n'est reliée au cours que si sa scène
 * (NN-nom.video.py), le style commun, la voix et ses images n'ont pas changé depuis le rendu.
 */
interface VideoManifest {
  baseUrl: string;
  items: Record<
    string,
    { cle: string; sha256: string; duree: number; taille: number; sousTitres: string }
  >;
}

export type VideoResolver = (lessonFile: string) => {
  url: string;
  durationSeconds: number;
  sizeBytes: number;
  subtitlesVtt: string;
} | null;

function filesIn(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? filesIn(path) : [path];
    });
}

export function videoResolver(contentDir: string): (lessonsDir: string) => VideoResolver {
  const videoDir = join(contentDir, 'video');
  const file = join(videoDir, 'manifeste.json');
  const manifest: VideoManifest | null = existsSync(file)
    ? (JSON.parse(readFileSync(file, 'utf8')) as VideoManifest)
    : null;
  return (lessonsDir) => (lessonFile) => {
    const base = lessonFile.replace(/\.md$/, '');
    const scene = join(lessonsDir, `${base}.video.py`);
    if (!existsSync(scene)) return null;
    const id = `${relative(contentDir, dirname(lessonsDir)).split(/[\\/]/).join('/')}/${base}`;
    // Même empreinte que generer_videos.py : nom puis contenu de chaque fichier source.
    const hash = createHash('sha256');
    for (const source of [
      join(videoDir, 'style.py'),
      join(videoDir, 'voix.py'),
      scene,
      ...filesIn(join(lessonsDir, 'medias', base)),
    ]) {
      hash.update(basename(source));
      hash.update(readFileSync(source));
    }
    const item = manifest?.items[id];
    const vtt = item ? join(videoDir, item.sousTitres) : '';
    if (!manifest?.baseUrl || !item || item.sha256 !== hash.digest('hex') || !existsSync(vtt)) {
      console.warn(`  (vidéo à générer : ${id})`);
      return null;
    }
    return {
      url: `${manifest.baseUrl}/${item.cle}`,
      durationSeconds: item.duree,
      sizeBytes: item.taille,
      subtitlesVtt: readFileSync(vtt, 'utf8').trim(),
    };
  };
}

export function parseLessons(
  dir: string,
  where: string,
  audioFor: AudioResolver = () => null,
  videoFor: VideoResolver = () => null,
) {
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !/\.(exercices|images)\.md$/.test(f))
    .sort();
  const orphan = readdirSync(dir).find(
    (f) => f.endsWith('.exercices.md') && !files.includes(f.replace(/\.exercices\.md$/, '.md')),
  );
  if (orphan) {
    throw new Error(
      `${where}/${orphan} : aucun cours ne porte ce nom (attendu : ${orphan.replace(/\.exercices\.md$/, '.md')}).`,
    );
  }
  if (files.length === 0) throw new Error(`${where} : le dossier ne contient aucun cours.`);
  return files.map((file) => {
    const source = `${where}/${file}`;
    const text = readFileSync(join(dir, file), 'utf8').replace(/\r\n/g, '\n').trim();
    const title = /^# (.+)$/m.exec(text.split('\n')[0] ?? '')?.[1]?.trim();
    if (!title) throw new Error(`${source} : la première ligne doit être « # Titre du cours ».`);
    let rest = text.split('\n').slice(1).join('\n').trim();
    let estimatedMinutes: number | null = null;
    const duration = /^Durée\s*:\s*(\d+)\s*min\s*$/im.exec(rest.split('\n')[0] ?? '');
    if (duration) {
      estimatedMinutes = Number(duration[1]);
      rest = rest.split('\n').slice(1).join('\n').trim();
    }
    if (!rest) throw new Error(`${source} : le cours est vide.`);
    const exercisesFile = join(dir, file.replace(/\.md$/, '.exercices.md'));
    return {
      title,
      estimatedMinutes,
      contentMarkdown: inlineImages(rest, dir, source),
      exercises: parseExercises(
        inlineImages(readOptional(exercisesFile), dir, `${where}/${relative(dir, exercisesFile)}`),
        relative(dir, exercisesFile),
      ),
      audio: audioFor(file),
      video: videoFor(file),
    };
  });
}

const TYPES: Record<string, QuestionType> = {
  'choix unique': 'SINGLE_CHOICE',
  'choix multiples': 'MULTIPLE_CHOICE',
  'vrai ou faux': 'TRUE_FALSE',
  numérique: 'NUMERIC',
};
const DIFFICULTY: Record<string, Difficulty> = {
  facile: 'EASY',
  moyen: 'MEDIUM',
  difficile: 'HARD',
};
const HEADER = /^(Type|Thème|Difficulté|Réponse|Tolérance|Semaine)\s*:\s*(.+)$/;
const CHOICE = /^- \[([ xX])\] (.+)$/;

function parseNumber(raw: string, where: string): number {
  const value = Number(raw.trim().replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(value)) throw new Error(`${where} : « ${raw} » n'est pas un nombre.`);
  return value;
}

type QuestionDraft = Record<string, unknown>;

/**
 * Lit un fichier de questions (quiz.md, diagnostic.md, examen.md). Avant la première question,
 * des lignes de réglage (« Seuil : 70 », « Durée : 60 », « Délai : 48 », « Tirage : Thème = 3 »).
 * Chaque question :
 *
 *   ## Question …
 *   Type : choix unique | choix multiples | vrai ou faux | numérique
 *   Thème : Dérivées                                (le domaine, pour le diagnostic)
 *   Difficulté : facile | moyen | difficile        (facultatif, moyen par défaut)
 *   Réponse : vrai | faux | 2,5                     (vrai ou faux, numérique)
 *   Tolérance : 0,01                                (numérique, facultatif)
 *   Semaine : 5                                     (examens, facultatif : « semaines à revoir »)
 *
 *   Énoncé en Markdown…
 *   - [x] bon choix                                 (choix : une ligne chacun)
 *   - [ ] mauvais choix
 *
 *   ### Explication
 *   Pourquoi la bonne réponse est la bonne.
 *
 * Le résultat est validé ensuite par le même schéma que l'API.
 */
export function parseQuestionFile(
  markdown: string,
  source: string,
): { settings: Map<string, string[]>; questions: QuestionDraft[] } {
  const [preamble = '', ...sections] = markdown.split(/^## .*$/m);
  const settings = new Map<string, string[]>();
  for (const line of preamble.split('\n')) {
    const match = /^(Seuil|Durée|Délai|Tirage)\s*:\s*(.+)$/.exec(line.trim());
    if (match) settings.set(match[1]!, [...(settings.get(match[1]!) ?? []), match[2]!.trim()]);
  }

  const questions = sections.map((section, index) => {
    const where = `${source}, question ${index + 1}`;
    const [body = '', explanation] = section.split(/^### Explication\s*$/m);
    if (!explanation?.trim()) throw new Error(`${where} : section « ### Explication » manquante.`);

    const lines = body.trim().split('\n');
    const meta: Record<string, string> = {};
    while (lines.length > 0) {
      const match = HEADER.exec(lines[0]!.trim());
      if (!match) break;
      meta[match[1]!] = match[2]!.trim();
      lines.shift();
    }
    const type = TYPES[(meta.Type ?? '').toLowerCase()];
    if (!type) throw new Error(`${where} : « Type : » absent ou inconnu (${meta.Type ?? 'vide'}).`);
    const difficulty = DIFFICULTY[(meta['Difficulté'] ?? 'moyen').toLowerCase()];
    if (!difficulty) throw new Error(`${where} : difficulté inconnue (${meta['Difficulté']}).`);

    const choices: { id: string; text: string; correct: boolean }[] = [];
    const prompt: string[] = [];
    for (const line of lines) {
      const choice = CHOICE.exec(line.trim());
      if (choice) {
        choices.push({
          id: String.fromCharCode(97 + choices.length),
          text: choice[2]!.trim(),
          correct: choice[1] !== ' ',
        });
      } else prompt.push(line);
    }
    const common = {
      type,
      theme: meta['Thème'] ?? '',
      difficulty,
      prompt: prompt.join('\n').trim(),
      explanation: explanation.trim(),
      ...(meta.Semaine ? { weekNumber: parseNumber(meta.Semaine, where) } : {}),
    };
    const asChoices = choices.map(({ id, text }) => ({ id, text }));
    const correct = choices.filter((c) => c.correct).map((c) => c.id);

    switch (type) {
      case 'SINGLE_CHOICE':
        if (correct.length !== 1)
          throw new Error(`${where} : cochez exactement un choix « - [x] ».`);
        return { ...common, choices: asChoices, correctAnswer: correct[0] };
      case 'MULTIPLE_CHOICE':
        return { ...common, choices: asChoices, correctAnswer: correct };
      case 'TRUE_FALSE': {
        const answer = (meta['Réponse'] ?? '').toLowerCase();
        if (answer !== 'vrai' && answer !== 'faux') {
          throw new Error(`${where} : « Réponse : vrai » ou « Réponse : faux » attendu.`);
        }
        return { ...common, correctAnswer: answer === 'vrai' };
      }
      case 'NUMERIC':
        if (!meta['Réponse']) throw new Error(`${where} : « Réponse : <nombre> » attendu.`);
        return {
          ...common,
          correctAnswer: parseNumber(meta['Réponse'], where),
          tolerance: meta['Tolérance'] ? parseNumber(meta['Tolérance'], where) : 0,
        };
    }
  });
  return { settings, questions };
}

type Bundle = ContentBundleInput;

const setting = (settings: Map<string, string[]>, key: string, source: string) => {
  const value = settings.get(key)?.[0];
  return value === undefined ? {} : { [key]: parseNumber(value, `${source} (${key})`) };
};

/** quiz.md d'une semaine : « Seuil » facultatif. */
export function parseQuiz(markdown: string, source: string): Bundle['weeks'][number]['quiz'] {
  if (!markdown.trim()) return undefined;
  const { settings, questions } = parseQuestionFile(markdown, source);
  const threshold = setting(settings, 'Seuil', source).Seuil;
  return {
    ...(threshold !== undefined ? { passThreshold: threshold } : {}),
    questions,
  } as Bundle['weeks'][number]['quiz']; // validé ensuite par contentBundleSchema
}

/** bloc-0/diagnostic.md : le thème de chaque question est son domaine (RG-04). */
export function parseDiagnostic(markdown: string, source: string): Bundle['diagnostic'] {
  if (!markdown.trim()) return undefined;
  return { questions: parseQuestionFile(markdown, source).questions } as Bundle['diagnostic'];
}

/** bloc-N/examen.md : seuil, durée (min), délai avant de retenter (h), tirage par thème, banque. */
export function parseExam(
  markdown: string,
  blockNumber: number,
  source: string,
): NonNullable<Bundle['exams']>[number] | undefined {
  if (!markdown.trim()) return undefined;
  const { settings, questions } = parseQuestionFile(markdown, source);
  const drawRules = (settings.get('Tirage') ?? []).map((raw) => {
    const match = /^(.+?)\s*=\s*(\d+)$/.exec(raw);
    if (!match)
      throw new Error(`${source} : « Tirage : ${raw} » doit s'écrire « Tirage : Thème = 3 ».`);
    return { theme: match[1]!.trim(), count: Number(match[2]) };
  });
  const value = (key: string) => setting(settings, key, source)[key];
  return {
    blockNumber,
    ...(value('Seuil') !== undefined ? { passThreshold: value('Seuil') } : {}),
    ...(value('Durée') !== undefined ? { durationMinutes: value('Durée') } : {}),
    ...(value('Délai') !== undefined ? { retryDelayHours: value('Délai') } : {}),
    drawRules,
    questions,
  } as NonNullable<Bundle['exams']>[number];
}

function readOptional(path: string): string {
  return existsSync(path) ? readFileSync(path, 'utf8').trim() : '';
}

export function bundleContent(sourceDir: string): ContentBundle {
  const weekDirs = readdirSync(sourceDir)
    .filter((block) => /^bloc-\d+$/.test(block) && statSync(join(sourceDir, block)).isDirectory())
    .flatMap((block) =>
      readdirSync(join(sourceDir, block))
        .filter((week) => /^semaine-\d+$/.test(week))
        .map((week) => join(sourceDir, block, week)),
    )
    .sort();

  const audioFor = audioResolver(sourceDir);
  const videoFor = videoResolver(sourceDir);
  const weeks: ContentBundleInput['weeks'] = weekDirs.map((dir) => {
    const where = relative(sourceDir, dir);
    const meta = weekMetaSchema.parse(JSON.parse(readFileSync(join(dir, 'semaine.json'), 'utf8')));
    const lessonsDir = join(dir, 'cours');
    const hasLessons = existsSync(lessonsDir) && statSync(lessonsDir).isDirectory();
    const lesson = readOptional(join(dir, 'lecon.md'));
    if (hasLessons && lesson) {
      throw new Error(`${where} : choisissez entre le dossier cours/ et lecon.md, pas les deux.`);
    }
    if (!hasLessons && !lesson) {
      throw new Error(`${where} : il faut un dossier cours/ (ou, à l'ancien format, lecon.md).`);
    }
    return {
      blockNumber: meta.bloc,
      number: meta.numero,
      title: meta.titre,
      objective: meta.objectif,
      estimatedHours: meta.heures ?? null,
      ...(hasLessons
        ? {
            lessons: parseLessons(
              lessonsDir,
              `${where}/cours`,
              audioFor(lessonsDir),
              videoFor(lessonsDir),
            ),
          }
        : { lessonMarkdown: lesson }),
      labMarkdown: readOptional(join(dir, 'tp.md')),
      resources: meta.ressources.map((r) => ({
        title: r.titre,
        url: r.url,
        type: r.type,
        language: r.langue,
      })),
      exercises: parseExercises(readOptional(join(dir, 'exercices.md')), `${where}/exercices.md`),
      quiz: parseQuiz(readOptional(join(dir, 'quiz.md')), `${where}/quiz.md`),
    };
  });

  const blockDirs = readdirSync(sourceDir)
    .filter((block) => /^bloc-\d+$/.test(block) && statSync(join(sourceDir, block)).isDirectory())
    .sort((a, b) => blockNumberOf(a) - blockNumberOf(b));
  const diagnostic = parseDiagnostic(
    readOptional(join(sourceDir, 'bloc-0', 'diagnostic.md')),
    'bloc-0/diagnostic.md',
  );
  const exams = blockDirs.flatMap((block) => {
    const exam = parseExam(
      readOptional(join(sourceDir, block, 'examen.md')),
      blockNumberOf(block),
      `${block}/examen.md`,
    );
    return exam ? [exam] : [];
  });

  // Même validation que l'API : un fichier qui passe ici sera accepté à l'import.
  return contentBundleSchema.parse({ weeks, diagnostic, exams });
}

const blockNumberOf = (dir: string) => Number(dir.replace('bloc-', ''));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
  const source = resolve(process.argv[2] ?? join(repoRoot, 'content'));
  const output = resolve(process.argv[3] ?? join(repoRoot, 'content', 'dist', 'contenu.json'));
  try {
    const bundle = bundleContent(source);
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, JSON.stringify(bundle, null, 2));
    console.info(
      `[contenu] ${bundle.weeks.length} semaine(s) regroupée(s) dans ${relative(process.cwd(), output)}`,
    );
    if (bundle.diagnostic) {
      console.info(`  - test de diagnostic · ${bundle.diagnostic.questions.length} question(s)`);
    }
    for (const exam of bundle.exams) {
      const drawn = exam.drawRules.reduce((n, r) => n + r.count, 0);
      console.info(
        `  - examen du bloc ${exam.blockNumber} · ${drawn} question(s) tirée(s) dans une banque de ${exam.questions.length}`,
      );
    }
    for (const week of bundle.weeks) {
      const exercises =
        week.exercises.length +
        week.lessons.reduce((total, lesson) => total + lesson.exercises.length, 0);
      console.info(
        `  - semaine ${week.number} (bloc ${week.blockNumber}) : ${week.title} · ${week.lessons.length} cours, ${exercises} exercice(s), ${week.resources.length} ressource(s), ${week.quiz?.questions.length ?? 0} question(s) de quiz`,
      );
    }
  } catch (error) {
    console.error(
      '[contenu] Fichier invalide :',
      error instanceof z.ZodError ? z.prettifyError(error) : error,
    );
    process.exit(1);
  }
}
