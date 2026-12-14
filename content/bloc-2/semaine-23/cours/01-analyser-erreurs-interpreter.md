# Analyser les erreurs et interpréter

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Comment mesure-t-on l'importance d'une variable par permutation, et pourquoi sur des données que le modèle n'a pas vues (semaine 21) ?
2. Que signifie un coefficient d'une régression logistique sur une variable standardisée (semaine 17) ?
3. Dans le projet des points d'eau, quel modèle et quel schéma d'évaluation la semaine 22 a-t-elle retenus, et pourquoi ?

## Objectifs du cours

- Analyser les erreurs d'un modèle **par sous-groupes** : où il réussit, où il échoue, et pour qui.
- Décrire les **erreurs coûteuses** (ici, les pannes manquées) pour en comprendre l'origine.
- Interpréter le modèle (coefficients, permutation, dépendance partielle) et utiliser l'interprétation pour **l'améliorer**.
- Repérer une question d'**équité** dans la façon dont le modèle répartit les décisions.

## Pourquoi c'est utile en IA

Un score global cache toujours des disparités : un modèle peut être bon en moyenne et inutile dans une région, ou concentrer les décisions sur quelques groupes. L'analyse des erreurs est l'étape où l'on comprend vraiment ce que fait le modèle, où l'on trouve les meilleures pistes d'amélioration, et où l'on découvre les questions que le rapport devra poser aux décideurs. On reprend le projet des points d'eau de la Sierra Leone là où la semaine 22 l'a laissé.

## Le point de départ

Le modèle retenu en semaine 22 est la régression logistique, évaluée par chefferie (`StratifiedGroupKFold`, 5 plis). Pour analyser ses erreurs, on calcule ses prédictions **hors pli** (`cross_val_predict`) : chaque point reçoit un score d'un modèle qui n'a pas vu sa chefferie. On simule ensuite la décision : visiter les 20 % de points (3 603 sur 18 014) aux scores les plus élevés.

Calculée sur les 18 014 prédictions hors pli réunies, la PR-AUC vaut 0,395, un peu moins que la moyenne des cinq plis (0,409, semaine 22) : réunir les plis mêle des scores de modèles différents, un peu moins comparables entre eux. Les deux chiffres sont légitimes ; le rapport précise lequel il donne.

## Les erreurs par district

| District  | Points | Pannes | Panne prédite | ROC-AUC | Part visitée | Pannes trouvées |
| --------- | ------ | ------ | ------------- | ------- | ------------ | --------------- |
| Kailahun  | 1 340  | 29,3 % | 33,0 %        | 0,511   | 33,6 %       | 33,6 %          |
| Tonkolili | 1 018  | 16,4 % | 26,7 %        | 0,575   | 11,7 %       | 24,0 %          |
| Kono      | 1 012  | 21,5 % | 23,7 %        | 0,617   | 4,8 %        | 11,9 %          |
| Kambia    | 723    | 41,8 % | 40,1 %        | 0,644   | 45,6 %       | 61,3 %          |
| Bo        | 1 500  | 37,3 % | 31,8 %        | 0,699   | 26,3 %       | 40,9 %          |

(extrait des 14 districts)

Trois constats :

- **À l'intérieur d'un district, le modèle classe mal.** Sa ROC-AUC va de 0,511 à Kailahun (le hasard) à 0,699 à Bo. Une bonne partie de son pouvoir vient de ce qu'il sépare les districts entre eux, pas les points d'un même district.
- **Il est mal calibré par district.** À Tonkolili, il prédit 26,7 % de pannes pour 16,4 % observées ; à Bo, 31,8 % pour 37,3 %.
- **Il répartit les visites très inégalement.** Il envoie près de la moitié des équipes à Kambia (45,6 % des points visités) et presque personne à Kono (4,8 %). À Kono, seules 11,9 % des pannes sont trouvées.

## Les pannes manquées

Sur 4 906 points en panne, 1 557 sont visités et 3 349 manqués. Comparons-les :

- **Technologie** : 49,4 % des pannes manquées sont des pompes India Mark, la technologie la plus courante, contre 24,4 % des pannes trouvées. Inversement, 22,7 % des pannes trouvées sont des « pompes à main » de type non précisé, catégorie à risque que le modèle repère bien.
- **Gestionnaire** : 60,5 % des pannes manquées sont en gestion communautaire, contre 32,6 % des pannes trouvées ; les points « sans gestionnaire » forment 34,1 % des pannes trouvées, mais 4,9 % seulement des manquées.

