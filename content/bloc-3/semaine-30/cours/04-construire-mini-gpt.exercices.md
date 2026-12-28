## Exercice 1 — Préparer les données (guidé)

On entraîne un mini-GPT par caractères sur le texte « le mil de Kaolack ».

1. Construisez le vocabulaire (les caractères distincts, triés). Combien y en a-t-il ?
2. Avec un contexte de 4, écrivez le premier exemple d'entrée et sa cible.
3. Combien de prédictions le modèle fait-il pour cet exemple ? Pourquoi peut-on les calculer toutes en une seule passe ?

### Correction

1. Les caractères sont : espace, K, a, c, d, e, i, k, l, m, o. Il y en a 11 (« K » majuscule et « k » minuscule sont deux symboles différents).
2. Entrée : « le m » ; cible : « e mi » (le même extrait décalé d'un caractère).
3. Quatre : après « l », prédire « e » ; après « le », prédire l'espace ; après « le », prédire « m » ; après « le m », prédire « i ». Le masque causal empêche chaque position de voir les suivantes : les quatre prédictions sont indépendantes de la réponse, et on les calcule en parallèle.

## Exercice 2 — Températures (à compléter)

Le modèle donne les scores $(2{,}0 ;\ 1{,}0 ;\ 0{,}0)$ pour trois caractères possibles.

```python
import torch

scores = torch.tensor([2.0, 1.0, 0.0])
for temperature in [0.5, 1.0, 2.0]:
    print(temperature, (scores / ...).softmax(0))
```

1. Complétez et calculez les probabilités pour les trois températures.
2. Laquelle donne le texte le plus varié ? le plus prévisible ?
3. Quelle température reproduit exactement les probabilités du modèle ?

### Correction

1. `temperature`. Avec 0,5 : $(0{,}87 ;\ 0{,}12 ;\ 0{,}02)$ ; avec 1 : $(0{,}67 ;\ 0{,}24 ;\ 0{,}09)$ ; avec 2 : $(0{,}51 ;\ 0{,}31 ;\ 0{,}19)$.
2. La température 2 (probabilités plus égales) donne le plus de variété ; 0,5 le plus prévisible.
3. La température 1.

## Exercice 3 — Un mini-GPT en wolof (libre)

Vous disposez d'un corpus de textes en wolof sous licence libre (par exemple des articles de Wikipédia en wolof).

1. Entraînez le mini-GPT du cours sur ce corpus, en gardant à part 10 % du texte pour la validation (des articles entiers).
2. Comparez son entropie croisée de validation aux références unigramme et bigramme.
3. Générez quelques textes. Que pouvez-vous en dire, et que ne pouvez-vous pas en dire si vous ne parlez pas wolof ?

### Correction

1. et 2. À mesurer. Découpez par articles (pas au hasard dans le texte) pour éviter que des passages presque identiques soient des deux côtés. Attendu : comme sur nos cours, le mini-GPT passe nettement sous le bigramme, d'autant plus que le corpus est grand ; avec un petit corpus, l'écart entre entraînement et validation se creuse vite.
2. Vous pouvez vérifier des régularités de forme (caractères propres au wolof comme « ñ », « ë », « à », longueur des mots, ponctuation). Mais juger si les mots existent et si les phrases ont un sens demande un locuteur : faites relire quelques textes par quelqu'un qui parle wolof, et ne présentez pas le modèle comme « parlant wolof ».
