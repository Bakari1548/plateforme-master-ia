Seuil : 70

## Question 1

Type : choix unique
Thème : Tenseurs et GPU
Difficulté : facile

Quel est le type d'un tenseur créé par `torch.tensor(np.arange(3.0))` ?

- [ ] torch.float32
- [x] torch.float64
- [ ] torch.int64
- [ ] torch.float16

### Explication

Un tableau NumPy de flottants est en float64 par défaut, et `torch.tensor` conserve ce type. Il faut convertir explicitement en float32 pour un réseau.

## Question 2

Type : vrai ou faux
Thème : Tenseurs et GPU
Difficulté : facile
Réponse : vrai

Si `t = torch.from_numpy(a)`, modifier le tableau `a` modifie aussi le tenseur `t`.

### Explication

`from_numpy` partage la mémoire avec le tableau NumPy ; `torch.tensor(a)`, au contraire, fait une copie.

## Question 3

Type : choix unique
Thème : Tenseurs et GPU
Difficulté : moyen

Un modèle est sur le GPU et un lot de données sur le processeur. Que se passe-t-il quand on appelle `modele(lot)` ?

- [ ] PyTorch déplace automatiquement le lot sur le GPU.
- [x] Une erreur : tous les tenseurs doivent être sur le même appareil.
- [ ] Le calcul se fait sur le processeur, plus lentement.
- [ ] Le résultat est faux, sans message.

### Explication

PyTorch ne déplace rien implicitement : il faut écrire `lot.to(appareil)`.

## Question 4

Type : choix multiples
Thème : Tenseurs et GPU
Difficulté : moyen

Pourquoi entraîne-t-on les réseaux en float32 plutôt qu'en float64 ?

- [x] Deux fois moins de mémoire.
- [x] Des calculs bien plus rapides sur GPU.
- [x] Une précision suffisante pour l'apprentissage.
- [ ] Parce que les GPU ne savent pas calculer en float64.

### Explication

Le float32 divise la mémoire par deux et va beaucoup plus vite sur GPU, avec environ 7 chiffres significatifs, largement assez. Les GPU savent calculer en float64, mais souvent beaucoup plus lentement.

## Question 5

Type : numérique
Thème : Autograd
Difficulté : facile
Réponse : 27

Avec `x = torch.tensor(3.0, requires_grad=True)`, `y = x ** 3`, puis `y.backward()`, que vaut `x.grad` ?

### Explication

$\frac{d}{dx}x^3 = 3x^2 = 27$ en $x = 3$.

## Question 6

Type : numérique
Thème : Autograd
Difficulté : moyen
Réponse : 12

On exécute deux fois `(x ** 2).backward()` avec `x = torch.tensor(3.0, requires_grad=True)`, sans remettre les gradients à zéro. Que vaut `x.grad` ?

### Explication

Chaque appel ajoute $2x = 6$ : les gradients s'accumulent, `x.grad` vaut 12. Il faut les remettre à zéro avant chaque pas.

## Question 7

Type : choix unique
Thème : Autograd
Difficulté : moyen

À quoi sert `with torch.no_grad():` pendant l'évaluation ?

- [ ] À geler définitivement les poids du modèle.
- [x] À ne pas enregistrer le graphe de calcul : moins de mémoire, plus de vitesse.
- [ ] À désactiver le dropout.
- [ ] À remettre les gradients à zéro.

### Explication

Sans gradient à calculer, enregistrer le graphe est inutile. Le dropout, lui, dépend de `modele.eval()`.

## Question 8

Type : vrai ou faux
Thème : Autograd
Difficulté : moyen
Réponse : faux

Autograd calcule les gradients par différences finies, ce qui explique de petites erreurs d'approximation.

### Explication

Autograd applique la règle de la chaîne sur le graphe des opérations : les gradients sont exacts, aux arrondis près, comme la rétropropagation écrite à la main.

## Question 9

