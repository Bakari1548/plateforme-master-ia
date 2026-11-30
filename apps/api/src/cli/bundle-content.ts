/**
 * Regroupe le dossier `content/` en un fichier d'import validé (ADM-05).
 *
 * Structure attendue, une semaine par dossier :
 *   content/bloc-<n>/semaine-<nn>/
 *     semaine.json   { bloc, numero, titre, objectif, heures?, ressources?: [{ titre, url, type, langue }] }
 *     lecon.md       la leçon complète (Markdown, formules entre $…$ ou $$…$$)
 *     tp.md          l'énoncé du TP guidé (facultatif)
 *     exercices.md   « ## Exercice … » puis « ### Correction » (facultatif)
 *
 * Usage : pnpm content:bundle [dossier-source] [fichier-de-sortie]
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RESOURCE_TYPES,
  contentBundleSchema,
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
        `  - semaine ${week.number} (bloc ${week.blockNumber}) : ${week.title} · ${week.exercises.length} exercice(s), ${week.resources.length} ressource(s)`,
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
