# Plan de référence et règles de rédaction

## Le plan

Le plan du parcours (7 blocs, 50 semaines, environ 213 cours) est défini dans
[`packages/shared/src/programme.ts`](../packages/shared/src/programme.ts). C'est la source unique :

- le site vitrine l'affiche (page « Programme ») ;
- chaque semaine rédigée ici doit en reprendre **le titre, le bloc et la liste des cours, dans l'ordre** : le test `contenu et plan de référence` de `apps/api/src/cli/bundle-content.test.ts` le vérifie à chaque `npm test`.

Pour changer le plan (ajouter un cours, renommer une semaine), on modifie d'abord `programme.ts`, puis le contenu.

## Rédiger un cours

Chaque cours traite une seule notion, pour un apprenant débutant en maths et à l'aise en Python. Le but premier est de **faire comprendre** : un cours peut être long si la notion le demande (formules détaillées étape par étape, plusieurs exemples).

1. `# Titre` (celui du plan), puis `Durée : N min`.
2. **Pour commencer : trois questions de rappel** sur les cours ou semaines précédents (réponses en fin de cours).
3. **Objectifs du cours** (3 ou 4), puis **Pourquoi c'est utile en IA**.
4. L'intuition, la définition, puis au moins **un exemple résolu** dont chaque étape de calcul est écrite.
5. **Une illustration** chaque fois que la notion a une forme : courbe, aire, transformation, schéma, vecteurs.
6. Une ou deux questions **« À vous »** dans le fil du cours (réponses en fin de cours).
7. Un extrait de code Python qui vérifie ou applique la notion (tous les extraits sont exécutés avant publication).
8. **À retenir** (3 à 5 points), puis **Réponses** (questions de rappel et « À vous »).

Exercices : 3 par cours dans `NN-nom.exercices.md`, gradués **(guidé)**, **(à compléter)**, **(libre)**, chacun avec une correction détaillée. Tous les résultats numériques sont recalculés en Python.

Fin de semaine : `exercices.md` (au niveau de la semaine) contient une **série mélangée** de 4 à 6 exercices qui mêlent les cours de la semaine et 1 ou 2 rappels des semaines précédentes. Le TP suit la démarche « prédire, exécuter, examiner, modifier, créer » : chaque étape commence par une prédiction écrite.

## Illustrations

Les figures sont générées par [`illustrations/generer.py`](illustrations/generer.py) (matplotlib, SVG) dans le dossier `cours/images/` de chaque semaine, à partir des valeurs exactes du cours :

```bash
python3 content/illustrations/generer.py
```

Dans le cours, une illustration s'écrit avec un texte alternatif (obligatoire, **sans crochets**) et une légende :

```markdown
![Description de l'image pour les lecteurs d'écran](images/tangente.svg 'Légende affichée sous la figure')
```

`npm run content:bundle` intègre l'image au fichier d'import (300 Ko au plus par image). Les figures s'affichent sur fond blanc, aussi en thème sombre.

## Résumé audio

Chaque cours peut avoir un résumé audio de 1 à 3 minutes, à écouter avant la lecture. Son texte s'écrit à côté du cours, dans `cours/NN-nom.audio.txt` : un texte parlé (pas de formules, pas de code, des phrases courtes), en paragraphes séparés par une ligne vide. Il dit à quoi sert le cours, l'idée centrale avec une image concrète, et ce qu'on saura faire à la fin. Environ 300 mots font 2 minutes.

À chaque envoi d'un `.audio.txt` sur GitHub, l'action **Audios des cours** (`.github/workflows/audios.yml`) synthétise la voix avec [Kokoro](https://github.com/hexgrad/kokoro) (voix `ff_siwis`), dépose le MP3 sur Cloudflare R2 et met à jour `content/audio/manifeste.json`. Seuls les textes nouveaux ou modifiés sont traités. `npm run content:bundle` ajoute ensuite l'adresse, la durée et la transcription au cours ; un texte modifié dont l'audio n'est pas encore généré est signalé « audio à générer » et le cours est importé sans audio.

Pour écouter un texte sans rien envoyer : `python3 content/audio/generer_audio.py --sans-envoi` (MP3 écrits dans `/tmp/audios`).

## Vidéo d'introduction

Chaque cours peut avoir une vidéo animée de 1 à 2 minutes, faite avec [Manim](https://www.manim.community/) et la même voix Kokoro que les audios. Elle s'écrit dans `cours/NN-nom.video.py`, une scène nommée `Video` :

- la voix est découpée en blocs `with self.voiceover("…")` ; les animations d'un bloc durent le temps de sa phrase ;
- le style commun (couleurs de la plateforme, plan, titre, écran « À retenir », icônes) est dans `content/video/style.py` ;
- une vidéo n'a pas à parler de maths : elle peut raconter un exemple de la vie réelle avec des icônes, des dessins et des images.

**Images.** Les images d'une vidéo sont rangées dans `cours/medias/NN-nom/`. Celles qui doivent être fournies (photo réaliste, scène de la vie courante) sont décrites dans `cours/NN-nom.images.md` : nom du fichier, contenu, cadrage et exemple de demande pour un générateur d'images. Format 16:9, moins de 500 Ko, sans texte ni logo. Tant qu'une image manque, la vidéo utilise une illustration dessinée à la place ; l'ajout de l'image relance le rendu.

À chaque envoi sur GitHub, l'action **Vidéos des cours** rend en 720p les vidéos dont la scène, le style, la voix ou une image ont changé, les dépose sur Cloudflare R2, écrit leurs sous-titres WebVTT dans `content/video/sous-titres/` et met à jour `content/video/manifeste.json`. `pnpm content:bundle` relie ensuite chaque vidéo à son cours (adresse, durée, taille, sous-titres), sauf si sa source a changé depuis le rendu (« vidéo à générer »). Sur la page du cours, la vidéo remplace l'encadré audio ; un bouton « Audio seul » garde l'audio pour économiser les données. Une scène hérite de `VideoCours` (`ouvrir`, `dire`, `conclure`) et trouve dans `style.py` des briques prêtes : courbes, tableaux, code, listes, cartes, flèches. Pour vérifier une scène sans le modèle de voix : `VIDEO_VOIX_FACTICE=1 manim -ql cours/NN-nom.video.py Video`.
