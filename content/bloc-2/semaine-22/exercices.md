## Exercice 1 — Série mélangée : la PR-AUC dépend de la rareté

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 15, 17 et 21.

Un même modèle de détection est appliqué dans deux régions. Dans la région A, 30 % des points sont en panne ; dans la région B, 5 %. Le modèle obtient une ROC-AUC de 0,75 dans les deux régions, et une PR-AUC de 0,52 en A et de 0,15 en B.

1. Quelle PR-AUC obtiendrait un classement au hasard dans chaque région ?
2. Le modèle est-il « trois fois moins bon » en B ? Comparez chaque PR-AUC à sa référence.
3. Pourquoi la ROC-AUC ne change-t-elle pas, alors que la PR-AUC change beaucoup ? Laquelle rapporteriez-vous au service de B ?

### Correction

1. La proportion de positifs : 0,30 en A, 0,05 en B.
2. Non. En A, le modèle fait $0{,}52 / 0{,}30 \approx 1{,}7$ fois mieux que le hasard ; en B, $0{,}15 / 0{,}05 = 3$ fois mieux. La PR-AUC se lit toujours à côté de la proportion de positifs.
3. La ROC-AUC compare les scores des positifs et des négatifs, sans tenir compte de leur nombre ; la précision, elle, dépend directement de la proportion de positifs : quand les pannes sont rares, chaque visite a moins de chances d'être utile. Pour le service de B, la précision et le rappel à son budget de visites, avec la référence du hasard, sont les nombres les plus parlants ; la PR-AUC les résume.

## Exercice 2 — Série mélangée : quels plis pour quel usage ?

Pour chaque situation, choisissez un schéma de validation croisée et justifiez-le en une phrase.

1. Prédire la réussite à un examen d'élèves de 40 écoles ; le modèle servira dans de nouvelles écoles.
2. Prédire la consommation électrique horaire d'une ville pour le lendemain.
3. Prédire la panne de points d'eau d'un inventaire dont on a déjà visité la moitié, au hasard, dans toutes les chefferies.
4. Détecter une maladie sur des images d'yeux, avec plusieurs images par patient.

### Correction

1. Une validation **par école** (`GroupKFold` ou `StratifiedGroupKFold`) : les élèves d'une même école se ressemblent, et le modèle servira sur des écoles nouvelles.
2. Une validation **temporelle** (`TimeSeriesSplit`) : apprendre sur le passé, tester sur la suite, jamais l'inverse.
3. Une validation **aléatoire** : les points restant à visiter sont mêlés à ceux déjà visités, dans les mêmes chefferies ; c'est exactement la situation qu'elle imite.
4. Une validation **par patient** : sinon, des images du même œil se retrouvent de part et d'autre, et le modèle reconnaît le patient plutôt que la maladie.

## Exercice 3 — Série mélangée : repérer les fuites

Un hôpital veut prédire, à la sortie d'un patient, s'il sera réhospitalisé dans les 30 jours. Pour chaque variable, dites si on peut l'utiliser.

1. L'âge et le diagnostic principal.
2. Le nombre d'hospitalisations dans l'année précédant le séjour.
3. Le nombre de consultations dans les 30 jours après la sortie.
4. Un champ « motif de réadmission », vide pour la plupart des patients.
5. La durée du séjour qui se termine.

### Correction

1. Oui : connus à la sortie.
2. Oui : c'est du passé, connu à la sortie (souvent l'une des meilleures variables).
3. Non : c'est de l'avenir par rapport au moment de la prédiction ; ces consultations peuvent d'ailleurs être liées à la réadmission.
4. Non : il n'est rempli **que** pour les patients réhospitalisés. C'est la même fuite par les valeurs manquantes que `pay_clean` (cours 2) : sa simple présence donne la réponse.
5. Oui : le séjour se termine au moment de la prédiction, sa durée est connue.

## Exercice 4 — Série mélangée : lire une calibration

En validation par chefferie, on range les points en cinq groupes de même taille selon la probabilité de panne prédite par la régression logistique. Pour chaque groupe :

| Groupe         | 1     | 2     | 3     | 4     | 5     |
| -------------- | ----- | ----- | ----- | ----- | ----- |
| Panne prédite  | 0,122 | 0,202 | 0,265 | 0,343 | 0,507 |
| Panne observée | 0,158 | 0,215 | 0,254 | 0,303 | 0,432 |

1. Le modèle classe-t-il bien les points ? Justifiez avec ce tableau.
2. Est-il bien calibré ? Où se trompe-t-il le plus ?
3. Un service utilise les probabilités pour estimer le nombre de points en panne dans les 3 600 points du groupe 5. Quelle estimation donne le modèle, et combien y en a-t-il en réalité ? Que proposer ?

### Correction

1. Oui : la part observée de pannes augmente d'un groupe à l'autre (de 15,8 % à 43,2 %) ; les points jugés les plus à risque le sont réellement.
2. Pas parfaitement : il sous-estime un peu le risque des points jugés sûrs (12,2 % prédits, 15,8 % observés) et surestime nettement celui des points jugés à risque (50,7 % prédits, 43,2 % observés). Dans des chefferies nouvelles, le modèle est trop confiant dans ses écarts à la moyenne.
3. Le modèle estime $0{,}507 \times 3\,600 \approx 1\,825$ pannes ; il y en a environ $0{,}432 \times 3\,600 \approx 1\,555$, soit 270 de moins. Pour le classement des visites, ce n'est pas grave ; pour estimer un nombre, on recalibre le modèle (calibration isotonique ou de Platt, `CalibratedClassifierCV`), qui réajuste les probabilités sur des données de validation, avec des plis **par chefferie** eux aussi.
