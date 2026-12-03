# Représenter les données et travailler proprement

Durée : 40 min

## Objectifs du cours

- Choisir le bon graphique selon la question posée.
- Tracer une courbe, un histogramme et un nuage de points lisibles.
- Rendre un notebook reproductible.

## Trois graphiques pour commencer

Un bon graphique révèle en une seconde ce qu'un tableau de chiffres cache. Trois graphiques couvrent la plupart des besoins :

| Question                                    | Graphique       |
| ------------------------------------------- | --------------- |
| Comment une valeur évolue-t-elle ?          | Courbe          |
| Comment les valeurs se répartissent-elles ? | Histogramme     |
| Deux variables sont-elles liées ?           | Nuage de points |

```python
import matplotlib.pyplot as plt
import seaborn as sns

fig, axes = plt.subplots(1, 3, figsize=(15, 4))

x = np.linspace(0, 10, 100)
axes[0].plot(x, np.sin(x))
axes[0].set(title="Courbe", xlabel="x", ylabel="sin(x)")

manchots = sns.load_dataset("penguins")   # un jeu de données d'exemple fourni par seaborn
sns.histplot(data=manchots, x="body_mass_g", ax=axes[1])
axes[1].set(title="Histogramme", xlabel="Masse (g)")

sns.scatterplot(data=manchots, x="flipper_length_mm", y="body_mass_g",
                hue="species", ax=axes[2])
axes[2].set(title="Nuage de points", xlabel="Nageoire (mm)", ylabel="Masse (g)")

plt.tight_layout()
plt.show()
```

Chaque graphique a un **titre** et des **axes nommés avec leur unité**. Seaborn s'appuie sur matplotlib et accepte directement un DataFrame ; `hue` colore les points selon une colonne.

## Travailler de façon reproductible

- Fixez la **graine** du hasard (`np.random.default_rng(42)`) : vos résultats seront les mêmes à chaque exécution.
- Avant de publier un notebook, faites **Exécuter tout** depuis le début : un notebook qui ne marche que dans un certain ordre de cellules est un piège pour vous-même dans trois mois.
- Notez les bibliothèques utilisées dans un fichier `requirements.txt` (`pip freeze > requirements.txt`).

## À retenir

- Courbe pour une évolution, histogramme pour une répartition, nuage de points pour une relation.
- Chaque graphique a un titre et des axes nommés avec leur unité.
- Graine du hasard fixée, « Exécuter tout » avant de publier, `requirements.txt` à jour.
