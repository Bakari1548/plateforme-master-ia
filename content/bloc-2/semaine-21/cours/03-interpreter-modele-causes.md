# Interpréter un modèle et se méfier des causes

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Comment se calcule l'importance par permutation d'une variable, et pourquoi la mesure-t-on sur le test (semaine 19) ?
2. Que représente un coefficient d'une régression linéaire sur des variables standardisées (semaine 16) ?
3. Quelle est la différence entre une corrélation et une relation de cause à effet ? Donnez un exemple (semaine 10).

## Objectifs du cours

- Distinguer les explications **globales** (comment le modèle se comporte en général) et **locales** (pourquoi cette prédiction).
- Utiliser l'**importance par permutation**, les **courbes de dépendance partielle** et les **valeurs de Shapley**, et connaître leurs limites.
- Comprendre pourquoi un modèle prédictif ne dit pas ce qui se passerait si l'on **agissait** : facteurs de confusion, variables conséquences.
- Formuler prudemment ce qu'un modèle permet de conclure.

## Pourquoi c'est utile en IA

Un modèle qui prédit bien ne suffit pas : il faut pouvoir l'expliquer à un client dont le crédit est refusé, à un médecin, à un régulateur (le règlement européen sur l'IA l'exige pour les systèmes à haut risque, semaine 46), ou simplement à soi-même, pour détecter un bug ou une fuite. Mais les outils d'interprétation sont faciles à surinterpréter. Le danger le plus courant est de lire une explication du modèle comme une vérité sur le monde : « le modèle utilise beaucoup cette variable, donc agir sur elle changera le résultat ». C'est souvent faux, et ce cours montre pourquoi.

## Le modèle à expliquer

On reprend les annonces de location du cours 1 et le gradient boosting réglé au cours 2 (taux 0,165 ; 4 feuilles ; 40 annonces par feuille ; L2 de 0,0005 ; 300 arbres ; quartier encodé par la cible ; cible en logarithme). Entraîné sur 75 % des annonces, il commet une erreur absolue moyenne de 24 726 FCFA sur le test. Comme les données sont simulées, on connaît la vraie relation et l'on peut vérifier chaque explication.

## L'importance par permutation

Pour mesurer l'importance d'une variable, on **mélange** ses valeurs dans le test (ce qui casse son lien avec la cible, sans changer sa distribution) et l'on mesure de combien l'erreur augmente. On répète le mélange (ici 10 fois) pour avoir une moyenne et un écart-type.

| Variable          | Hausse de l'erreur (FCFA) |
| ----------------- | ------------------------- |
| quartier          | 40 639 (± 1 531)          |
| surface           | 35 234 (± 1 350)          |
| meublé            | 6 461                     |
| pièces            | 4 885                     |
| ascenseur         | 1 163                     |
| climatisation     | 1 039                     |
| distance à la mer | 971                       |
| étage             | 905                       |
| mois              | 864                       |

Le quartier et la surface dominent, comme dans la simulation. Deux limites :

