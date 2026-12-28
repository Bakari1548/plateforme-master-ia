import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROGRAMME } from '@mia/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  audioResolver,
  videoResolver,
  bundleContent,
  inlineImages,
  parseExam,
  parseExercises,
  parseLessons,
  parseQuiz,
} from './bundle-content.js';

describe('parseExercises', () => {
  it('sépare les exercices et leurs corrections', () => {
    const md =
      '## Exercice 1\nÉnoncé A\n### Correction\nCorrection A\n\n## Exercice 2\nÉnoncé B\n### Correction\nCorrection B';
    expect(parseExercises(md, 'test')).toEqual([
      { statementMarkdown: 'Énoncé A', solutionMarkdown: 'Correction A' },
      { statementMarkdown: 'Énoncé B', solutionMarkdown: 'Correction B' },
    ]);
  });

  it('refuse un exercice sans correction', () => {
    expect(() => parseExercises('## Exercice 1\nÉnoncé seul', 'exercices.md')).toThrow(
      /Correction/,
    );
  });

  it('accepte un fichier vide', () => {
    expect(parseExercises('', 'test')).toEqual([]);
  });
});

describe('parseQuiz', () => {
  const md = [
    'Seuil : 80',
    '## Question 1',
    'Type : choix unique',
    'Thème : Dérivées',
    'Difficulté : facile',
    '',
    'Dérivée de $x^2$ ?',
    '- [ ] $x$',
    '- [x] $2x$',
    '### Explication',
    'Règle de la puissance.',
    '## Question 2',
    'Type : numérique',
    'Thème : Calcul',
    'Réponse : 2,5',
    'Tolérance : 0,01',
    'Combien vaut 5/2 ?',
    '### Explication',
    'Division.',
    '## Question 3',
    'Type : vrai ou faux',
    'Thème : Matrices',
    'Réponse : faux',
    'Le produit matriciel est commutatif.',
    '### Explication',
    'Contre-exemple dans la leçon.',
  ].join('\n');

  it('lit le seuil, les choix, la réponse et la tolérance', () => {
    const quiz = parseQuiz(md, 'quiz.md')!;
    expect(quiz.passThreshold).toBe(80);
    expect(quiz.questions).toEqual([
      {
        type: 'SINGLE_CHOICE',
        theme: 'Dérivées',
        difficulty: 'EASY',
        prompt: 'Dérivée de $x^2$ ?',
        explanation: 'Règle de la puissance.',
        choices: [
          { id: 'a', text: '$x$' },
          { id: 'b', text: '$2x$' },
        ],
        correctAnswer: 'b',
      },
      {
        type: 'NUMERIC',
        theme: 'Calcul',
        difficulty: 'MEDIUM',
        prompt: 'Combien vaut 5/2 ?',
        explanation: 'Division.',
        correctAnswer: 2.5,
        tolerance: 0.01,
      },
      {
        type: 'TRUE_FALSE',
        theme: 'Matrices',
        difficulty: 'MEDIUM',
        prompt: 'Le produit matriciel est commutatif.',
        explanation: 'Contre-exemple dans la leçon.',
        correctAnswer: false,
      },
    ]);
  });

  it('signale une question mal formée avec sa position', () => {
    expect(() =>
      parseQuiz(
        '## Q\nType : choix unique\nThème : X\nÉnoncé\n- [ ] a\n- [ ] b\n### Explication\nE',
        'quiz.md',
      ),
    ).toThrow(/question 1 : cochez exactement un choix/);
    expect(() =>
      parseQuiz('## Q\nType : dissertation\nÉnoncé\n### Explication\nE', 'quiz.md'),
    ).toThrow(/Type/);
    expect(() => parseQuiz('## Q\nType : vrai ou faux\nÉnoncé', 'quiz.md')).toThrow(/Explication/);
  });

  it('renvoie undefined sans fichier', () => {
    expect(parseQuiz('', 'quiz.md')).toBeUndefined();
  });
});

describe('parseExam', () => {
  it('lit les réglages, la répartition et la semaine de chaque question', () => {
    const md = [
      'Seuil : 86',
      'Durée : 45',
      'Délai : 48',
      'Tirage : Vecteurs = 2',
      'Tirage : Matrices = 1',
      '## Question 1',
      'Type : vrai ou faux',
      'Thème : Vecteurs',
      'Semaine : 3',
      'Réponse : vrai',
      'Énoncé.',
      '### Explication',
      'Parce que.',
    ].join('\n');
    expect(parseExam(md, 1, 'examen.md')).toEqual({
      blockNumber: 1,
      passThreshold: 86,
      durationMinutes: 45,
      retryDelayHours: 48,
      drawRules: [
        { theme: 'Vecteurs', count: 2 },
        { theme: 'Matrices', count: 1 },
      ],
      questions: [
        {
          type: 'TRUE_FALSE',
          theme: 'Vecteurs',
          difficulty: 'MEDIUM',
          prompt: 'Énoncé.',
          explanation: 'Parce que.',
          weekNumber: 3,
          correctAnswer: true,
        },
      ],
    });
  });

  it('signale une répartition mal écrite', () => {
    expect(() => parseExam('Tirage : Vecteurs deux\n', 1, 'examen.md')).toThrow(/Thème = 3/);
  });
});

