## TP — Le carnet de bord d'un réseau profond

**Objectif :** prendre un réseau de 10 couches qui n'apprend pas, le diagnostiquer, le réparer, puis mener une petite série d'expériences rigoureuse (journal, plusieurs graines, différences appariées). Vous réutilisez la boucle d'entraînement `entrainement.py` de la semaine 25.

Méthode **PRIMM** : avant chaque exécution, écrivez votre prédiction dans le notebook.

### Étapes

1. **Prédire.** Pour le réseau ReLU de 10 couches cachées de 64 neurones, initialisation par défaut, SGD ($\eta = 0{,}05$), 20 époques sur les chiffres : prédisez l'exactitude de test.
2. **Exécuter et diagnostiquer.** Entraînez-le. Puis, avant tout entraînement, mesurez l'écart-type des activations de chaque couche et la norme du gradient des poids de chaque couche linéaire (cours 1, exercice 2). Expliquez l'échec en trois lignes.
3. **Réparer de deux façons.** (a) Initialisation de He ; (b) initialisation par défaut et normalisation par lots après chaque couche linéaire. Comparez les courbes d'exactitude.
4. **Régler le taux.** Sur un réseau de 6 couches (He), faites un test de plage de $10^{-4}$ à 10 en 200 pas (SGD, momentum 0,9). Tracez la perte et choisissez votre taux.
5. **Planifier.** Comparez taux constant et échauffement suivi d'un cosinus, 40 époques, 5 graines chacun. Rapportez moyennes et écarts-types, et concluez prudemment.
6. **Régulariser.** Sur 200 images d'entraînement (tirées avec `np.random.default_rng(0)`), réseau $64 \to 256 \to 256 \to 10$, Adam, 300 époques : comparez aucune régularisation, dropout 0,5, AdamW (0,1), et les deux, sur 5 graines. Puis entraînez sans régularisation sur toutes les images.
7. **Journaliser.** Chaque entraînement des étapes 5 et 6 écrit une ligne dans `journal.jsonl` (cours 4). Relisez le journal avec pandas et produisez un tableau des moyennes et écarts-types.
8. **Créer : votre recommandation.** En dix lignes, écrivez la recette d'entraînement que vous appliqueriez à un nouveau réseau dense, avec les chiffres de vos expériences comme justification.

### Résultat attendu

- Initialisation par défaut, 10 couches : 10,2 % (le hasard), perte bloquée à 2,30. Écart-type des activations : 0,16 à la première couche, 0,049 à la dixième ; gradient de la première couche environ 500 fois plus petit que celui de la sortie.
- Avec He : 96,9 % après 20 époques. Avec la normalisation par lots (initialisation par défaut) : 68,7 % après une époque, 96,3 % après 20.
- Test de plage : perte lissée minimale vers $\eta \approx 0{,}04$, explosion au-delà de $0{,}25$ ; un taux de 0,02 convient.
- Planifications sur 5 graines : 97,6 % ± 0,2 (constant) contre 97,7 % ± 0,6 (échauffement et cosinus) : pas de différence établie.
- Sur 200 images : 93,2 % ± 0,4 sans régularisation, 93,6 % ± 0,9 avec le dropout, 93,4 % ± 0,7 avec AdamW, 93,8 % ± 1,1 avec les deux ; 98,3 % ± 0,4 avec toutes les images, sans régularisation.
