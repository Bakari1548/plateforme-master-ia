# Plateforme Master IA

Plateforme d'apprentissage en ligne dédiée au « Parcours Master IA en autodidacte » : 50 semaines en 7 blocs, avec cours, exercices corrigés, TP, quiz, examens de bilan et projets de fin de bloc.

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
  cours/
    01-parcours-et-outils.md             un cours (Markdown ; formules entre $…$ ou $$…$$)
    03-deriver-une-fonction.md
    03-deriver-une-fonction.exercices.md les exercices affichés à la fin de ce cours
    …
  tp.md          le TP guidé
  quiz.md        le quiz de la semaine (format ci-dessous)
content/bloc-0/diagnostic.md   le test de diagnostic (le thème de chaque question est son domaine)
content/bloc-<n>/examen.md     l'examen de bilan du bloc : réglages, répartition et banque de questions
```

### Les cours d'une semaine

Le plan de référence (titres des semaines et des cours) est dans `packages/shared/src/programme.ts` ; les règles de rédaction et la génération des illustrations sont décrites dans [`content/PLAN.md`](content/PLAN.md).

Une semaine se découpe en **cours** (3 à 6 en général), chacun centré sur une notion. L'ordre des fichiers donne l'ordre conseillé : préfixez-les par `01-`, `02-`… Chaque cours commence par son titre et, en option, sa durée :

```markdown
# Rappel : dériver une fonction

Durée : 60 min

## Objectifs du cours

…

## À retenir

…
```

Les exercices d'un cours vont dans le fichier du même nom suivi de `.exercices.md` : « ## Exercice N — Titre », l'énoncé, puis « ### Correction ». Un fichier d'exercices sans cours du même nom est refusé. L'ancien format (un seul `lecon.md` et un `exercices.md`) est encore accepté : il devient un cours unique.

Côté apprenant, tous les cours d'une semaine ouverte sont accessibles, dans l'ordre qu'il veut ; il marque chacun comme terminé. **Une semaine est terminée** quand tous ses cours sont marqués, que le TP est fait et que le quiz est réussi. À la réimportation, un cours garde son identifiant (et donc la progression des apprenants) tant qu'il garde sa position . Ajouter un cours à une semaine qu'un apprenant a déjà terminée ne la lui retire pas tout de suite : le nouveau cours apparaît à faire, et la semaine est réévaluée à sa prochaine action sur celle-ci.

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

### Projets de fin de bloc

Les blocs 2, 3 et 6 se terminent par un projet. Il se rédige dans **Administration › Contenu › (bloc) › Projet de fin de bloc** : énoncé, livrables, seuil de validation (60 / 100 par défaut) et grille d'évaluation. Un projet ne se publie qu'avec au moins un critère. Une fois qu'un critère a servi à une correction, il ne peut plus être supprimé ni changer de barème.

L'apprenant dépose le lien de son dépôt GitHub (et une démo s'il en a une), son rapport en PDF (5 Mo au plus) et son auto-évaluation avec la grille, puis envoie sa version. Une version est validée si sa note atteint le seuil et qu'aucun critère obligatoire n'est à zéro ; sinon, il prépare une nouvelle version. Le bloc suivant s'ouvre quand l'examen est réussi **et** le projet validé.

**Administration › Paramètres** choisit le mode de correction :

- **mode solo** (par défaut) : à l'envoi, l'auto-évaluation décide. C'est le mode pour suivre le parcours seul ;
- **correcteur obligatoire** : la version attend la notation d'un correcteur (rôle `REVIEWER` ou administrateur), dans le menu **Correction**. Un correcteur ne corrige pas ses propres dépôts, et un commentaire est obligatoire.

Les rapports PDF sont gardés dans la base (le disque des services gratuits Render est effacé à chaque déploiement) : ils font donc partie de la sauvegarde quotidienne.

### Fiches de révision et signalements

Chaque semaine a un onglet **Ma fiche** : l'apprenant y écrit sa fiche de révision en Markdown (formules entre `$…$`), enregistrée toute seule. **Parcours › Mes fiches de révision** rassemble les fiches d'un bloc ; le bouton « Imprimer ou enregistrer en PDF » passe par la fenêtre d'impression du navigateur.

Sous chaque cours, chaque exercice et chaque question corrigée, un lien **Signaler une erreur** envoie un signalement. Les administrateurs le reçoivent par e-mail et le traitent dans **Administration › Signalements** (corrigé ou rejeté, avec une note facultative). Un apprenant peut avoir au plus 20 signalements en attente.

### Comptes et vue d'ensemble

**Mon compte** (en haut à droite) permet de modifier son nom, son niveau d'études et son objectif, et de changer son mot de passe (les autres appareils sont alors déconnectés). On peut aussi y télécharger toutes ses données en JSON, ou supprimer son compte en recopiant « SUPPRIMER » : tout ce qui lui appartient est effacé, rapports de projet compris. Les corrections et les actions d'administration faites par ce compte restent, sans auteur. Le seul administrateur actif ne peut pas supprimer son compte.

**Administration › Utilisateurs** attribue les rôles de correcteur et d'administrateur, désactive ou réactive un compte (un compte désactivé est déconnecté tout de suite) et ouvre un bloc à la main. Un administrateur ne peut ni se retirer son rôle ni se désactiver lui-même. **Administration › Vue d'ensemble** résume le travail en attente, l'activité des apprenants, les résultats des 30 derniers jours et la progression par bloc.

Un administrateur voit le parcours **comme un apprenant** (avec les blocs verrouillés), sauf dans l'administration et en aperçu, où brouillons et blocs fermés sont visibles.

## Déploiement sur Render

La plateforme tourne sur Render en formule gratuite, région Francfort :

- **un service web** (Docker, `Dockerfile` à la racine) : l'API sert aussi l'interface construite, sous une seule adresse. Au démarrage, il applique les migrations, met en place les données initiales (formation, blocs, administrateur `ADMIN_*` s'il n'existe pas), puis démarre. Le service gratuit se met en veille après 15 min sans visite ; la première page suivante met environ une minute à s'afficher ;
- **une base PostgreSQL 17** gratuite. ⚠️ Elle **expire 30 jours après sa création**, et ses données sont supprimées 14 jours plus tard. D'où la sauvegarde quotidienne ci-dessous.

Variables du service web : `DATABASE_URL` (adresse interne de la base), `WEB_URL` (adresse publique du service), `ADMIN_EMAIL`, `ADMIN_NAME` et `ADMIN_PASSWORD`. Ce dernier se saisit uniquement dans le tableau de bord Render, jamais dans le dépôt. `NODE_ENV=production` et `WEB_DIST_DIR` sont fixés par l'image. `MEDIA_ORIGINS` (facultatif) liste, séparées par des virgules, les origines autorisées à servir les audios des cours ; par défaut `https://*.r2.dev`, l'adresse publique de Cloudflare R2.

