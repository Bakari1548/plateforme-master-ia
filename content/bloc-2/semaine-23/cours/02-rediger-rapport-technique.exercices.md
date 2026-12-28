## Exercice 1 — Réécrire des phrases de rapport (guidé)

Voici six phrases tirées de brouillons de rapports. Pour chacune, dites ce qui ne va pas et proposez une réécriture.

1. « Notre modèle atteint une PR-AUC de 0,4213. »
2. « La gestion communautaire entraîne davantage de pannes que la gestion privée. »
3. « Le modèle a une exactitude de 73 %, ce qui est très bon. »
4. « Le gradient boosting est meilleur que la régression logistique (0,432 contre 0,421). »
5. « Le modèle peut présenter des limites. »
6. « Figure 3 : part visitée en fonction du district. »

### Correction

1. Trop de décimales, pas de référence, pas d'incertitude. Réécriture : « Évalué sur des chefferies non vues, le modèle atteint une PR-AUC de 0,42 (de 0,38 à 0,46 selon le pli), contre 0,28 pour un classement au hasard. »
2. Une phrase causale tirée d'une association. Réécriture : « Les points en gestion communautaire sont plus souvent en panne que les points confiés à un opérateur privé (25,6 % contre 16,5 %). Cette différence peut tenir à d'autres facteurs (localisation, âge, technologie) ; elle ne permet pas de conclure qu'un changement de gestionnaire réduirait les pannes. »
3. L'exactitude est trompeuse avec 27 % de pannes : prédire « tout fonctionne » donne déjà 73 %. Réécriture avec la métrique de la décision : « En visitant 20 % des points, on trouve 34 % des pannes, contre 20 % au hasard. »
4. L'écart est plus petit que la variation d'un pli à l'autre ; les différences appariées changent de signe. Réécriture : « Le gradient boosting et la régression logistique font jeu égal (écart moyen de 0,011, de signe variable selon le pli) ; nous retenons la logistique, plus simple et plus lisible. »
5. Vague et inutile. Réécriture : « À Kailahun, le modèle ne classe pas mieux que le hasard (ROC-AUC 0,51) ; ses scores ne doivent pas servir à choisir les points de ce district. »
6. Un titre qui décrit les axes. Réécriture : « Figure 3 : la répartition nationale concentre les visites sur Kambia, Koinadugu et Bo. »

## Exercice 2 — Remplir la fiche de modèle (à compléter)

Complétez la fiche de modèle du projet des points d'eau, à partir des cours 1 de cette semaine et 3 de la semaine 22. Remplacez chaque `…`.

```markdown
FICHE DE MODÈLE — Risque de panne des points d'eau (Sierra Leone)

**Usage prévu**

- Ordonner les visites de … dans les districts où le modèle a été validé.
- Usage à éviter : … ; … .

**Données**

- Entraînement : inventaire du ministère des Ressources en eau, … , … points au statut connu,
  dont … % en panne. Source : WPdx sur HDX, licence … .
- Variables retirées pour fuite : … , … , … , … .
- Variables retirées parce qu'elles servent à mémoriser : … , … , … .

**Évaluation**

- Schéma : … (5 plis), qui imite … .
- Performance : PR-AUC … (hasard : …) ; en visitant 20 % des points, … % des pannes trouvées.
- Par district : ROC-AUC de … (Kailahun) à … (Bo).
- Tests externes : relevé Inter Aide, Bombali, 2020 : … ; relevé GOAL, Kenema, 2010 : … .

**Limites et précautions**

- …
- …
- …
```

### Correction

```markdown
FICHE DE MODÈLE — Risque de panne des points d'eau (Sierra Leone)

**Usage prévu**

- Ordonner les visites de diagnostic et de réparation dans les districts où le modèle a été validé.
- Usage à éviter : évaluer une politique (par exemple la création de comités de gestion) ;
  juger la performance d'un gestionnaire ou d'un installateur.

**Données**

- Entraînement : inventaire du ministère des Ressources en eau, 2016, 18 014 points au statut connu,
  dont 27,2 % en panne. Source : WPdx sur HDX, licence CC BY-SA.
- Variables retirées pour fuite : pay_clean, would_gain_access, subjective_quality, status_clean
  (ainsi que rehab_priority et les notes de terrain).
- Variables retirées parce qu'elles servent à mémoriser : lat_deg, lon_deg, clean_adm3.

**Évaluation**

- Schéma : validation par chefferie (StratifiedGroupKFold, 5 plis), qui imite le déploiement dans une zone nouvelle.
- Performance : PR-AUC 0,421 (hasard : 0,282) ; en visitant 20 % des points, 34,4 % des pannes trouvées.
- Par district : ROC-AUC de 0,51 (Kailahun) à 0,70 (Bo).
- Tests externes : relevé Inter Aide, Bombali, 2020 : le modèle reste utile (PR-AUC 0,55 pour 27 % de pannes ; 41 % des pannes trouvées en visitant 20 % des points).
  Relevé GOAL, Kenema, 2010 : pas mieux que le hasard (20 % des pannes trouvées).

**Limites et précautions**

- Trouve surtout les pannes atypiques ; manque les pompes ordinaires, faute de données d'entretien.
- Inutile à Kailahun ; à revalider avant tout usage sur un inventaire récent.
- Garder une part de visites au hasard pour continuer à mesurer, et choisir explicitement la règle de répartition (nationale ou par district).
```

Remarque : les ROC-AUC par district viennent du modèle **avec** variables de position (tableau du cours 1). Dans une vraie fiche, on les recalcule pour le modèle livré ; faites-le dans le TP.

## Exercice 3 — Le résumé de la variante sénégalaise (libre)

Si vous avez suivi la variante sénégalaise du projet (prix des denrées du Programme alimentaire mondial, licence CC BY-IGO), rédigez son résumé pour décideur en 200 mots au plus. Sinon, rédigez celui d'un projet imaginaire : prévoir, un mois à l'avance, quels marchés verront le prix du riz importé augmenter de plus de 5 %.

Contraintes : la question, un gain comparé à une référence, les conditions de mesure, deux limites précises, une recommandation. Aucun nom d'algorithme ni de métrique technique.

### Correction

Exemple pour le projet imaginaire (les chiffres sont fictifs, à remplacer par les vôtres) :

> **Anticiper les hausses du prix du riz importé sur les marchés du Sénégal** — Résumé
>
> Le Commissariat à la sécurité alimentaire souhaite savoir, un mois à l'avance, sur quels marchés le prix du riz importé risque d'augmenter de plus de 5 %, pour cibler ses contrôles et ses messages. Nous avons construit un modèle à partir des prix mensuels relevés par le Programme alimentaire mondial sur 67 marchés.
>
> **Résultat.** En surveillant chaque mois les 10 marchés jugés les plus à risque, on repère 2 hausses sur 5, contre 1 sur 7 en surveillant les marchés où le prix a le plus augmenté le mois précédent. Ce résultat est mesuré sur les années 2022 à 2025, que le modèle n'avait pas vues.
>
> **Limites.** Le modèle ne prévoit pas les chocs brusques (fermeture d'une frontière, hausse des cours mondiaux) ; il réagit avec un mois de retard. Les marchés peu suivis (moins de deux relevés par mois) sont mal prédits.
>
> **Recommandation.** L'utiliser comme liste de surveillance mensuelle, en complément des alertes sur les cours mondiaux, et le réévaluer chaque année.

Points à vérifier dans votre résumé : la référence est une règle simple qu'utiliserait un agent (pas seulement le hasard) ; les années d'évaluation sont postérieures aux années d'entraînement ; les limites disent quand ne pas faire confiance au modèle.
