# Explorer des données avec pandas

Durée : 75 min

## Objectifs du cours

- Charger une table et en faire le tour en quelques commandes.
- Sélectionner, créer des colonnes, regrouper et joindre des tables.
- Repérer et traiter les valeurs manquantes sans fausser l'analyse.

NumPy manipule des nombres ; **pandas** manipule des **tables** avec des colonnes nommées, de types différents, et des valeurs manquantes : exactement la forme des données réelles.

## DataFrame et Series

Un `DataFrame` est une table ; chacune de ses colonnes est une `Series`.

```python
import pandas as pd

df = pd.read_csv("ventes.csv")    # aussi : pd.read_excel, pd.read_json…
df.head()        # les 5 premières lignes
df.shape         # (nombre de lignes, nombre de colonnes)
df.info()        # type de chaque colonne et nombre de valeurs non manquantes
df.describe()    # moyenne, écart-type, minimum, quartiles, maximum des colonnes numériques
```

## Sélectionner

```python
df["ville"]                         # une colonne (une Series)
df[["ville", "montant"]]            # plusieurs colonnes (un DataFrame)
df[df["montant"] > 1000]            # les lignes qui vérifient une condition
df.loc[df["ville"] == "Dakar", "montant"]   # lignes ET colonnes par leur nom
df.iloc[0:3, 1]                     # lignes ET colonnes par leur position
```

## Créer une colonne et regrouper

```python
df["montant_ttc"] = df["montant"] * 1.18          # calcul vectorisé, comme en NumPy
df.groupby("ville")["montant"].mean()            # montant moyen par ville
df.groupby("ville").agg(total=("montant", "sum"),
                        nombre=("montant", "count"))
```

`groupby` suit toujours le même schéma : **découper** la table en groupes, **appliquer** un calcul à chaque groupe, **combiner** les résultats.

## Joindre deux tables

```python
clients = pd.DataFrame({"client_id": [1, 2, 3], "nom": ["Awa", "Moussa", "Fatou"]})
commandes = pd.DataFrame({"client_id": [1, 1, 3], "montant": [500, 200, 800]})
pd.merge(commandes, clients, on="client_id", how="left")
#    client_id  montant    nom
# 0          1      500    Awa
# 1          1      200    Awa
# 2          3      800  Fatou
```

`how` choisit les lignes gardées : `"inner"` (présentes des deux côtés), `"left"` (toutes celles de gauche), `"right"`, `"outer"` (toutes).

## Valeurs manquantes

Les données réelles ont des trous, notés `NaN` (« Not a Number ») :

```python
df.isna().sum()                          # nombre de valeurs manquantes par colonne
df.dropna(subset=["montant"])            # retire les lignes sans montant
df["ville"] = df["ville"].fillna("Inconnue")
df["age"] = df["age"].fillna(df["age"].median())   # remplace par la médiane
```

Ne supprimez pas les lignes incomplètes à l'aveugle : regardez d'abord **combien** il en manque et **pourquoi**. Retirer 40 % des données peut fausser toute l'analyse.

> **Piège classique.** Écrire `df[df["montant"] > 0]["note"] = 5` ne modifie pas `df` : la première sélection crée une table temporaire, et c'est elle qui est modifiée (pandas affiche un avertissement). Écrivez plutôt `df.loc[df["montant"] > 0, "note"] = 5`.

## À retenir

- `head`, `info`, `describe` pour découvrir une table.
- `loc` pour sélectionner et modifier par nom, `iloc` par position.
- `groupby` découpe, applique, combine ; `merge` joint deux tables selon une clé, `how` choisit les lignes gardées.
- `isna`, `fillna`, `dropna` pour les valeurs manquantes : regardez combien il en manque et pourquoi avant d'agir.
