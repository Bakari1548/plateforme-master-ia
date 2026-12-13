## Exercice 1 — Le paradoxe de Simpson (guidé)

Une étude célèbre (Charig et al., 1986) a comparé deux traitements des calculs rénaux. Voici les succès :

| Calculs | Traitement A | Traitement B |
| ------- | ------------ | ------------ |
| petits  | 81 sur 87    | 234 sur 270  |
| gros    | 192 sur 263  | 55 sur 80    |
| total   | 273 sur 350  | 289 sur 350  |

1. Calculez le taux de succès de chaque traitement, pour les petits calculs, pour les gros, puis au total.
2. Quel traitement semble meilleur au total ? Et dans chaque groupe ? Comment est-ce possible ?
3. Quelle variable joue le rôle de facteur de confusion ? Quel traitement recommanderiez-vous ?

### Correction

1. Petits calculs : A 93,1 %, B 86,7 %. Gros calculs : A 73,0 %, B 68,8 %. Total : A 78,0 %, B 82,6 %.
2. Au total, B semble meilleur ; mais A est meilleur **dans chaque groupe**. C'est le paradoxe de Simpson. Il vient de la répartition des patients : A a surtout traité des gros calculs (263 sur 350), plus difficiles, et B surtout des petits (270 sur 350). Le total compare des patients différents.
3. La taille du calcul : elle influence à la fois le choix du traitement (les médecins réservaient A aux cas difficiles) et le succès. À taille égale, A fait mieux : c'est la comparaison pertinente, et A est le traitement à recommander, sous réserve qu'aucun autre facteur de confusion ne joue. Un modèle prédictif entraîné sur le traitement seul conclurait l'inverse.

## Exercice 2 — L'interaction de l'étage et de l'ascenseur (à compléter)

Dans la simulation, au-delà du 3ᵉ étage, le loyer gagne 6 % avec ascenseur et perd 12 % sans. Vérifions si le modèle réglé l'a appris, avec une dépendance partielle à deux variables.

1. Complétez le code : pour chaque valeur de l'ascenseur (0, 1) et chaque étage (0, 2, 3, 4, 6, 8), fixez ces deux variables pour toutes les annonces d'entraînement et calculez le loyer prédit moyen.

```python
for ascenseur in [0, 1]:
    copie = X_tr.copy()
    copie["ascenseur"] = ascenseur
    moyennes = []
    for etage in [0, 2, 3, 4, 6, 8]:
        copie["etage"] = ...
        moyennes.append(round(modele.predict(...).mean(), -3))
    print(ascenseur, moyennes)
```

2. Comparez l'évolution du loyer prédit entre le 3ᵉ et le 4ᵉ étage, avec et sans ascenseur. Le modèle a-t-il retrouvé l'effet simulé ?
3. Pourquoi une courbe de dépendance partielle de l'étage seul aurait-elle masqué cet effet ?

### Correction

1. `copie["etage"] = etage` et `modele.predict(copie)`.

| Étage          | 0       | 2       | 3       | 4       | 6       | 8       |
| -------------- | ------- | ------- | ------- | ------- | ------- | ------- |
| sans ascenseur | 154 000 | 152 000 | 153 000 | 138 000 | 137 000 | 139 000 |
| avec ascenseur | 156 000 | 154 000 | 154 000 | 159 000 | 159 000 | 161 000 |

2. Sans ascenseur, le loyer prédit chute de 153 000 à 138 000 FCFA entre le 3ᵉ et le 4ᵉ étage (environ $-10$ %) ; avec ascenseur, il monte de 154 000 à 159 000 (environ $+3$ %). Le modèle a retrouvé le seuil et le sens de l'effet, un peu atténué, ce qui est normal avec seulement 250 annonces environ au-dessus du 3ᵉ étage sans ascenseur dans l'entraînement.
3. La courbe de l'étage seul fait la moyenne sur les annonces avec et sans ascenseur : la hausse des unes et la baisse des autres se compensent en partie, et l'on conclurait à tort que l'étage compte peu. Quand deux variables interagissent, il faut les examiner ensemble (dépendance partielle à deux variables, ou courbes ICE colorées selon la seconde variable).

## Exercice 3 — Le gardien, encore (libre)

On reprend la variable « gardien » du cours : plus fréquente dans les quartiers chers, sans aucun effet sur le loyer.

```python
rng = np.random.default_rng(3)
richesse = np.log(annonces.groupby("quartier")["loyer"].transform("median"))
z = (richesse - richesse.mean()) / richesse.std()
annonces["gardien"] = (rng.random(len(annonces)) < 1 / (1 + np.exp(-(-0.8 + 1.5 * z)))).astype(int)
```

1. Entraînez le gradient boosting réglé avec le gardien en plus des autres variables (quartier compris). Mesurez son importance par permutation.
2. Recommencez **sans** la variable quartier. Que deviennent l'erreur de test et l'importance du gardien ?
3. Lequel des deux modèles a « raison » à propos du gardien ? Le second est-il un mauvais modèle ?

### Correction

1. Avec le quartier, l'erreur de test vaut 24 678 FCFA et l'importance du gardien est nulle ($-82$ FCFA, du bruit) : le modèle n'en a pas besoin, car le quartier porte déjà toute l'information.
2. Sans le quartier, l'erreur monte à 33 775 FCFA, et le gardien devient la troisième variable la plus importante (7 290 FCFA), derrière la surface (27 668) et la distance à la mer (14 182), qui sert elle aussi de substitut au quartier.
3. Les deux modèles décrivent correctement les **associations** qu'ils voient. Le second n'est pas « faux » : sans le quartier, le gardien est bel et bien un bon indice du niveau du quartier, et il aide à prédire. Il serait faux de lire son importance comme un effet causal. Le premier modèle donne une meilleure intuition causale seulement parce qu'il contient le facteur de confusion ; en général, on ne sait pas si l'on a mesuré tous les facteurs de confusion.