describe('parseLessons', () => {
  let dir = '';
  const write = (files: Record<string, string>) => {
    dir = mkdtempSync(join(tmpdir(), 'cours-'));
    for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  };
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  it('lit les cours dans l’ordre des fichiers, avec leur durée et leurs exercices', () => {
    write({
      '02-integrales.md': '# Intégrales\n\nContenu B',
      '01-derivees.md': '# Dérivées\nDurée : 45 min\n\nContenu A',
      '01-derivees.exercices.md': '## Exercice 1\nÉnoncé\n### Correction\nSolution',
    });
    expect(parseLessons(dir, 'cours')).toEqual([
      {
        title: 'Dérivées',
        estimatedMinutes: 45,
        contentMarkdown: 'Contenu A',
        exercises: [{ statementMarkdown: 'Énoncé', solutionMarkdown: 'Solution' }],
        audio: null,
        video: null,
      },
      {
        title: 'Intégrales',
        estimatedMinutes: null,
        contentMarkdown: 'Contenu B',
        exercises: [],
        audio: null,
        video: null,
      },
    ]);
  });

  it('refuse un cours sans titre, un cours vide et des exercices orphelins', () => {
    write({ '01-a.md': 'Pas de titre' });
    expect(() => parseLessons(dir, 'cours')).toThrow(/# Titre du cours/);
    rmSync(dir, { recursive: true });
    write({ '01-a.md': '# Titre\nDurée : 30 min\n' });
    expect(() => parseLessons(dir, 'cours')).toThrow(/vide/);
    rmSync(dir, { recursive: true });
    write({
      '01-a.md': '# Titre\n\nContenu',
      '01-b.exercices.md': '## Exercice 1\nÉ\n### Correction\nC',
    });
    expect(() => parseLessons(dir, 'cours')).toThrow(/aucun cours ne porte ce nom/);
  });
});

describe('videoResolver', () => {
  let root = '';
  const sources = { style: 'COULEUR = 1\n', voix: 'VOIX = 1\n', scene: 'class Video: ...\n' };
  const empreinte = (image?: Buffer) => {
    const h = createHash('sha256');
    for (const [nom, contenu] of [
      ['style.py', sources.style],
      ['voix.py', sources.voix],
      ['01-a.video.py', sources.scene],
      ...(image ? [['photo.jpg', image] as const] : []),
    ] as const) {
      h.update(nom);
      h.update(contenu);
    }
    return h.digest('hex');
  };
  const setup = (sha256: string, image?: Buffer) => {
    root = mkdtempSync(join(tmpdir(), 'video-'));
    const cours = join(root, 'bloc-1', 'semaine-04', 'cours');
    mkdirSync(join(cours, 'medias', '01-a'), { recursive: true });
    mkdirSync(join(root, 'video', 'sous-titres'), { recursive: true });
    writeFileSync(join(root, 'video', 'style.py'), sources.style);
    writeFileSync(join(root, 'video', 'voix.py'), sources.voix);
    writeFileSync(join(cours, '01-a.video.py'), sources.scene);
    if (image) writeFileSync(join(cours, 'medias', '01-a', 'photo.jpg'), image);
    writeFileSync(
      join(root, 'video', 'sous-titres', 'a.vtt'),
      'WEBVTT\n\n1\n00:00:00.000 --> 00:00:01.000\nBonjour\n',
    );
    writeFileSync(
      join(root, 'video', 'manifeste.json'),
      JSON.stringify({
        baseUrl: 'https://pub-x.r2.dev',
        items: {
          'bloc-1/semaine-04/01-a': {
            cle: 'video/a-1234.mp4',
            sha256,
            duree: 126.7,
            taille: 3_400_000,
            sousTitres: 'sous-titres/a.vtt',
          },
        },
      }),
    );
    return videoResolver(root)(cours);
  };
  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
  });

  it('relie la vidéo rendue au cours, avec sa taille et ses sous-titres', () => {
    const videoFor = setup(empreinte());
    expect(videoFor('01-a.md')).toEqual({
      url: 'https://pub-x.r2.dev/video/a-1234.mp4',
      durationSeconds: 126.7,
      sizeBytes: 3_400_000,
      subtitlesVtt: 'WEBVTT\n\n1\n00:00:00.000 --> 00:00:01.000\nBonjour',
    });
    expect(videoFor('02-sans-video.md')).toBeNull();
  });

  it('compte les images de la vidéo dans son empreinte', () => {
    const image = Buffer.from([1, 2, 3]);
    expect(setup(empreinte(image), image)('01-a.md')).not.toBeNull();
  });

  it('ignore une vidéo dont la scène ou une image a changé depuis le rendu', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(setup(empreinte(), Buffer.from([9]))('01-a.md')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('vidéo à générer'));
    warn.mockRestore();
  });
});

