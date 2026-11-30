/**
 * Regroupe le dossier `content/` en un fichier d'import validé (ADM-05).
 *
 * Structure attendue, une semaine par dossier :
 *   content/bloc-<n>/semaine-<nn>/
 *     semaine.json   { bloc, numero, titre, objectif, heures?, ressources?: [{ titre, url, type, langue }] }
 *     lecon.md       la leçon complète (Markdown, formules entre $…$ ou $$…$$)
 *     tp.md          l'énoncé du TP guidé (facultatif)
 *     exercices.md   « ## Exercice … » puis « ### Correction » (facultatif)
 *     quiz.md        les questions du quiz hebdomadaire (facultatif, format : parseQuestionFile)
 *   content/bloc-0/diagnostic.md   le test de diagnostic (facultatif)
 *   content/bloc-<n>/examen.md     l'examen de bilan du bloc (facultatif)
 *
 * Usage : pnpm content:bundle [dossier-source] [fichier-de-sortie]
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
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

/** Découpe exercices.md en exercices : chaque « ## » ouvre un exercice, « ### Correction » sépare la correction. */
export function parseExercises(markdown: string, source: string) {
  const sections = markdown.split(/^## .*$/m).slice(1);
  return sections.map((section, index) => {
    const [statement, solution] = section.split(/^### Correction\s*$/m);
    if (!statement?.trim() || !solution?.trim()) {
      throw new Error(
        `${source} : l'exercice ${index + 1} doit avoir un énoncé et une section « ### Correction ».`,
      );
    }
    return { statementMarkdown: statement.trim(), solutionMarkdown: solution.trim() };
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

  const weeks: ContentBundleInput['weeks'] = weekDirs.map((dir) => {
    const where = relative(sourceDir, dir);
    const meta = weekMetaSchema.parse(JSON.parse(readFileSync(join(dir, 'semaine.json'), 'utf8')));
    const lesson = readOptional(join(dir, 'lecon.md'));
    if (!lesson) throw new Error(`${where} : lecon.md est obligatoire.`);
    return {
      blockNumber: meta.bloc,
      number: meta.numero,
      title: meta.titre,
      objective: meta.objectif,
      estimatedHours: meta.heures ?? null,
      lessonMarkdown: lesson,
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
      console.info(
        `  - semaine ${week.number} (bloc ${week.blockNumber}) : ${week.title} · ${week.exercises.length} exercice(s), ${week.resources.length} ressource(s), ${week.quiz?.questions.length ?? 0} question(s) de quiz`,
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
