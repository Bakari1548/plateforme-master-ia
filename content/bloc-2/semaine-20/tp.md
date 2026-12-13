## TP — Segmenter les clients d'un service de paiement mobile

**Objectif :** sur les comptes simulés de 1 980 clients d'un service de paiement mobile au Sénégal, trouver des segments de clients sans étiquettes ; comparer les K-means, le clustering hiérarchique, un mélange gaussien et DBSCAN ; repérer des comptes atypiques ; résumer les données avec une ACP et les montrer sur une carte t-SNE.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-2/semaine-20.ipynb` dans votre dépôt.
2. **Les données.** Simulez les comptes avec ce code. Le profil réel de chaque client et la liste des comptes atypiques sont mis de côté dans `verite` : comme dans un vrai projet, vous ne les regarderez qu'à la fin, pour vérifier.

   ```python
   import numpy as np
   import pandas as pd

   rng = np.random.default_rng(7)
   # profil : (effectif, transactions par mois, montant moyen en FCFA,
   #           parts reçus / retraits / factures / crédit, ancienneté en mois, contacts)
   profils = {
       "commerçant": (500, 90, 8_000, (0.65, 0.15, 0.08, 0.07), 40, 120),
       "salarié": (700, 25, 30_000, (0.30, 0.25, 0.25, 0.15), 50, 40),
       "diaspora": (300, 6, 90_000, (0.80, 0.70, 0.08, 0.07), 30, 8),
       "occasionnel": (480, 4, 3_000, (0.25, 0.15, 0.05, 0.50), 18, 6),
   }
   blocs = []
   for nom, (n, tx, mt, parts, anc, ct) in profils.items():
       p = np.clip(np.array(parts) + rng.normal(0, 0.12, (n, 4)), 0, 1)
       blocs.append(pd.DataFrame({
           "transactions": rng.poisson(tx * rng.lognormal(0, 0.6, n)) + 1,
           "montant_moyen": np.round(mt * rng.lognormal(0, 0.7, n), -2),
           "part_recus": p[:, 0], "part_retraits": p[:, 1], "part_factures": p[:, 2], "part_credit": p[:, 3],
           "anciennete": np.clip(np.round(rng.gamma(3, anc / 3, n)), 1, 120),
           "contacts": rng.poisson(ct * rng.lognormal(0, 0.6, n)) + 1,
           "profil": nom,
       }))
   clients = pd.concat(blocs, ignore_index=True)

   # 20 comptes atypiques : des clients ordinaires dont une ou deux valeurs sont extrêmes
   idx = rng.choice(len(clients), 20, replace=False)
   for j, i in enumerate(idx):
       if j % 4 == 0:
           clients.loc[i, "transactions"] *= 25
       elif j % 4 == 1:
           clients.loc[i, "montant_moyen"] *= 40
       elif j % 4 == 2:
           clients.loc[i, ["anciennete", "contacts"]] = [1, 600]
       else:
           clients.loc[i, ["part_retraits", "part_credit", "part_factures"]] = [1.0, 0.0, 0.0]
           clients.loc[i, "transactions"] *= 12
   clients["atypique"] = 0
   clients.loc[idx, "atypique"] = 1
   parts = ["part_recus", "part_retraits", "part_factures", "part_credit"]
   clients[parts] = clients[parts].round(2)
   clients = clients.sample(frac=1, random_state=0).reset_index(drop=True)
   verite = clients.pop("profil"), clients.pop("atypique")   # à ne regarder qu'à la fin
   ```

   Affichez `clients.describe()`. Prédisez d'abord : pour quelles variables la moyenne sera-t-elle très supérieure à la médiane ? Pourquoi est-ce un problème pour des méthodes fondées sur des distances ?

