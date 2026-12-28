"""Semaine 28 : l'expérience de transfert des cours (source MNIST, cible : chiffres 8 × 8 de scikit-learn), pour generer.py."""

import runpy
import tempfile
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from torch import nn

_s27 = runpy.run_path(str(Path(__file__).resolve().parent / "s27_outils.py"))
Xtr_t, ytr_t, entrainer, cnn = _s27["Xtr_t"], _s27["ytr_t"], _s27["entrainer"], _s27["cnn"]
torch.set_num_threads(2)

# Cible : les chiffres 8 × 8 de scikit-learn, agrandis en 20 × 20 et centrés dans 28 × 28, comme MNIST
Xd, yd = load_digits(return_X_y=True)
Xd = torch.tensor(Xd / 16.0, dtype=torch.float32).reshape(-1, 1, 8, 8)
Xd = F.pad(F.interpolate(Xd, size=(20, 20), mode="bilinear", align_corners=False), (4, 4, 4, 4))
Xp, Xc_te_np, yp, yc_te_np = train_test_split(Xd.numpy(), yd, test_size=0.3, stratify=yd, random_state=0)
Xc_pool, Xc_te, yc_pool, yc_te = torch.tensor(Xp), torch.tensor(Xc_te_np), torch.tensor(yp), torch.tensor(yc_te_np)


def corps():
    return nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                         nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten())


def tete():
    return nn.Sequential(nn.Linear(32 * 7 * 7, 64), nn.ReLU(), nn.Linear(64, 10))


def modele():
    return nn.Sequential(corps(), tete())


def source():
    """Le CNN du cours, entraîné 15 époques sur 3 500 images MNIST (mis en cache le temps de la génération)."""
    chemin = Path(tempfile.gettempdir()) / "s28_source.pt"
    if not chemin.exists():
        torch.manual_seed(0)
        m = cnn()
        entrainer(m, Xtr_t, ytr_t, ep=15, graine=0)
        torch.save(m.state_dict(), chemin)
    plat = torch.load(chemin)  # couches 0, 3 (convolutions), 7, 9 (denses) du CNN de la semaine 27
    nom = {"0": "0.0", "3": "0.3", "7": "1.0", "9": "1.2"}
    return {nom[k.split(".")[0]] + "." + k.split(".")[1]: v for k, v in plat.items()}


def echantillon(n_par_classe, graine):
    rs = np.random.default_rng(graine)
    idx = np.sort(np.concatenate([rs.choice(np.where(yp == c)[0], n_par_classe, replace=False) for c in range(10)]))
    return Xc_pool[idx], yc_pool[idx]


def ajuster(m, X, y, pas=300, groupes=None, graine=0, lot=32):
    """Adam (1e-3 par défaut) pendant un nombre fixe de pas ; renvoie l'exactitude sur les 540 images de test."""
    g = torch.Generator().manual_seed(graine)
    f = nn.CrossEntropyLoss()
    opt = torch.optim.Adam(groupes if groupes is not None else m.parameters(), lr=1e-3)
    k = 0
    while k < pas:
        m.train()
        perm = torch.randperm(len(X), generator=g)
        for i in range(0, len(perm), lot):
            j = perm[i:i + lot]
            opt.zero_grad()
            f(m(X[j]), y[j]).backward()
            opt.step()
            k += 1
            if k >= pas:
                break
    m.eval()
    with torch.no_grad():
        return (m(Xc_te).argmax(1) == yc_te).float().mean().item()


def pre_entraine():
    m = modele()
    m.load_state_dict(source())
    m[1] = tete()
    return m


def methode(nom, n, graine, pas):
    """Exactitude de test d'une méthode, pour n images par chiffre et un tirage donné."""
    X, y = echantillon(n, graine) if n else (Xc_pool, yc_pool)
    torch.manual_seed(100 + graine)
    if nom == "de zéro":
        return ajuster(modele(), X, y, pas, graine=graine)
    m = pre_entraine()
    if nom == "logistique":
        m.eval()
        with torch.no_grad():
            a, b = m[0](X).numpy(), m[0](Xc_te).numpy()
        return LogisticRegression(max_iter=3000).fit(a, y.numpy()).score(b, yc_te.numpy())
    if nom == "extraction":
        for p in m[0].parameters():
            p.requires_grad_(False)
        return ajuster(m, X, y, pas, groupes=m[1].parameters(), graine=graine)
    if nom == "tout à 1e-3":
        return ajuster(m, X, y, pas, graine=graine)
    if nom == "discriminatif":
        return ajuster(m, X, y, pas, groupes=[{"params": m[0].parameters(), "lr": 1e-4},
                                              {"params": m[1].parameters(), "lr": 1e-3}], graine=graine)
    if nom == "progressif":
        for p in m[0].parameters():
            p.requires_grad_(False)
        ajuster(m, X, y, pas // 2, groupes=m[1].parameters(), graine=graine)
        for p in m[0].parameters():
            p.requires_grad_(True)
        return ajuster(m, X, y, pas - pas // 2, groupes=[{"params": m.parameters(), "lr": 1e-4}], graine=graine + 50)
    raise ValueError(nom)
