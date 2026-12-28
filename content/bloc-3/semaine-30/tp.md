## TP — Écrire, entraîner et faire parler un mini-GPT

**Objectif :** programmer une self-attention à la main et la comparer à PyTorch, mesurer le rôle de l'encodage positionnel, puis assembler un mini-GPT par caractères, l'entraîner sur les textes du parcours, le comparer à des références simples et générer du texte. Vous réutilisez la boucle d'entraînement de la semaine 25 et le suivi d'expériences de la semaine 26.

Méthode **PRIMM** : avant chaque exécution, écrivez votre prédiction dans le notebook.

### Étapes

1. **Prédire : l'attention à la main.** Pour $X = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{pmatrix}$ et des projections égales à l'identité, calculez à la main la matrice des poids, sans puis avec masque causal. Vérifiez avec votre fonction `self_attention`, puis avec `F.scaled_dot_product_attention` (l'écart doit être nul).
2. **Exécuter : la racine de $d$.** Pour $d = 4$, 16, 64, 256, tirez des requêtes et des clés aléatoires et mesurez le poids maximal moyen, sans et avec la division par $\sqrt{d}$.
3. **Investiguer : la mémoire.** Programmez la tâche « retrouver le chiffre associé à une lettre » et comparez un GRU seul à un GRU avec attention, pour 5, 10 et 20 paires (3 000 pas, 3 graines). Affichez les poids d'attention sur une séquence.
4. **Investiguer : l'ordre.** Avec `nn.TransformerEncoder` (2 blocs, 4 têtes, $d = 64$), comparez les tâches « compter » et « comparer le premier et le dernier chiffre », sans et avec encodage positionnel sinusoïdal.
5. **Modifier : le mini-GPT.** Construisez le corpus (cours des semaines 1 à 27 pour l'entraînement, 28 et 29 pour la validation ; sans code, formules centrées ni images). Écrivez le mini-GPT du cours 4, vérifiez son nombre de paramètres, calculez les références unigramme et bigramme, puis entraînez-le 4 000 pas en suivant les deux pertes.
6. **Modifier : générer.** Générez 300 caractères à partir de trois débuts différents, avec les températures 0,3, 0,8 et 1,5. Décrivez ce qui change.
7. **Créer : une variante.** Faites varier une seule chose (nombre de blocs, dimension, contexte, ou dropout de 0,1) et comparez la perte de validation au modèle de base. Notez le temps d'entraînement.
8. **Créer : le bilan.** En une demi-page : ce que le mini-GPT a appris, ce qu'il n'a pas appris, et ce qui le sépare d'un grand modèle de langage.

### Résultat attendu

- Votre self-attention donne exactement le résultat de `F.scaled_dot_product_attention` (écart maximal 0). Poids de l'exemple : $(0{,}40 ;\ 0{,}20 ;\ 0{,}40)$, $(0{,}20 ;\ 0{,}40 ;\ 0{,}40)$, $(0{,}25 ;\ 0{,}25 ;\ 0{,}50)$.
- Poids maximal moyen sur 10 clés : sans division, de 0,50 ($d = 4$) à 0,93 ($d = 256$) ; avec, environ 0,32 quelle que soit $d$.
- Mémoire : GRU seul 36,9 %, 25,8 % et 20,6 % pour 5, 10 et 20 paires ; GRU avec attention 100 %.
- Ordre : la tâche « compter » à 100 % avec et sans positions ; « comparer » à 50,3 % sans positions et 83,8 % avec.
- Mini-GPT : 108 symboles, 837 484 paramètres ; validation 1,24 nats par caractère, contre 2,50 pour le bigramme et 3,33 pour l'unigramme ; entraînement 0,85. Le texte généré a la forme des cours, mais pas de sens.