3. **Préparer les données.** Remplacez `transactions`, `montant_moyen` et `contacts` par leur logarithme décimal, puis standardisez les huit variables. Prédisez l'effet de ce choix sur les groupes trouvés. Pour le vérifier, comparez à la fin l'indice de Rand ajusté des K-means ($K = 4$) avec et sans logarithme.
4. **Les K-means.** Pour $K$ de 2 à 7, calculez l'inertie et la silhouette moyenne. Prédisez la valeur de $K$ que désigneront les deux critères. Choisissez $K$, puis décrivez chaque groupe à partir de ses centres (en écarts-types) et donnez-lui un nom.
5. **D'autres méthodes.** Prédisez si le clustering hiérarchique (Ward, 4 groupes) et un mélange gaussien à 4 composantes complètes (`n_init=3`, `random_state=0`) trouveront les mêmes groupes que les K-means. Mesurez leur accord avec `adjusted_rand_score`. Calculez le BIC des mélanges de 2 à 7 composantes : quel $K$ désigne-t-il ? Combien de clients ont une responsabilité maximale inférieure à 0,9 ?
6. **Les comptes atypiques.** Prédisez combien des 1 % de clients de plus faible log-densité (selon le mélange à 4 composantes) sont de vrais comptes atypiques. Vérifiez avec `verite[1]`. Essayez ensuite DBSCAN (`min_samples=10`) avec $\varepsilon$ = 1,0, 1,2 et 1,5 : combien de groupes, combien de points de bruit, combien de vrais comptes atypiques parmi eux ?
7. **Résumer avec l'ACP.** Prédisez la part de variance des deux premières composantes. Mesurez-la et interprétez ces deux composantes à partir de leurs coefficients.
8. **Une carte.** Calculez une carte t-SNE (`random_state=0`) et la carte des deux premières composantes principales. Coloriez-les selon les groupes des K-means. Prédisez laquelle préserve le mieux les voisinages, puis mesurez leur fiabilité (`trustworthiness`, 10 voisins).
9. **Vérifier.** Comparez enfin vos groupes au profil réel (`pd.crosstab(verite[0], groupes)`). Quels clients sont mal regroupés, et pourquoi ? Publiez le notebook dans votre dépôt.

### Résultat attendu

- Les variables de comptage et de montant sont très asymétriques : 20 transactions par mois en médiane mais 45 en moyenne (jusqu'à 5 200), un montant médian de 15 600 FCFA pour une moyenne de 39 625 (jusqu'à 4,5 millions). En distance euclidienne, quelques valeurs extrêmes écraseraient tout le reste. Avec le logarithme, l'indice de Rand ajusté des K-means passe de 0,854 à **0,935**.
- Avec le logarithme, l'inertie vaut 11 000 pour $K = 2$, 7 763 pour 3, 5 774 pour 4, puis 5 199 pour 5 : le coude est en $K = 4$. La silhouette hésite : 0,389 pour 3 groupes, 0,382 pour 4. Les centres des 4 groupes se lisent bien : beaucoup de transactions et de contacts (des **commerçants**) ; peu de transactions mais une forte part de crédit téléphonique (des clients **occasionnels**) ; de gros montants reçus puis retirés (des familles qui reçoivent de l'argent de la **diaspora**) ; un profil moyen, avec des factures (des **salariés**). C'est le sens des groupes qui fait choisir $K = 4$.
- Le clustering de Ward obtient un ARI de 0,966 et le mélange gaussien 0,971 : les trois méthodes trouvent les mêmes segments. Le BIC est minimal pour **6** composantes, pas 4 : les variables ne sont pas vraiment gaussiennes (des parts bornées entre 0 et 1, des comptes atypiques), et le mélange ajoute des composantes pour décrire ces écarts. 36 clients ont une responsabilité maximale inférieure à 0,9.
- Les 1 % de clients de plus faible densité (20 comptes) contiennent **16** des 20 comptes atypiques ; les 2 % en contiennent 18. DBSCAN peine : avec $\varepsilon = 1{,}0$, il trouve 4 groupes mais classe 917 clients comme bruit ; avec 1,2, 3 groupes et 269 points de bruit (dont les 20 comptes atypiques, noyés parmi 249 clients ordinaires) ; avec 1,5, un seul groupe. Les segments ont des densités trop différentes pour un seul rayon.
- Les deux premières composantes principales expliquent 59,5 % de la variance (35,3 % et 24,2 %). La première oppose l'activité (transactions, contacts, ancienneté) à la part de crédit téléphonique ; la deuxième porte les retraits et les gros montants reçus : c'est l'axe de la diaspora.
- La carte t-SNE montre quatre groupes nets (fiabilité 0,982), la carte de l'ACP des groupes qui se touchent (0,852).
- Le tableau croisé confirme les segments. Les principales erreurs : 32 salariés très actifs rangés avec les commerçants par les K-means (11 seulement par le mélange gaussien), parce que les deux profils se chevauchent réellement.