- **Les variables corrélées se partagent l'importance.** La surface et le nombre de pièces sont corrélés à 0,87. Avec les deux, le nombre de pièces paraît secondaire (4 885). Sans la surface, le modèle se rabat sur les pièces, dont l'importance bondit à 33 832 FCFA (et l'erreur de test monte à 33 491). Une faible importance ne prouve donc pas qu'une variable est inutile : une autre peut la remplacer. Et mélanger une variable corrélée crée des exemples irréalistes (un studio de 150 m²).
- **L'importance mesure ce que le modèle utilise, pas ce qui compte dans le monde** : on y revient plus bas.

## La dépendance partielle

La **courbe de dépendance partielle** (_partial dependence plot_, PDP) d'une variable montre la prédiction moyenne quand on fixe cette variable à une valeur pour **toutes** les annonces, les autres variables restant telles quelles. Les courbes **ICE** (_individual conditional expectation_) montrent la même chose annonce par annonce ; leur moyenne est la PDP, et leur dispersion révèle des interactions.

- Surface : 81 000 FCFA prédits en moyenne à 30 m², 132 000 à 60 m², 183 000 à 90 m², 225 000 à 120 m², 248 000 à 150 m². C'est bien la croissance de la simulation (loyer proportionnel à la surface puissance 0,85), aplatie au-delà de 120 m², où les données se font rares.
- Mois : 160 000 en janvier, 150 000 en avril, 148 000 en juillet, 156 000 en octobre. Le modèle a retrouvé la saisonnalité.
- Distance à la mer : 145 000 à 0,5 km, puis 154 000, et **161 000 à 12 km**. Le loyer prédit **augmente** avec la distance, alors que dans la simulation, chaque kilomètre fait baisser le loyer de 2,5 %.

Que se passe-t-il ? La distance à la mer est presque une propriété du quartier : son écart-type vaut 3,3 km sur toutes les annonces, mais 0,22 km à l'intérieur d'un quartier. Le modèle a déjà le quartier (encodé par son loyer moyen), qui contient l'effet de la distance. La distance seule ne lui apporte presque rien, et sa courbe reflète des coïncidences entre quartiers. La PDP suppose aussi qu'on peut faire varier la distance **sans changer le quartier**, ce qui n'arrive jamais dans les données. Leçon : quand deux variables sont fortement liées, la courbe de l'une ne dit rien de fiable sur son effet propre.

![Trois courbes de dépendance partielle du loyer prédit. À gauche, en fonction de la surface : la courbe monte de 81 000 FCFA à 30 m² jusqu'à 248 000 FCFA à 150 m², avec de fines courbes individuelles autour. Au milieu, en fonction du mois : un creux en milieu d'année. À droite, en fonction de la distance à la mer : la courbe monte légèrement, alors que la vraie relation simulée, tracée en pointillés, descend.](images/dependance-partielle.svg 'La dépendance partielle retrouve l’effet de la surface et la saisonnalité, mais pas celui de la distance à la mer, presque entièrement porté par le quartier.')

## Expliquer une prédiction : les valeurs de Shapley

Pour une annonce donnée, on veut répartir l'écart entre sa prédiction et la prédiction moyenne entre les variables. Les **valeurs de Shapley**, issues de la théorie des jeux coopératifs, font ce partage de façon équitable : la contribution d'une variable est son apport moyen à la prédiction, sur tous les ordres possibles d'arrivée des variables. Les contributions s'additionnent exactement : prédiction = valeur de base + somme des contributions. La bibliothèque **SHAP** les calcule vite pour les arbres (`shap.TreeExplainer`).

**Exemple.** Une annonce du quartier Q20, 82 m², 3 pièces, au 8ᵉ étage avec ascenseur, à 1,2 km de la mer, non meublée, publiée en juin, louée 222 000 FCFA. Le modèle prédit 222 558 FCFA. Comme il travaille en logarithme, les contributions s'ajoutent au logarithme du loyer, c'est-à-dire qu'elles se **multiplient** :

| Variable            | Contribution (log) | Effet multiplicatif |
| ------------------- | ------------------ | ------------------- |
| valeur de base      | 11,787             | 131 519 FCFA        |
| quartier            | +0,456             | × 1,58              |
| surface             | +0,123             | × 1,13              |
| ascenseur           | +0,060             | × 1,06              |
| pièces              | +0,056             | × 1,06              |
| meublé (non)        | −0,058             | × 0,94              |
| climatisation (non) | −0,051             | × 0,95              |
| mois (juin)         | −0,042             | × 0,96              |
| autres              | −0,017             | × 0,98              |

La somme vaut 12,314, soit $e^{12{,}314} \approx 222\,600$ FCFA. Le quartier explique l'essentiel : c'est un quartier cher. Ce tableau répond à « pourquoi le modèle prédit-il ce loyer ? », pas à « que faudrait-il changer pour louer plus cher ? ».

> **À vous (1).** Les contributions de Shapley de l'annonce s'additionnent à 0,527 au-dessus de la valeur de base. De combien de pour cent la prédiction dépasse-t-elle le loyer prédit moyen ?

## Prédire n'est pas expliquer le monde

Un modèle prédictif apprend des **associations** : quelles valeurs vont avec quelles valeurs, dans les données observées. Il ne dit pas ce qui se passerait si l'on **intervenait** : rénover, ajouter un équipement, changer une politique. Deux pièges le montrent.

**Le facteur de confusion.** Ajoutons aux annonces une variable « gardien », présente dans 38,7 % des immeubles, surtout dans les quartiers chers, mais **sans aucun effet** sur le loyer dans la simulation. Le loyer moyen vaut 191 659 FCFA avec gardien, contre 132 094 sans : le gardien semble augmenter le loyer de 48 % (une régression du log du loyer sur le seul gardien donne un coefficient de 0,392). À quartier égal (en ajoutant le quartier en one-hot), le coefficient tombe à $-0{,}022$, soit $-2$ %, du bruit. Le quartier est un **facteur de confusion** : il cause à la fois la présence d'un gardien et le niveau du loyer. Un propriétaire qui embaucherait un gardien en espérant louer 48 % plus cher serait déçu.

**La variable conséquence.** Ajoutons le nombre de photos de l'annonce, qui dans la simulation **dépend du loyer** : les agences photographient davantage les biens chers. Il est corrélé à 0,88 avec le log du loyer. Le modèle s'en sert volontiers : l'erreur de test passe de 24 726 à 22 190 FCFA, et les photos deviennent la troisième variable la plus importante (20 020 FCFA, au niveau de la surface). Mais ajouter six photos à l'annonce de Q20 ferait passer sa prédiction de 181 752 à 255 846 FCFA, alors que le vrai loyer ne changerait pas d'un franc. La flèche va du loyer vers les photos, pas l'inverse.

On résume ces situations par un **graphe causal**, où les flèches vont des causes vers les effets : quartier → gardien et quartier → loyer pour la confusion ; loyer → photos pour la conséquence. Un modèle prédictif suit toutes les associations, quel que soit le sens des flèches.

**Ce qui permet de conclure à une cause** : une **expérience randomisée** (tirer au sort qui reçoit l'intervention, comme dans un essai clinique ou un test A/B), qui casse toutes les confusions ; à défaut, des méthodes d'**inférence causale** sur données observées, qui exigent d'avoir mesuré tous les facteurs de confusion et de connaître le graphe. Elles dépassent ce cours ; retenez la prudence qu'elles imposent.

> **À vous (2).** Dans un modèle de prédiction du décès à l'hôpital, la variable « a reçu le traitement intensif » est associée à un risque **plus élevé**. Faut-il en conclure que le traitement est dangereux ?

## Comment formuler une conclusion

- « Le modèle s'appuie surtout sur le quartier et la surface » : c'est une affirmation sur le **modèle**, que les outils de ce cours soutiennent.
- « À caractéristiques égales, les annonces meublées sont associées à des loyers environ 25 % plus élevés » : c'est une **association conditionnelle**, à formuler comme telle.
- « Meubler un appartement augmente son loyer de 25 % » : c'est une affirmation **causale**, qui demande une expérience ou une analyse causale. (Ici, elle est vraie, mais seulement parce qu'on l'a simulée ainsi.)

## En Python

```python
import numpy as np
import shap
from sklearn.inspection import PartialDependenceDisplay, permutation_importance

# modele : le pipeline réglé, entraîné sur X_tr, y_tr
imp = permutation_importance(modele, X_te, y_te, scoring="neg_mean_absolute_error", n_repeats=10, random_state=0)
for nom, m, s in sorted(zip(X_te.columns, imp.importances_mean, imp.importances_std), key=lambda t: -t[1]):
    print(f"{nom:15s} {m:8.0f} ± {s:.0f}")

PartialDependenceDisplay.from_estimator(modele, X_tr, ["surface", "distance_mer"], kind="both", subsample=200, random_state=0)

pipeline = modele.regressor_                       # le pipeline à l'intérieur du TransformedTargetRegressor
X_te_prep = pipeline[:-1].transform(X_te)          # données préparées (quartier encodé)
explicateur = shap.TreeExplainer(pipeline[-1])
contributions = explicateur.shap_values(X_te_prep[[2]])
print(dict(zip(pipeline[:-1].get_feature_names_out(), np.round(contributions[0], 3))))
```

## À retenir

- Explications globales (importance par permutation, dépendance partielle) et locales (valeurs de Shapley) répondent à des questions différentes.
- Les variables corrélées se partagent l'importance et faussent les courbes de dépendance partielle.
- Les explications décrivent le **modèle**, pas le monde : une variable importante n'est pas forcément une cause.
- Un facteur de confusion crée une association sans cause ; une variable conséquence de la cible prédit bien mais ne se pilote pas.
- Pour conclure à un effet causal, il faut une expérience randomisée ou une analyse causale explicite.

## Réponses

**Questions de rappel.**

1. On mélange au hasard les valeurs de la variable dans les données d'évaluation et on mesure la dégradation du score ; on répète et on fait la moyenne. On la mesure sur le test (ou une validation), parce que c'est la capacité à généraliser qui nous intéresse : sur l'entraînement, un modèle qui a mémorisé du bruit donnerait de l'importance à des variables inutiles.
2. La variation de la prédiction quand cette variable augmente d'un écart-type, **les autres variables restant fixes**. Ce n'est pas un effet causal, et quand les variables sont corrélées, « les autres restant fixes » décrit des situations rares dans les données.
3. Une corrélation dit que deux grandeurs varient ensemble ; une cause dit que modifier l'une modifie l'autre. Les ventes de glaces et les noyades sont corrélées, parce que la chaleur augmente les deux, mais interdire les glaces ne réduirait pas les noyades.

**À vous (1).** $e^{0{,}527} \approx 1{,}69$ : la prédiction dépasse la valeur de base d'environ 69 % ($131\,519 \times 1{,}69 \approx 222\,600$ FCFA). En logarithme, les contributions s'additionnent ; en FCFA, elles se multiplient.

**À vous (2).** Non. C'est un cas typique de confusion : on réserve le traitement intensif aux patients les plus graves, et la gravité augmente le risque de décès. Le traitement peut très bien réduire le risque de chaque patient traité, tout en étant associé à plus de décès dans les données. Pour mesurer son effet, il faut comparer des patients de même gravité (si on l'a bien mesurée), ou mieux, un essai randomisé. Un modèle qui apprendrait « traitement intensif → risque élevé » serait d'ailleurs dangereux s'il servait à décider qui traiter.