Type : numérique
Thème : nn.Module et optimiseurs
Difficulté : facile
Réponse : 5699

Combien de paramètres a `nn.Sequential(nn.Linear(20, 64), nn.ReLU(), nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 3))` ?

### Explication

$20 \times 64 + 64 + 64 \times 64 + 64 + 64 \times 3 + 3 = 1\,344 + 4\,160 + 195 = 5\,699$.

## Question 10

Type : choix unique
Thème : nn.Module et optimiseurs
Difficulté : moyen

Quelle est la forme du poids de `nn.Linear(64, 32)` ?

- [ ] (64, 32)
- [x] (32, 64)
- [ ] (64,)
- [ ] (32,)

### Explication

PyTorch range les poids sous la forme (sorties, entrées) et calcule $xW^\top + b$.

## Question 11

Type : choix unique
Thème : nn.Module et optimiseurs
Difficulté : moyen

Dans quel ordre écrit-on le pas d'entraînement ?

- [x] zero_grad, propagation avant, perte, backward, step
- [ ] propagation avant, perte, step, backward, zero_grad
- [ ] backward, zero_grad, propagation avant, perte, step
- [ ] propagation avant, backward, perte, step, zero_grad

### Explication

On efface les anciens gradients, on calcule la perte, on rétropropage, puis l'optimiseur met à jour les paramètres.

## Question 12

Type : choix multiples
Thème : nn.Module et optimiseurs
Difficulté : difficile

On termine un modèle par `nn.Softmax(dim=1)` et l'on utilise `nn.CrossEntropyLoss()`. Quelles affirmations sont justes ?

- [x] La perte applique une seconde softmax sur des probabilités.
- [x] Le modèle apprend en général moins bien.
- [ ] C'est la façon recommandée d'obtenir des probabilités.
- [x] Il faut retirer la softmax du modèle et l'appliquer à part en prédiction.

### Explication

`CrossEntropyLoss` attend des logits et contient déjà la log-softmax. La softmax s'applique à part, quand on veut des probabilités.

## Question 13

Type : numérique
Thème : Dataset, DataLoader et boucle d’entraînement
Difficulté : facile
Réponse : 40

Combien de lots par époque produit un `DataLoader` de 1 257 exemples avec `batch_size=32` (sans `drop_last`) ?

### Explication

$1\,257 = 39 \times 32 + 9$ : 39 lots complets et un dernier lot de 9 exemples, soit 40 lots.

## Question 14

Type : choix multiples
Thème : Dataset, DataLoader et boucle d’entraînement
Difficulté : moyen

Que faut-il faire avant d'évaluer un modèle sur la validation ?

- [x] Appeler `modele.eval()`.
- [x] Entourer le calcul de `with torch.no_grad():`.
- [ ] Mélanger la validation avec `shuffle=True`.
- [ ] Appeler `optimiseur.step()`.

### Explication

`eval()` met le dropout et la normalisation par lots en mode évaluation ; `no_grad()` évite de construire un graphe. Mélanger la validation est inutile, et l'on ne met pas les poids à jour pendant l'évaluation.

## Question 15

Type : choix unique
Thème : Dataset, DataLoader et boucle d’entraînement
Difficulté : difficile

La perte de validation est minimale à l'époque 23 puis remonte, alors que la perte d'entraînement continue de baisser jusqu'à l'époque 50. Quel modèle garder, et où mesurer sa performance finale ?

- [ ] Celui de l'époque 50, mesuré sur la validation.
- [x] Celui de l'époque 23, mesuré une seule fois sur le test.
- [ ] Celui de l'époque 23, mesuré sur la validation.
- [ ] Celui de l'époque 50, mesuré sur l'entraînement.

### Explication

Après l'époque 23, le modèle surapprend. On garde le modèle de la meilleure perte de validation (arrêt précoce) ; la validation ayant servi à choisir, sa performance est optimiste : on mesure le test, une fois.
