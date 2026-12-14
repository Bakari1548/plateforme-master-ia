## TP — Un réseau de neurones en NumPy, de zéro

**Objectif :** écrire vous-même, dans un module `mlp.py`, un perceptron multicouche complet (initialisation, propagation avant, rétropropagation, entraînement), vérifier ses gradients, l'entraîner sur les chiffres manuscrits et le comparer honnêtement à une régression logistique. Ce module servira de référence la semaine prochaine, quand vous referez tout en PyTorch.

On suit la méthode **PRIMM** : **P**rédire, **R**un (exécuter), **I**nvestiguer, **M**odifier, **M**ake (créer). Avant chaque exécution, écrivez votre prédiction dans le notebook.

### Étapes

1. **Prédire.** Avant tout code, écrivez : le nombre de paramètres du réseau $64 \to 32 \to 10$ ; la perte initiale attendue ; l'exactitude que vous espérez après 30 époques, comparée à celle d'une régression logistique.
2. **Exécuter.** Créez `mlp.py` avec les fonctions `initialiser`, `propagation_avant`, `perte`, `retropropagation` et `entrainer` des cours 3 et 4. Chargez les données (cours 1), calculez la perte initiale, puis entraînez 30 époques ($\eta = 0{,}1$, lots de 32, graine 0). Enregistrez à chaque époque la perte et l'exactitude, sur l'entraînement et sur le test.
3. **Investiguer : les gradients.** Écrivez `verifier_gradients` (cours 4, exercice 2) et appliquez-la sur 20 exemples. Puis introduisez trois erreurs, une à la fois : oublier la division par $n$ ; utiliser `Z1 >= 0` au lieu de `Z1 > 0` ; transposer `W2` dans le mauvais sens dans $\delta_H$. Pour chacune, prédisez si la vérification la détectera, puis vérifiez.
4. **Investiguer : les courbes.** Tracez les deux pertes et l'exactitude de test au fil des époques, avec la ligne horizontale de la régression logistique (`LogisticRegression(max_iter=5000)`). Repérez l'époque à partir de laquelle la perte de test cesse de baisser nettement.
5. **Modifier : le taux d'apprentissage.** Refaites l'entraînement avec $\eta \in \{0{,}001 ;\ 0{,}01 ;\ 0{,}1 ;\ 1 ;\ 5\}$. Prédisez d'abord le classement. Pour $\eta = 5$, comptez la part de neurones cachés morts (jamais actifs sur l'entraînement) à la fin.
6. **Modifier : l'activation et la largeur.** Remplacez ReLU par tanh puis par la sigmoïde (avec une initialisation de Xavier), puis essayez 8, 32 et 128 neurones cachés. Résumez dans un tableau l'exactitude de test après 30 époques.
7. **Créer : la comparaison honnête.** Répétez l'entraînement du réseau de base avec 5 graines différentes (initialisation et ordre des lots). Calculez la moyenne et l'écart-type de l'exactitude de test. Le réseau fait-il mieux que la régression logistique ?
8. **Créer : un exemple difficile.** Affichez les images de test mal classées par le réseau (au plus 12), avec la classe prédite et la probabilité. Les erreurs vous semblent-elles « raisonnables » ?

### Résultat attendu

- Le réseau a 2 410 paramètres ; la perte initiale vaut 2,298, proche de $\log 10 \approx 2{,}303$.
- La vérification des gradients donne une erreur relative maximale de l'ordre de $10^{-8}$ ($6{,}7 \times 10^{-9}$ avec la graine 1). Oublier la division par $n$ donne une erreur relative d'environ 0,9, immédiatement visible.
- Avec $\eta = 0{,}1$ : exactitude de test de 63,3 % après une époque, 91,9 % après 5, 94,8 % après 10, et 97,0 % après 30, pour une perte de test de 0,126 et une perte d'entraînement de 0,086. La régression logistique atteint aussi 97,0 %.
- Avec $\eta = 1$, le réseau atteint 97,8 % après 30 époques ; avec $\eta = 0{,}001$, seulement 37,6 % (perte encore à 2,11) ; avec $\eta = 5$, il reste au hasard (10 %) : les 32 neurones cachés sont morts.
- Avec la sigmoïde, l'apprentissage est nettement plus lent (82,2 % après 10 époques, contre 94,1 % pour ReLU dans le cours 2).
- Sur les graines 0 à 4, l'exactitude de test du réseau vaut en moyenne 96,6 % (écart-type 0,6 point), contre 97,0 % pour la régression logistique : sur ces petites images, le réseau n'apporte pas de gain.
