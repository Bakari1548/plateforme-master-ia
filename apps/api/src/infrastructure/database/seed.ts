import { fileURLToPath } from 'node:url';
import { eq } from 'drizzle-orm';
import { DEFAULT_COURSE_SLUG as COURSE_SLUG, FIRST_BLOCK_NUMBER } from '../../config/constants.js';
import { DrizzleEnrollmentRepository } from '../../modules/curriculum/drizzle-curriculum.repositories.js';
import { Argon2PasswordHasher } from '../argon2-password-hasher.js';
import { connectDatabase, type Database } from './client.js';
import { blocks, courses, userRoles, users } from './schema.js';

/** Les 7 blocs du parcours (document « Parcours Master IA en autodidacte »). */
export const PARCOURS_BLOCKS = [
  {
    number: 0,
    title: 'Diagnostic et Python scientifique',
    hasProject: false,
    objective:
      'Savoir où vous en êtes en maths et être opérationnel avec les outils Python de l’IA.',
  },
  {
    number: 1,
    title: 'Mathématiques pour l’IA',
    hasProject: false,
    objective: 'Maîtriser algèbre linéaire, analyse, probabilités et statistiques, optimisation.',
  },
  {
    number: 2,
    title: 'Apprentissage automatique',
    hasProject: true,
    objective: 'Comprendre, coder et utiliser correctement les algorithmes classiques.',
  },
  {
    number: 3,
    title: 'Deep learning',
    hasProject: true,
    objective:
      'Comprendre les réseaux de neurones jusqu’aux Transformers et les entraîner avec PyTorch.',
  },
  {
    number: 4,
    title: 'Raisonnement et modèles probabilistes',
    hasProject: false,
    objective:
      'Résoudre des problèmes par la recherche et la logique, puis raisonner sous incertitude avec les modèles probabilistes.',
  },
  {
    number: 5,
    title: 'Modules avancés',
    hasProject: false,
    objective:
      'Découvrir NLP et LLM, vision, graphes, apprentissage par renforcement et modèles génératifs.',
  },
  {
    number: 6,
    title: 'MLOps, éthique et projet final',
    hasProject: true,
    objective:
      'Mettre un modèle en production de façon responsable et réaliser un projet de type mémoire.',
  },
] as const;

/** Crée la formation et ses blocs ; sans effet s'ils existent déjà. */
export async function seedCurriculum(db: Database): Promise<string> {
  await db
    .insert(courses)
    .values({
      slug: COURSE_SLUG,
      title: 'Parcours Master IA en autodidacte',
      description:
        '50 semaines, environ 500 heures, pour acquérir le socle d’un M1 en IA, avec des ouvertures vers le M2.',
      status: 'PUBLISHED',
    })
    .onConflictDoNothing({ target: courses.slug });
  const course = await db.query.courses.findFirst({ where: eq(courses.slug, COURSE_SLUG) });
  if (!course) throw new Error('Formation introuvable après insertion.');

  await db
    .insert(blocks)
    .values(
      PARCOURS_BLOCKS.map((b) => ({ ...b, courseId: course.id, status: 'PUBLISHED' as const })),
    )
    .onConflictDoNothing();
  return course.id;
}

/** Crée le premier administrateur (aussi apprenant) à partir des variables ADMIN_*, s'il n'existe pas. */
export async function seedAdmin(db: Database, env: NodeJS.ProcessEnv): Promise<void> {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.info('[seed] ADMIN_EMAIL ou ADMIN_PASSWORD absent : aucun administrateur créé.');
    return;
  }
  const email = ADMIN_EMAIL.trim().toLowerCase();
  if (await db.query.users.findFirst({ where: eq(users.email, email) })) {
    console.info(`[seed] L’administrateur ${email} existe déjà.`);
    return;
  }
  const passwordHash = await new Argon2PasswordHasher().hash(ADMIN_PASSWORD);
  await db.transaction(async (tx) => {
    const [admin] = await tx
      .insert(users)
      .values({
        name: ADMIN_NAME ?? 'Administrateur',
        email,
        passwordHash,
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
      })
      .returning({ id: users.id });
    if (!admin) throw new Error('Création de l’administrateur impossible.');
    await tx.insert(userRoles).values([
      { userId: admin.id, role: 'LEARNER' },
      { userId: admin.id, role: 'ADMIN' },
    ]);
  });
  const admin = await db.query.users.findFirst({ where: eq(users.email, email) });
  await new DrizzleEnrollmentRepository(db).enroll(admin!.id, COURSE_SLUG, FIRST_BLOCK_NUMBER);
  console.info(`[seed] Administrateur ${email} créé et inscrit à la formation.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('DATABASE_URL est obligatoire.');
    process.exit(1);
  }
  const connection = connectDatabase(url);
  seedCurriculum(connection.db)
    .then(() => seedAdmin(connection.db, process.env))
    .then(() => console.info('[seed] Données initiales en place.'))
    .catch((error: unknown) => {
      console.error('[seed] Échec :', error);
      process.exitCode = 1;
    })
    .finally(() => connection.close());
}
