# Plateforme Master IA

Plateforme d'apprentissage en ligne dédiée au « Parcours Master IA en autodidacte » : 50 semaines en 7 blocs, avec leçons, quiz, examens de bilan et projets de fin de bloc.

- **Interface** : React + Vite + TypeScript (`apps/web`)
- **API** : Node.js + Express + TypeScript (`apps/api`), organisée en couches selon les principes SOLID
- **Base de données** : PostgreSQL, accès avec Drizzle ORM et migrations SQL versionnées
- **Code partagé** : schémas de validation Zod et types communs (`packages/shared`)

Les documents de référence sont le cahier des charges et le dossier de conception technique.

## Prérequis

- Node.js 22 ou plus récent
- pnpm 10 (`corepack enable` l'installe automatiquement)
- Docker, pour PostgreSQL (ou un PostgreSQL 16 installé localement)

## Lancer le projet en développement

```bash
corepack enable
pnpm install

# 1. Base de données (crée aussi la base de test « mia_test »)
docker compose up -d db

# 2. Configuration de l'API
cp apps/api/.env.example apps/api/.env

# 3. Tables et données initiales (formation, 7 blocs, premier administrateur)
pnpm --filter @mia/api db:migrate
pnpm --filter @mia/api db:seed

# 4. Interface (http://localhost:5173) et API (http://localhost:3000/api/v1)
pnpm dev
```

En développement, les e-mails (confirmation d'adresse, mot de passe oublié) ne sont pas envoyés : **le lien s'affiche dans la console de l'API**.

## Lancer l'application complète avec Docker

```bash
docker compose up --build
```

L'application est alors disponible sur http://localhost:8080. Les migrations sont appliquées au démarrage de l'API. Pour créer l'administrateur :

```bash
docker compose exec -e ADMIN_EMAIL=vous@exemple.com -e ADMIN_PASSWORD=motdepasse123 api node dist/infrastructure/database/seed.js
```

## Commandes utiles

| Commande                             | Rôle                                                      |
| ------------------------------------ | --------------------------------------------------------- |
| `pnpm dev`                           | Interface et API en mode développement                    |
| `pnpm test`                          | Tous les tests (nécessite `TEST_DATABASE_URL` pour l'API) |
| `pnpm lint` / `pnpm format`          | Vérification du code / mise en forme automatique          |
| `pnpm typecheck`                     | Vérification des types TypeScript                         |
| `pnpm build`                         | Construction de production                                |
| `pnpm --filter @mia/api db:generate` | Crée une migration après une modification du schéma       |
| `pnpm --filter @mia/api db:migrate`  | Applique les migrations en attente                        |
| `pnpm --filter @mia/api db:seed`     | Données initiales (sans effet si elles existent déjà)     |

Les tests d'intégration de l'API utilisent une vraie base PostgreSQL, **vidée à chaque test** : `TEST_DATABASE_URL` doit pointer vers une base dédiée (par défaut `mia_test`, créée par `docker compose`).

```bash
TEST_DATABASE_URL=postgresql://mia:mia@localhost:5432/mia_test pnpm test
```

## Ajouter ou corriger du contenu

Le contenu pédagogique est versionné dans `content/`, une semaine par dossier :

```text
content/bloc-0/semaine-01/
  semaine.json   { bloc, numero, titre, objectif, heures, ressources: [{ titre, url, type, langue }] }
  lecon.md       la leçon (Markdown ; formules entre $…$ ou $$…$$)
  tp.md          le TP guidé
  exercices.md   « ## Exercice … », puis « ### Correction »
  quiz.md        le quiz de la semaine (format ci-dessous)
content/bloc-0/diagnostic.md   le test de diagnostic (le thème de chaque question est son domaine)
content/bloc-<n>/examen.md     l'examen de bilan du bloc : réglages, répartition et banque de questions
```

### Format de `quiz.md`

Un « Seuil : 70 » facultatif avant la première question fixe le seuil de réussite (70 % par défaut). Chaque question commence par « ## », suivie de lignes d'en-tête, de l'énoncé, puis de l'explication :

```markdown
## Question 1

Type : choix unique (choix unique | choix multiples | vrai ou faux | numérique)
Thème : Dérivées
Difficulté : moyen (facile | moyen | difficile ; moyen par défaut)

Quelle est la dérivée de $x^2 \sin x$ ?

- [x] $2x \sin x + x^2 \cos x$
- [ ] $2x \cos x$

### Explication

Règle du produit : …
```

- **Choix** : une ligne par choix ; `- [x]` marque une bonne réponse (exactement une pour « choix unique »).
- **Vrai ou faux** : ajoutez `Réponse : vrai` ou `Réponse : faux` dans l'en-tête.
- **Numérique** : `Réponse : 2,5` et, si besoin, `Tolérance : 0,01`.
- Les questions et les choix sont **mélangés** à chaque tentative : une explication ne doit jamais dire « la première proposition » ou « la question précédente ».

### Test de diagnostic et examens de bilan

`diagnostic.md` et `examen.md` suivent le même format de questions. Dans `diagnostic.md`, le **thème** est le domaine (Analyse, Algèbre linéaire…) : le profil de l'apprenant est établi par domaine. Un `examen.md` commence par ses réglages, puis la banque de questions :

```markdown
Seuil : 86 (70 par défaut ; 86 pour le bloc 1)
Durée : 60 (minutes)
Délai : 48 (heures avant de retenter après un échec)
Tirage : Algèbre linéaire = 6
Tirage : Analyse = 4 (une ligne par thème : nombre de questions tirées)

## Question 1

Type : choix unique
Thème : Algèbre linéaire
Semaine : 5 (facultatif : sert au rapport « semaines à revoir »)
…
```

La banque doit contenir assez de questions de chaque thème pour le tirage (vérifié par `pnpm content:bundle`), et une question ne peut citer qu'une semaine de son bloc. Un diagnostic ou un examen importé pour la première fois arrive **en brouillon** : relisez-le, puis publiez-le depuis **Administration › Diagnostic** ou **Administration › Contenu › Gérer l'examen**. Le diagnostic ne se passe qu'une fois : ne le publiez que complet.

À l'import, une question modifiée passe à la version suivante (les tentatives déjà corrigées gardent leur score) ; une question retirée du fichier est désactivée, pas supprimée. Un fichier absent (`quiz.md`, `diagnostic.md`, `examen.md`) laisse intacte l’évaluation existante.

1. Regroupez le contenu en un fichier d'import : `pnpm content:bundle` (crée `content/dist/contenu.json` et signale toute erreur de format).
2. Dans la plateforme, **Administration › Import** : choisissez le fichier, lancez la simulation, puis importez.
3. Les nouvelles semaines arrivent en **brouillon** : relisez-les (bouton « Aperçu de la page apprenant »), puis publiez-les depuis **Administration › Contenu**. Une semaine déjà publiée garde son statut ; toute modification de son contenu crée une nouvelle version.

Le quiz se modifie aussi directement dans **Administration › Contenu › (semaine) › Quiz de la semaine** ; le diagnostic et les examens, dans leurs pages d'administration. **Administration › Apprenants** montre les blocs ouverts de chacun et permet d'ouvrir un bloc à la main (action inscrite au journal).

Un administrateur voit le parcours **comme un apprenant** (avec les blocs verrouillés), sauf dans l'administration et en aperçu, où brouillons et blocs fermés sont visibles.

## Organisation du code

```text
apps/
  api/
    drizzle/                 migrations SQL versionnées
    src/
      config/                variables d'environnement validées au démarrage
      shared/                erreurs métier, interfaces (ports), middlewares HTTP
      infrastructure/        implémentations : base de données, hachage, e-mails, horloge
      modules/<module>/      routes → contrôleur → service → dépôts
      composition-root.ts    assemblage des dépendances (seul endroit qui choisit les implémentations)
    test/                    doublures de test et tests d'intégration
  web/
    src/
      app/                   routeur
      pages/                 une page par écran
      features/              logique par domaine (hooks)
      components/            composants d'interface
      services/              appels à l'API
packages/
  shared/                    schémas Zod et types partagés
```

**Principes appliqués** : chaque couche a une seule responsabilité ; les services ne dépendent que d'interfaces (dépôts, horloge, envoi d'e-mails…), injectées par la racine de composition. On peut ainsi tester chaque service avec des doublures en mémoire, et remplacer une implémentation (par exemple le service d'e-mails) sans toucher aux règles métier.

## Conventions

- Branche `main` protégée ; une branche par fonctionnalité (`feat/...`, `fix/...`).
- Messages de commit conventionnels : `feat:`, `fix:`, `test:`, `docs:`, `refactor:`.
- Chaque demande de fusion cite les exigences couvertes (par exemple `AUTH-01`, `RG-03`).
- L'intégration continue (GitHub Actions) vérifie le style, le lint, le typage, les migrations, les tests et la construction.
- Erreurs de l'API : format unique `{ "error": { "code", "message", "details" } }`.