Le modèle trouve les pannes **atypiques**, celles qui tombent dans des catégories à risque, et manque les pannes **ordinaires** : une pompe India Mark en gestion communautaire qui tombe en panne ressemble, pour lui, à toutes celles qui fonctionnent. Les variables de l'inventaire ne contiennent rien sur l'état réel de la pompe (date du dernier entretien, pièces disponibles, fréquentation). C'est une limite des **données**, pas du modèle : aucun algorithme ne la corrigera. Le rapport doit la dire, et suggérer quelles informations collecter.

## Ce que le modèle a appris

**Les coefficients.** Les plus grands coefficients de la régression logistique (entraînée sur tout l'inventaire) concernent… des chefferies : $-1{,}75$ pour Badjia, $+1{,}04$ pour Bombali Sebora. Le modèle a mémorisé des chefferies, ce qui ne sert à rien dans une chefferie nouvelle. Viennent ensuite des installateurs (WHH, JICA, Inter Aide, autour de $-1{,}5$) et des technologies.

**La permutation**, sur un pli par chefferie (3 551 points de chefferies non vues), mesure la perte de PR-AUC quand on mélange chaque variable :

- la source d'eau ($0{,}105$), le gestionnaire ($0{,}077$), la technologie ($0{,}032$), l'installateur ($0{,}026$) et la population alentour ($0{,}024$) comptent le plus ;
- la chefferie ne compte pas du tout ($0{,}000$) : dans une chefferie nouvelle, sa modalité est inconnue ;
- mélanger **ensemble** les cinq variables de position (latitude, longitude, région, district, chefferie) **améliore** la PR-AUC de 0,010 : ces variables nuisent au modèle dans des chefferies nouvelles.

**La dépendance partielle** de l'année d'installation est faible : 29,6 % de panne prédite en moyenne pour un point de 1990, 25,4 % pour un point de 2016. L'âge compte peu une fois connus la technologie et le gestionnaire.

## Améliorer à partir de l'analyse

L'interprétation suggère une amélioration : retirer la latitude, la longitude et la chefferie, qui servent à mémoriser. La semaine 22 (exercice 3 du cours 3) l'a vérifié par chefferie : la PR-AUC de la logistique passe de 0,409 à 0,421, celle du boosting de 0,407 à 0,432. L'écart entre les deux modèles sans position (0,011 en moyenne) n'est pas net : il change de signe d'un pli à l'autre ($t \approx 1{,}1$ sur 5 plis). On garde donc la **régression logistique sans variables de position** : plus simple, aussi bonne, et lisible.

Ses coefficients ont maintenant un sens qu'on peut discuter : $+0{,}81$ pour « sans gestionnaire » et $-0{,}56$ pour « opérateur privé » (par rapport à la gestion communautaire), $+0{,}78$ pour les pompes non précisées, $-0{,}71$ pour les PB Mark II, $-0{,}99$ pour le réseau d'eau courante. Ce sont des **associations** (semaine 21) : elles orientent les visites, elles ne prouvent pas qu'un opérateur privé ferait baisser les pannes.

Sur les 20 % de points visités, ce modèle trouve 34,4 % des pannes, avec 46,8 % de visites utiles.

![Deux graphiques. À gauche, pour chacun des 14 districts, la part des points visités quand on visite les 20 % de points les plus à risque du pays : de 4 % à Tonkolili à 49 % à Kambia. À droite, la part des pannes trouvées dans chaque district, avec deux barres : visites réparties au niveau du pays, de 12 % à 64 % selon le district ; visites réparties à raison de 20 % par district, entre 22 % et 41 %.](images/equite-districts.svg 'Classer les points à l’échelle du pays concentre les visites sur quelques districts ; répartir le budget par district équilibre les résultats, au prix d’un peu moins de pannes trouvées au total.')

## Une question d'équité

Le modèle final concentre encore les visites : 48,8 % des points de Kambia, 47,3 % de Koinadugu et 45,3 % de Bo sont visités, contre 3,8 % de Tonkolili et 6,6 % de Kono. Une autre règle de décision est possible : visiter **20 % des points de chaque district**, en suivant le score du modèle à l'intérieur de chacun. Elle trouve 31,0 % des pannes au total (contre 34,4 %), avec 42,2 % de visites utiles (contre 46,8 %), mais aucun district ne descend sous 21,7 % de pannes trouvées, alors qu'avec la règle nationale, Tonkolili tombait à 12,0 %.

Laquelle choisir ? Ce n'est pas une question technique : c'est un **arbitrage entre efficacité et équité territoriale**, qui revient au ministère. Le travail de l'analyste est de le rendre visible, chiffres à l'appui, dans le rapport.

## Association ou effet : un cas où l'on connaît la réponse

Avec des données réelles, on ne connaît jamais l'effet causal ; on ne peut donc pas vérifier si une méthode le retrouve. D'où l'intérêt d'un jeu de données **SYNTHÉTIQUE**, fabriqué avec un effet connu. Celui-ci simule 6 000 ménages sénégalais, avec des ordres de grandeur proches de l'enquête EDS-Continue 2023 de l'ANSD : 18,2 % d'enfants en retard de croissance (21,9 % en milieu rural, 13,5 % en ville), 84,6 % de ménages avec une source d'eau améliorée, 8,4 personnes par ménage en moyenne. **Aucune de ces lignes n'est un vrai ménage.**

On l'a construit ainsi : la **richesse** du ménage augmente l'accès à l'eau améliorée **et** diminue le retard de croissance ; l'eau améliorée réduit elle-même le risque, d'un effet vrai de **3,6 points** de pourcentage.

```python
import numpy as np
import pandas as pd

def generer(n=6000, graine=23):
    """Jeu SYNTHÉTIQUE : ménages simulés, calibrés sur des ordres de grandeur de l'EDS-Continue 2023."""
    rng = np.random.default_rng(graine)
    rural = rng.random(n) < 0.55
    richesse = rng.normal(np.where(rural, -0.5, 0.6), 1.0)
    eau = rng.random(n) < 1 / (1 + np.exp(-(2.4 + 1.3 * richesse)))
    taille = np.clip(np.round(rng.normal(8.4, 3, n)), 1, 30)
    logit = -1.55 - 0.55 * richesse + 0.10 * rural - 0.25 * eau + 0.03 * (taille - 8.4)
    retard = rng.random(n) < 1 / (1 + np.exp(-logit))
    return pd.DataFrame({"rural": rural.astype(int), "richesse": richesse.round(2),
                         "eau_amelioree": eau.astype(int), "taille_menage": taille.astype(int),
                         "retard_croissance": retard.astype(int)})
```

Trois façons d'estimer l'effet de l'eau améliorée :

| Méthode                                                | Effet estimé |
| ------------------------------------------------------ | ------------ |
| Comparaison brute (15,7 % contre 31,7 %)               | −16,0 points |
| Logistique avec milieu et taille, **sans** la richesse | −13,9 points |
| Logistique avec la richesse, puis standardisation      | −4,0 points  |
| Effet vrai (connu par construction)                    | −3,6 points  |

La comparaison brute quadruple l'effet : les ménages sans eau améliorée sont aussi beaucoup plus pauvres (richesse moyenne −1,15 contre +0,16), et la pauvreté explique l'essentiel de l'écart. Ajuster sur le milieu et la taille ne change presque rien ; seul l'ajustement sur le **facteur de confusion** (la richesse) ramène l'estimation près de la vérité, avec un intervalle bootstrap à 95 % de $[-6{,}7 ; -1{,}6]$ points qui contient l'effet vrai.

La « standardisation » consiste à prédire le risque de chaque ménage deux fois, une fois avec `eau_amelioree = 1`, une fois avec `0`, puis à comparer les moyennes (semaine 21). Elle n'est juste que si **tous** les facteurs de confusion sont mesurés ; c'est une hypothèse, jamais une certitude. Dans de vraies données, la richesse serait mesurée imparfaitement, et d'autres facteurs (l'éducation de la mère, l'accès aux soins) manqueraient.

Retour au projet : le coefficient « sans gestionnaire » ressemble à la comparaison brute. Il mêle l'effet éventuel de la gestion et tout ce qui l'accompagne.

> **À vous (1).** Un responsable demande : « Le modèle dit que les points sans gestionnaire tombent plus souvent en panne. Faut-il créer des comités de gestion partout ? » Que répondez-vous ?

> **À vous (2).** À Kailahun, la ROC-AUC du modèle vaut 0,511. Que conseillez-vous au service de ce district ?

## En Python

```python
import numpy as np
import pandas as pd
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.model_selection import StratifiedGroupKFold, cross_val_predict

# donnees, numeriques, categorielles, X, y : comme au cours 3 de la semaine 22
num_final = [c for c in numeriques if c not in ("lat_deg", "lon_deg")]
cat_final = [c for c in categorielles if c != "clean_adm3"]
# logistique_sans_position : le pipeline logistique de la semaine 22, construit sur num_final et cat_final
cv = StratifiedGroupKFold(5, shuffle=True, random_state=0)
score = cross_val_predict(logistique_sans_position, X[num_final + cat_final], y, cv=cv,
                          groups=donnees["clean_adm3"], method="predict_proba")[:, 1]

k = int(round(0.2 * len(y)))
visite = np.zeros(len(y), dtype=bool)
visite[np.argsort(-score, kind="stable")[:k]] = True
print(round(y[visite].sum() / y.sum(), 3), round(y[visite].mean(), 3))        # 0.344 0.468

par_district = (donnees.assign(score=score, visite=visite)
                .groupby("clean_adm2")
                .apply(lambda d: pd.Series({
                    "pannes": d["en_panne"].mean(),
                    "roc_auc": roc_auc_score(d["en_panne"], d["score"]),
                    "part_visitee": d["visite"].mean(),
                    "pannes_trouvees": d.loc[d["visite"], "en_panne"].sum() / d["en_panne"].sum(),
                })))
print(par_district.round(3).sort_values("part_visitee"))
```

## À retenir

- Analysez les erreurs par sous-groupes (districts, technologies, gestionnaires) : un score global cache des disparités.
- Décrivez les erreurs coûteuses : ici, le modèle trouve les pannes atypiques et manque les pannes ordinaires, faute d'information dans les données.
- Interprétez avec plusieurs outils, sur des données non vues ; une variable qui sert à mémoriser se repère et se retire.
- Les associations apprises orientent une décision ; elles ne disent pas l'effet d'une politique. Sur un jeu synthétique à effet connu, la comparaison brute quadruple l'effet ; seul l'ajustement sur le facteur de confusion s'en approche.
- La façon de transformer les scores en décisions pose des questions d'équité, que le rapport doit rendre visibles.

## Réponses

**Questions de rappel.**

1. On mélange les valeurs de la variable sur des données d'évaluation, on mesure la dégradation du score, on répète et on moyenne. Sur des données non vues, parce qu'on veut savoir ce que la variable apporte à la généralisation ; sur l'entraînement, on mesurerait aussi ce qu'elle apporte à la mémorisation.
2. La variation du logarithme de la cote (log-odds) quand la variable augmente d'un écart-type, les autres variables restant fixes. Ce n'est pas un effet causal.
3. La régression logistique, en validation par chefferie : les trois modèles y faisaient jeu égal (PR-AUC autour de 0,41), et la logistique est la plus simple et la plus lisible.

**À vous (1).** Pas sur cette base. L'association peut avoir d'autres causes : un point abandonné perd son comité **parce qu'**il est en panne, ou les points sans comité sont plus isolés, plus anciens, moins suivis. Le modèle sert à choisir où chercher les pannes, pas à évaluer une politique. Pour savoir si les comités réduisent les pannes, il faudrait une expérience (créer des comités dans des villages tirés au sort) ou une étude causale bien conçue (semaine 21).

**À vous (2).** Dans ce district, le modèle ne classe pas mieux que le hasard : il ne faut pas s'en servir pour choisir les points à l'intérieur de Kailahun. On peut visiter au hasard (ou selon les connaissances des équipes locales), et l'on signale dans le rapport que le modèle n'y est pas utile. C'est aussi une piste : qu'est-ce qui distingue Kailahun (données manquantes, autre type de pannes) ? Une analyse plus fine, ou de nouvelles données, pourrait le dire.