### Audios des cours (Cloudflare R2)

Les résumés audio sont générés par une action GitHub (voir [`content/PLAN.md`](content/PLAN.md#résumé-audio)) et stockés sur Cloudflare R2 (10 Go et sorties gratuits). Secrets du dépôt, saisis dans **Settings › Secrets and variables › Actions** : `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` et `R2_PUBLIC_URL` (l'adresse publique `https://pub-….r2.dev` du compartiment). Les clés ne doivent jamais apparaître dans le dépôt.

### E-mails avec Brevo

Render bloque l'envoi SMTP depuis les services gratuits : les e-mails partent donc par l'API HTTP de **Brevo** (gratuit jusqu'à 300 e-mails par jour). Ils servent à vérifier l'adresse, à réinitialiser le mot de passe, à prévenir les correcteurs d'un nouveau dépôt et l'apprenant d'une correction.

1. Créez un compte sur [brevo.com](https://www.brevo.com), puis, dans **Senders, Domains & Dedicated IPs › Senders**, ajoutez et vérifiez l'adresse d'expédition (un lien de confirmation vous est envoyé).
2. Dans **SMTP & API › API Keys**, créez une clé API (elle commence par `xkeysib-`).
3. Sur Render, ajoutez au service web : `BREVO_API_KEY` (la clé), `MAIL_FROM_EMAIL` (l'adresse vérifiée) et, si vous le souhaitez, `MAIL_FROM_NAME` (par défaut « Parcours Master IA »).

Sans ces variables, les e-mails sont seulement écrits dans les journaux du service (Render › Logs), avec un avertissement en production. Le compte administrateur, lui, est créé déjà vérifié.

**Confirmation de l'adresse à l'inscription** : désactivée par défaut (`EMAIL_VERIFICATION_REQUIRED=false`). Un nouveau compte est alors actif et connecté dès sa création, et un compte resté en attente s'active à sa prochaine connexion. Une fois Brevo branché, ajoutez `EMAIL_VERIFICATION_REQUIRED=true` sur Render pour exiger le lien de confirmation. La réinitialisation du mot de passe, elle, passe toujours par un lien envoyé par e-mail : sans Brevo, il faut le lire dans les journaux du service.

### Sauvegarde quotidienne sur Telegram

Le workflow `.github/workflows/backup-db.yml` lance chaque jour, à 02 h 17 UTC, `scripts/backup-db.sh`. Le script fait un `pg_dump` de la base, le chiffre, puis l'envoie sur Telegram. En cas d'échec, un message d'alerte part à la place. On peut aussi le lancer à la main : onglet **Actions › Sauvegarde quotidienne de la base › Run workflow**.

Mise en place, une seule fois :

1. Dans Telegram, ouvrez **@BotFather**, envoyez `/newbot` et suivez les étapes. Gardez le **jeton** du bot.
2. Envoyez un message quelconque à votre nouveau bot. Ouvrez ensuite `https://api.telegram.org/bot<JETON>/getUpdates` dans un navigateur et relevez `"chat":{"id":…}` : c'est le **chat id**.
3. Sur GitHub, ouvrez **Settings › Secrets and variables › Actions** et ajoutez ces secrets :
   - `TELEGRAM_BOT_TOKEN` : le jeton ;
   - `TELEGRAM_CHAT_ID` : le chat id ;
   - `BACKUP_DATABASE_URL` : Render › base › **Connect › External Database URL** ;
   - `BACKUP_PASSPHRASE` : une phrase secrète longue, que vous gardez ailleurs (sans elle, une sauvegarde chiffrée est illisible).
4. Facultatif : ajoutez la variable (onglet **Variables**) `DB_EXPIRES_ON` avec la date d'expiration de la base gratuite, au format AAAA-MM-JJ. Les messages vous préviendront dans les 7 derniers jours.

### Changer de base gratuite avant son expiration

1. Créez une nouvelle base gratuite sur Render (PostgreSQL 17, Francfort). Une seule base gratuite est permise à la fois : il faut d'abord supprimer l'ancienne, donc lancer une dernière sauvegarde juste avant.
2. Restaurez la dernière sauvegarde reçue sur Telegram : `scripts/restore-db.sh master-ia_….dump.gpg "<External URL de la nouvelle base>"`. Il faut PostgreSQL 17 et GPG installés.
3. Remplacez `DATABASE_URL` du service web par l'**Internal URL** de la nouvelle base. Mettez aussi à jour le secret GitHub `BACKUP_DATABASE_URL` et la variable `DB_EXPIRES_ON`.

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