describe('audioResolver', () => {
  const texte = 'Premier paragraphe.\n\nSecond paragraphe.';
  const empreinte = (t: string) => createHash('sha256').update(`ff_siwis|1.0|${t}`).digest('hex');
  let root = '';
  const setup = (sha256: string) => {
    root = mkdtempSync(join(tmpdir(), 'audio-'));
    const cours = join(root, 'bloc-1', 'semaine-04', 'cours');
    mkdirSync(cours, { recursive: true });
    mkdirSync(join(root, 'audio'));
    writeFileSync(join(cours, '01-a.audio.txt'), `${texte}\n`);
    writeFileSync(
      join(root, 'audio', 'manifeste.json'),
      JSON.stringify({
        baseUrl: 'https://pub-x.r2.dev',
        voix: 'ff_siwis',
        vitesse: '1.0',
        items: { 'bloc-1/semaine-04/01-a': { cle: 'audio/a-1234.mp3', sha256, duree: 112.9 } },
      }),
    );
    return audioResolver(root)(cours);
  };
  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
  });

  it('associe le MP3 généré au cours, avec sa durée et sa transcription', () => {
    const audioFor = setup(empreinte(texte));
    expect(audioFor('01-a.md')).toEqual({
      url: 'https://pub-x.r2.dev/audio/a-1234.mp3',
      durationSeconds: 112.9,
      transcript: texte,
    });
    expect(audioFor('02-sans-audio.md')).toBeNull();
  });

  it('ignore un audio dont le texte a changé depuis la génération', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(setup(empreinte('ancien texte'))('01-a.md')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('bloc-1/semaine-04/01-a'));
    warn.mockRestore();
  });
});

describe('inlineImages', () => {
  it('intègre une image locale avec sa légende et laisse les adresses web', () => {
    const dir = mkdtempSync(join(tmpdir(), 'img-'));
    writeFileSync(join(dir, 'a.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
    const out = inlineImages(
      'Voir ![Une pente](a.svg "La tangente") et ![Logo](https://exemple.sn/l.png).',
      dir,
      'cours',
    );
    expect(out).toContain('![Une pente](data:image/svg+xml;base64,');
    expect(out).toContain(' "La tangente")');
    expect(out).toContain('![Logo](https://exemple.sn/l.png)');
    expect(() => inlineImages('![](a.svg)', dir, 'cours')).toThrow(/texte alternatif/);
    expect(() => inlineImages('![x](b.svg)', dir, 'cours')).toThrow(/introuvable/);
    expect(() => inlineImages('![A = [[1, 2]]](a.svg)', dir, 'cours')).toThrow(/crochets/);
    // Prettier réécrit les légendes entre apostrophes : elles doivent aussi être reconnues.
    expect(inlineImages("![Une pente](a.svg 'La tangente')", dir, 'cours')).toMatch(
      /^!\[Une pente\]\(data:image\/svg\+xml;base64,[^ ]+ 'La tangente'\)$/,
    );
    rmSync(dir, { recursive: true, force: true });
  });
});

describe('bundleContent', () => {
  it('regroupe le contenu du dépôt en un fichier valide', () => {
    const contentDir = fileURLToPath(new URL('../../../../content', import.meta.url));
    const bundle = bundleContent(contentDir);
    for (const number of [1, 2]) {
      const week = bundle.weeks.find((w) => w.number === number)!;
      expect(week.lessons.length).toBeGreaterThanOrEqual(3);
      expect(week.exercises).toHaveLength(0);
      for (const lesson of week.lessons) {
        expect(lesson.estimatedMinutes).not.toBeNull();
        expect(lesson.contentMarkdown).toContain('## Objectifs du cours');
        expect(lesson.contentMarkdown).toContain('## À retenir');
      }
    }
    const week1 = bundle.weeks.find((w) => w.number === 1)!;
    expect(week1).toMatchObject({ blockNumber: 0, estimatedHours: 10 });
    expect(week1.lessons[0]!.title).toBe('Le parcours et vos outils');
    expect(week1.lessons.flatMap((l) => l.exercises).length).toBeGreaterThanOrEqual(3);
    expect(week1.quiz?.questions).toHaveLength(13);
    expect(week1.quiz?.passThreshold).toBe(70);
    expect(bundle.diagnostic?.questions.length).toBeGreaterThanOrEqual(20);
  });
});

describe('contenu et plan de référence', () => {
  // Apostrophes droites ou typographiques : même titre.
  const normalize = (text: string) => text.replace(/’/g, "'");

  it('chaque semaine rédigée suit le titre, le bloc et les cours du plan', () => {
    const contentDir = fileURLToPath(new URL('../../../../content', import.meta.url));
    const plan = new Map(
      PROGRAMME.flatMap((block) => block.weeks.map((week) => [week.number, { block, week }])),
    );
    for (const week of bundleContent(contentDir).weeks) {
      const planned = plan.get(week.number);
      expect(planned, `semaine ${week.number} absente du plan`).toBeDefined();
      expect(week.blockNumber).toBe(planned!.block.number);
      expect(normalize(week.title)).toBe(normalize(planned!.week.title));
      expect(week.lessons.map((l) => normalize(l.title))).toEqual(
        planned!.week.lessons.map(normalize),
      );
    }
  });
});
