## Exercice 1 — Série mélangée : quel est le problème ?

Pour chaque entraînement, identifiez la cause la plus probable et le premier remède à essayer.

1. Réseau de 15 couches ReLU, initialisation par défaut : la perte reste à 2,30 pendant 50 époques.
2. La perte baisse pendant 3 époques, puis devient « nan ».
3. Perte d'entraînement presque nulle, perte de validation qui remonte depuis l'époque 20 ; 300 images d'entraînement.
4. Un réseau avec normalisation par lots donne de bons résultats en validation, mais des prédictions incohérentes en production, où les images arrivent une par une.
5. Deux réglages diffèrent de 0,3 point d'exactitude, mesurés chacun sur une seule graine.

### Correction

1. Initialisation inadaptée à la profondeur (cours 1) : initialisation de He, ou normalisation par lots (cours 3) ; vérifier l'écart-type des activations et la norme des gradients avant d'entraîner.
2. Taux d'apprentissage trop grand (cours 2) : faire un test de plage et prendre un taux dix fois plus petit que celui où la perte explose ; ajouter éventuellement un échauffement.
3. Surapprentissage (cours 3) : arrêt précoce d'abord, puis plus de données ou de l'augmentation, puis dropout et pénalité des poids, réglés en validation.
4. Le modèle est probablement resté en mode entraînement : sans `modele.eval()`, la normalisation par lots normalise avec les statistiques d'un lot d'une seule image (cours 3).
5. Rien n'est établi (cours 4) : répéter sur plusieurs graines et comparer les différences appariées.

## Exercice 2 — Série mélangée : compter les paramètres d'une normalisation

Un bloc est composé de `nn.Linear(128, 64)`, `nn.BatchNorm1d(64)`, `nn.ReLU()`, `nn.Dropout(0.3)`.

1. Combien de paramètres appris ce bloc contient-il ?
2. La normalisation par lots garde aussi des moyennes mobiles. Combien de nombres, et sont-ils appris par descente de gradient ?
3. Le biais de la couche linéaire est-il utile quand elle est suivie d'une normalisation par lots ?

### Correction

1. Couche linéaire : $128 \times 64 + 64 = 8\,256$. Normalisation : $\gamma$ et $\beta$, $2 \times 64 = 128$. Dropout et ReLU : aucun. Total : $8\,384$.
2. 128 nombres (une moyenne et une variance mobiles par neurone), plus un compteur. Ce ne sont pas des paramètres appris : ils sont mis à jour par moyenne mobile pendant l'entraînement, et rangés comme des « tampons » (_buffers_) dans le `state_dict`.
3. Non : la normalisation retire la moyenne de chaque neurone, ce qui annule tout biais ajouté avant ; $\beta$ joue ce rôle. On écrit souvent `nn.Linear(128, 64, bias=False)` dans ce cas.

## Exercice 3 — Série mélangée : un plan d'expériences

Vous avez une journée de calcul pour améliorer un réseau qui atteint 91 % en validation. Chaque entraînement dure 10 minutes. Vous hésitez sur le taux d'apprentissage, le dropout (0 ; 0,3 ; 0,5) et la pénalité des poids (0 ; 0,01 ; 0,1).

1. Combien d'entraînements demanderait une grille complète de ces deux régularisations, avec 3 graines chacun ? Est-ce raisonnable en une journée ?
2. Proposez un plan d'expériences ordonné, en commençant par le plus rentable.
3. Que mettez-vous dans le journal de chaque expérience ?

### Correction

1. $3 \times 3 \times 3 = 27$ entraînements, soit 4 h 30 : faisable, mais seulement si le taux d'apprentissage est déjà réglé ; sinon, le résultat de la grille n'a pas de sens.
2. Par exemple : (a) vérifier que le réseau surapprend un petit lot (5 minutes) ; (b) un test de plage pour fixer le taux d'apprentissage ; (c) la référence avec ce taux, sur 3 graines ; (d) l'arrêt précoce, gratuit ; (e) le dropout seul, puis la pénalité seule, sur 3 graines, avec différences appariées ; (f) la meilleure combinaison ; (g) le test, une fois, pour le réglage retenu.
3. La date, le commit, les versions, la configuration complète (dont la graine), l'historique par époque, la meilleure époque et ses métriques de validation, la durée.

## Exercice 4 — Série mélangée : ce que dit une courbe

On trace, pour un réseau, la perte d'entraînement et la perte de validation au fil de 100 époques, avec une planification en paliers (taux divisé par 10 aux époques 30 et 60). Les deux pertes baissent brusquement à l'époque 30, puis la perte de validation remonte lentement à partir de l'époque 45, tandis que celle d'entraînement continue de baisser. À l'époque 60, la perte d'entraînement baisse encore d'un coup, mais pas celle de validation.

1. Pourquoi les pertes baissent-elles brusquement aux changements de palier ?
2. Que se passe-t-il à partir de l'époque 45 ?
3. Quel modèle garder, et que changeriez-vous pour le prochain entraînement ?

### Correction

1. Avec un grand taux, l'optimisation oscille autour d'une zone de faible perte sans pouvoir y descendre ; en divisant le taux par 10, les pas deviennent assez petits pour s'enfoncer dans cette zone.
2. Le réseau commence à surapprendre : il ajuste les détails des données d'entraînement, ce qui ne se généralise pas.
3. Le modèle de la meilleure perte de validation (vers l'époque 45). Pour la suite : moins d'époques après le premier palier (ou un arrêt précoce), plus de régularisation ou de données ; le second palier n'apporte rien en validation et peut être supprimé.
