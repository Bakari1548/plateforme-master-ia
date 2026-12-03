## Exercice 1 — groupby et merge à la main

Voici deux tables :

| commande | client_id | montant |
| -------- | --------- | ------- |
| 1        | 10        | 3000    |
| 2        | 20        | 1500    |
| 3        | 10        | 5000    |
| 4        | 30        | 2500    |

| client_id | ville |
| --------- | ----- |
| 10        | Dakar |
| 20        | Thiès |
| 30        | Dakar |

1. Que donne `commandes.groupby("client_id")["montant"].sum()` ?
2. Après `t = pd.merge(commandes, clients, on="client_id")`, que donne `t.groupby("ville")["montant"].mean()` ?

### Correction

1. Client 10 : $3000 + 5000 = 8000$ ; client 20 : $1500$ ; client 30 : $2500$.
2. La jointure ajoute la ville à chaque commande. Dakar regroupe les commandes 1, 3 et 4 : $(3000 + 5000 + 2500) / 3 = 3500$. Thiès n'a que la commande 2 : $1500$.

Le résultat dépend de ce qu'on regroupe : la moyenne **par commande** à Dakar (3 500) n'est pas la moyenne **par client** à Dakar, qui serait $(8000 + 2500) / 2 = 5250$. Avant de calculer une moyenne, demandez-vous toujours « une moyenne de quoi ? ».
