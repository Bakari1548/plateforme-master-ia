"""Semaine 31 : le mini-projet WolBanking77 (intentions bancaires en wolof), pour generer.py."""

import os
import re
from collections import Counter
from pathlib import Path

import pandas as pd
import torch
import torch.nn.functional as F
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from torch import nn


torch.set_num_threads(2)
# Dossier « text » de WolBanking77 (Kaggle, CC BY 4.0), non versionné : à télécharger et à indiquer ici.
DOSSIER = Path(os.environ.get("WOLBANKING_DIR", "text"))
entr = pd.read_csv(DOSSIER / "5k_split/train/train.csv")
test = pd.read_csv(DOSSIER / "5k_split/test/test.csv")
intentions = sorted(entr.label.unique())
idx = {l: i for i, l in enumerate(intentions)}
MOT = re.compile(r"[\wñëàéèóòŋ']+|[?!.,]")


def prep(col, T=40, min_n=2):
    tr, va = train_test_split(entr, test_size=0.1, stratify=entr.label, random_state=0)
    cpt = Counter(w for s in tr[col] for w in MOT.findall(s.lower()))
    stoi = {
        w: i + 2 for i, w in enumerate(sorted(w for w, n in cpt.items() if n >= min_n))
    }  # 0 = remplissage, 1 = mot inconnu

    def enc(s):
        ids = [stoi.get(w, 1) for w in MOT.findall(s.lower())][:T]
        return ids + [0] * (T - len(ids))

    X = lambda df: torch.tensor([enc(s) for s in df[col]])
    y = lambda df: torch.tensor([idx[l] for l in df.label])
    return (X(tr), y(tr)), (X(va), y(va)), (X(test), y(test)), len(stoi) + 2


class Sac(nn.Module):
    """Référence neuronale : moyenne des embeddings de mots, puis une couche linéaire."""

    def __init__(s, V, d=64, classes=77, p=0.1, **kw):
        super().__init__()
        s.tok = nn.Embedding(V, d, padding_idx=0)
        s.drop = nn.Dropout(p)
        s.sortie = nn.Linear(d, classes)

    def forward(s, x):
        m = (x != 0).unsqueeze(2).float()
        return s.sortie(s.drop((s.tok(x) * m).sum(1) / m.sum(1).clamp(min=1)))


class Petit(nn.Module):
    def __init__(s, V, d=64, tetes=4, couches=2, T=40, classes=77, p=0.1):
        super().__init__()
        s.tok = nn.Embedding(V, d, padding_idx=0)
        s.pos = nn.Embedding(T, d)
        c = nn.TransformerEncoderLayer(
            d, tetes, 4 * d, dropout=p, batch_first=True, norm_first=True
        )
        s.enc = nn.TransformerEncoder(c, couches, enable_nested_tensor=False)
        s.drop = nn.Dropout(p)
        s.sortie = nn.Linear(d, classes)

    def forward(s, x):
        m = x == 0
        h = s.enc(s.tok(x) + s.pos(torch.arange(x.shape[1])), src_key_padding_mask=m)
        h = (h * (~m).unsqueeze(2)).sum(1) / (~m).sum(1, keepdim=True)
        return s.sortie(s.drop(h))


def evaluer(m, X, y):
    m.eval()
    with torch.no_grad():
        p = torch.cat([m(X[i : i + 256]).argmax(1) for i in range(0, len(X), 256)])
    m.train()
    return accuracy_score(y, p), f1_score(y, p, average="macro"), p


def entrainer(col, graine, epoques=60, patience=8, classe=None, **kw):
    (Xt, yt), (Xv, yv), (Xs, ys), V = prep(col)
    torch.manual_seed(graine)
    m = (classe or Petit)(V, **kw)
    opt = torch.optim.AdamW(m.parameters(), 1e-3, weight_decay=0.01)
    g = torch.Generator().manual_seed(graine)
    meilleur, etat, att, hist = -1, None, 0, []
    for ep in range(epoques):
        perm = torch.randperm(len(Xt), generator=g)
        for i in range(0, len(perm), 32):
            j = perm[i : i + 32]
            opt.zero_grad()
            F.cross_entropy(m(Xt[j]), yt[j]).backward()
            opt.step()
        f1v = evaluer(m, Xv, yv)[1]
        hist.append(f1v)
        if f1v > meilleur:
            meilleur, etat, att, ep_best = (
                f1v,
                {k: v.clone() for k, v in m.state_dict().items()},
                0,
                ep + 1,
            )
        else:
            att += 1
            if att >= patience:
                break
    m.load_state_dict(etat)
    acc, f1, p = evaluer(m, Xs, ys)
    return (
        dict(
            col=col,
            graine=graine,
            ep=ep_best,
            f1_val=meilleur,
            acc=acc,
            f1=f1,
            params=sum(q.numel() for q in m.parameters()),
        ),
        m,
        p,
    )


def tfidf(col, analyse="char_wb"):
    """Référence du bloc 2 : TF-IDF (morceaux de 2 à 5 caractères, ou mots et paires de mots) et régression logistique."""
    vec = (
        TfidfVectorizer(
            analyzer="char_wb", ngram_range=(2, 5), sublinear_tf=True, min_df=2
        )
        if analyse == "char_wb"
        else TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
    )
    p = (
        make_pipeline(vec, LogisticRegression(C=10, max_iter=3000))
        .fit(entr[col], entr.label)
        .predict(test[col])
    )
    return accuracy_score(test.label, p), f1_score(test.label, p, average="macro")
