/**
 * Regroupe le dossier `content/` en un fichier d'import validé (ADM-05).
 *
 * Structure attendue, une semaine par dossier :
 *   content/bloc-<n>/semaine-<nn>/
 *     semaine.json   { bloc, numero, titre, objectif, heures?, ressources?: [{ titre, url, type, langue }] }
 *     lecon.md       la leçon complète (Markdown, formules entre $…$ ou $$…$$)
 *     tp.md          l'énoncé du TP guidé (facultatif)
 *     exercices.md   « ## Exercice … » puis « ### Correction » (facultatif)
 *     quiz.md        les questions du quiz hebdomadaire (facultatif, format décrit dans parseQuiz)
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
const HEADER = /^(Type|Thème|Difficulté|Réponse|Tolérance|Seuil)\s*:\s*(.+)$/;
const CHOICE = /^- \[([ xX])\] (.+)$/;

function parseNumber(raw: string, where: string): number {
  const value = Number(raw.trim().replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(value)) throw new Error(`${where} : « ${raw} » n'est pas un nombre.`);
  return value;
}

/**
 * Lit quiz.md. Un éventuel « Seuil : 70 » avant la première question fixe le seuil de réussite.
 * Chaque question :
 *
 *   ## Question …
 *   Type : choix unique | choix multiples | vrai ou faux | numérique
 *   Thème : Dérivées
 *   Difficulté : facile | moyen | difficile        (facultatif, moyen par défaut)
 *   Réponse : vrai | faux | 2,5                     (vrai ou faux, numérique)
 *   Tolérance : 0,01                                (numérique, facultatif)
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
type QuizInput = ContentBundleInput['weeks'][number]['quiz'];

export function parseQuiz(markdown: string, source: string): QuizInput {
  if (!markdown.trim()) return undefined;
  const [preamble = '', ...sections] = markdown.split(/^## .*$/m);
  const threshold = preamble.match(/^Seuil\s*:\s*(.+)$/m)?.[1];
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
  return {
    ...(threshold ? { passThreshold: parseNumber(threshold, source) } : {}),
    questions,
  } as QuizInput; // validé ensuite par contentBundleSchema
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

  // Même validation que l'API : un fichier qui passe ici sera accepté à l'import.
  return contentBundleSchema.parse({ weeks });
}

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
