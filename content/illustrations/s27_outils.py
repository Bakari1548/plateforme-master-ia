"""Semaine 27 : données MNIST (5 000 images, mlxtend), modèles et boucle d'entraînement des cours, pour generer.py."""

import numpy as np
import torch
import torch.nn.functional as F
from mlxtend.data import mnist_data
from sklearn.model_selection import train_test_split
from torch import nn

torch.set_num_threads(2)
Xm, ym = mnist_data()
Xtr, Xte, ytr, yte = train_test_split(Xm / 255.0, ym, test_size=0.3, stratify=ym, random_state=0)
img = lambda a: torch.tensor(a, dtype=torch.float32).reshape(-1, 1, 28, 28)
Xtr_t, Xte_t, ytr_t, yte_t = img(Xtr), img(Xte), torch.tensor(ytr), torch.tensor(yte)

def entrainer(m, Xa, ya, ep=15, lr=1e-3, graine=0, transform=None, Xt=None, yt=None, wd=0.0):
    Xt = Xte_t if Xt is None else Xt; yt = yte_t if yt is None else yt
    g = torch.Generator().manual_seed(graine); f = nn.CrossEntropyLoss()
    opt = torch.optim.AdamW(m.parameters(), lr=lr, weight_decay=wd) if wd else torch.optim.Adam(m.parameters(), lr=lr)
    hist = []
    for _ in range(ep):
        m.train(); perm = torch.randperm(len(Xa), generator=g)
        for i in range(0, len(perm), 64):
            j = perm[i:i + 64]; xb = Xa[j]
            if transform is not None: xb = transform(xb, g)
            opt.zero_grad(); f(m(xb), ya[j]).backward(); opt.step()
        m.eval()
        with torch.no_grad():
            hist.append((f(m(Xa), ya).item(), (m(Xa).argmax(1) == ya).float().mean().item(),
                         f(m(Xt), yt).item(), (m(Xt).argmax(1) == yt).float().mean().item()))
    return np.array(hist)

def nparams(m): return sum(p.numel() for p in m.parameters())
def mlp(): return nn.Sequential(nn.Flatten(), nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))
def cnn(): return nn.Sequential(
    nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(32 * 7 * 7, 64), nn.ReLU(), nn.Linear(64, 10))
def lenet(): return nn.Sequential(
    nn.Conv2d(1, 6, 5, padding=2), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(6, 16, 5), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(16 * 5 * 5, 120), nn.ReLU(), nn.Linear(120, 84), nn.ReLU(), nn.Linear(84, 10))
def decaler(x, dx, dy):
    return torch.roll(torch.nn.functional.pad(x, (4, 4, 4, 4)), shifts=(dy, dx), dims=(2, 3))[:, :, 4:32, 4:32]

class Bloc(nn.Module):
    """Deux convolutions 3 × 3 ; avec residuel=True, on ajoute l'entrée à la sortie (ResNet)."""
    def __init__(self, c, residuel):
        super().__init__()
        self.c1 = nn.Conv2d(c, c, 3, padding=1); self.c2 = nn.Conv2d(c, c, 3, padding=1); self.residuel = residuel
    def forward(self, x):
        h = self.c2(F.relu(self.c1(x)))
        return F.relu(h + x) if self.residuel else F.relu(h)

def profond_cnn(nb_blocs, residuel, c=16):
    m = nn.Sequential(nn.Conv2d(1, c, 3, stride=2, padding=1), nn.ReLU(),
                      *[Bloc(c, residuel) for _ in range(nb_blocs)],
                      nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(c, 10))
    for mod in m.modules():
        if isinstance(mod, (nn.Conv2d, nn.Linear)):
            nn.init.kaiming_normal_(mod.weight, nonlinearity="relu"); nn.init.zeros_(mod.bias)
    return m

def augmenter(xb, g, decalage=2, angle=10.0):
    n = len(xb)
    a = (torch.rand(n, generator=g) * 2 - 1) * angle * np.pi / 180
    t = (torch.randint(-decalage, decalage + 1, (n, 2), generator=g).float()) * 2 / 28
    theta = torch.zeros(n, 2, 3)
    theta[:, 0, 0] = torch.cos(a); theta[:, 0, 1] = -torch.sin(a); theta[:, 1, 0] = torch.sin(a); theta[:, 1, 1] = torch.cos(a)
    theta[:, :, 2] = t
    grille = F.affine_grid(theta, xb.shape, align_corners=False)
    return F.grid_sample(xb, grille, align_corners=False, padding_mode="zeros")

class BlocBN(nn.Module):
    """Bloc de ResNet : conv, normalisation, ReLU, conv, normalisation ; avec residuel=True, + entrée, puis ReLU."""
    def __init__(self, c, residuel):
        super().__init__()
        self.c1 = nn.Conv2d(c, c, 3, padding=1, bias=False); self.n1 = nn.BatchNorm2d(c)
        self.c2 = nn.Conv2d(c, c, 3, padding=1, bias=False); self.n2 = nn.BatchNorm2d(c)
        self.residuel = residuel
    def forward(self, x):
        h = self.n2(self.c2(F.relu(self.n1(self.c1(x)))))
        return F.relu(h + x) if self.residuel else F.relu(h)

def resnet_jouet(nb_blocs, residuel, c=16):
    return nn.Sequential(nn.Conv2d(1, c, 3, stride=2, padding=1, bias=False), nn.BatchNorm2d(c), nn.ReLU(),
                         *[BlocBN(c, residuel) for _ in range(nb_blocs)],
                         nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(c, 10))
