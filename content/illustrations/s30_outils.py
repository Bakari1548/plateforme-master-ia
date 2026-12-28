"""Semaine 30 : les expériences des cours (mémoire avec attention, mini-GPT sur les cours), pour generer.py."""

import re
import tempfile
from collections import Counter
from pathlib import Path

import torch
import torch.nn.functional as F
from torch import nn

torch.set_num_threads(2)

NK, NV = 20, 10  # 20 clés (lettres), 10 valeurs (chiffres)
V_RAPPEL = NK + NV  # vocabulaire : clés 0..19, valeurs 20..29


def lot_rappel(n, K, g):
    cles = torch.stack([torch.randperm(NK, generator=g)[:K] for _ in range(n)])
    vals = torch.randint(0, NV, (n, K), generator=g)
    seq = torch.stack([cles, vals + NK], 2).reshape(n, 2 * K)
    i = torch.randint(0, K, (n,), generator=g)
    q = cles[torch.arange(n), i]
    return torch.cat([seq, q[:, None]], 1), vals[torch.arange(n), i]


class ModeleRappel(nn.Module):
    def __init__(s, attention, d=64):
        super().__init__()
        s.att = attention
        s.emb = nn.Embedding(V_RAPPEL, d)
        s.gru = nn.GRU(d, d, batch_first=True)
        s.q = nn.Linear(d, d)
        s.sortie = nn.Linear(2 * d if attention else d, NV)

    def forward(s, x, poids=False):
        h, _ = s.gru(s.emb(x))
        hT = h[:, -1]
        if not s.att:
            return s.sortie(hT)
        sc = (h[:, :-1] @ s.q(hT)[:, :, None]).squeeze(2) / h.shape[-1] ** 0.5
        a = sc.softmax(1)
        ctx = (a[:, :, None] * h[:, :-1]).sum(1)
        out = s.sortie(torch.cat([ctx, hT], 1))
        return (out, a) if poids else out


def rappel(K, attention, graine, pas=3000):
    """Tâche de mémoire du cours 1 : exactitude sur 2 000 séquences nouvelles, et le modèle entraîné."""
    torch.manual_seed(graine)
    m = ModeleRappel(attention)
    g = torch.Generator().manual_seed(graine)
    opt = torch.optim.Adam(m.parameters(), 1e-3)
    for p in range(pas):
        x, y = lot_rappel(64, K, g)
        opt.zero_grad()
        F.cross_entropy(m(x), y).backward()
        opt.step()
    xt, yt = lot_rappel(2000, K, torch.Generator().manual_seed(999))
    with torch.no_grad():
        return (m(xt).argmax(1) == yt).float().mean().item(), m


RACINE = Path(__file__).resolve().parents[1]


def texte_cours(semaines):
    morceaux = []
    for p in sorted(RACINE.glob("bloc-*/semaine-*/cours/*.md")):
        s = int(re.search(r"semaine-(\d+)", str(p)).group(1))
        if s in semaines and not p.name.endswith(".exercices.md"):
            t = p.read_text(encoding="utf-8")
            t = re.sub(r"```.*?```", "", t, flags=re.S)
            t = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", t)
            t = re.sub(r"\$\$.*?\$\$", "", t, flags=re.S)
            morceaux.append(t)
    return "\n".join(morceaux)


entr, val = texte_cours(range(1, 28)), texte_cours(range(28, 30))
cpt = Counter(entr)
chars = sorted(c for c, n in cpt.items() if n >= 50)
stoi = {c: i + 1 for i, c in enumerate(chars)}  # 0 = caractère rare
itos = {i: c for c, i in stoi.items()}
itos[0] = "?"
enc = lambda s: torch.tensor([stoi.get(c, 0) for c in s])
E, Vd = enc(entr), enc(val)
V = len(chars) + 1


class Bloc(nn.Module):
    def __init__(s, d, h):
        super().__init__()
        s.n1 = nn.LayerNorm(d)
        s.att = nn.MultiheadAttention(d, h, batch_first=True)
        s.n2 = nn.LayerNorm(d)
        s.ff = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))

    def forward(s, x, masque):
        a = s.n1(x)
        x = x + s.att(a, a, a, attn_mask=masque, need_weights=False)[0]
        return x + s.ff(s.n2(x))


class MiniGPT(nn.Module):
    def __init__(s, V, d=128, h=4, n=4, T=128):
        super().__init__()
        s.T = T
        s.tok = nn.Embedding(V, d)
        s.pos = nn.Embedding(T, d)
        s.blocs = nn.ModuleList([Bloc(d, h) for _ in range(n)])
        s.nf = nn.LayerNorm(d)
        s.tete = nn.Linear(d, V)

    def forward(s, x):
        t = x.shape[1]
        masque = torch.triu(torch.ones(t, t, dtype=torch.bool), 1)
        h = s.tok(x) + s.pos(torch.arange(t))
        for b in s.blocs:
            h = b(h, masque)
        return s.tete(s.nf(h))

    @torch.no_grad()
    def generer(s, debut, n, temperature=0.8, graine=0):
        g = torch.Generator().manual_seed(graine)
        x = enc(debut)[None]
        for _ in range(n):
            p = (s(x[:, -s.T :])[0, -1] / temperature).softmax(0)
            x = torch.cat([x, torch.multinomial(p, 1, generator=g)[None]], 1)
        return "".join(itos[int(i)] for i in x[0])


def lots(D, n, T, g):
    i = torch.randint(0, len(D) - T - 1, (n,), generator=g)
    return torch.stack([D[j : j + T] for j in i]), torch.stack(
        [D[j + 1 : j + T + 1] for j in i]
    )


@torch.no_grad()
def perte(m, D, T=128, n=40):
    m.eval()
    g = torch.Generator().manual_seed(1)
    x, y = lots(D, n * 8, T, g)
    r = (
        sum(
            F.cross_entropy(
                m(x[k : k + 8]).reshape(-1, V), y[k : k + 8].reshape(-1)
            ).item()
            for k in range(0, len(x), 8)
        )
        / n
    )
    m.train()
    return r


def references():
    u = torch.bincount(E, minlength=V).float() + 1
    pu = u / u.sum()
    uni = -pu.log()[Vd].mean().item()
    b = torch.ones(V, V)
    b.index_put_((E[:-1], E[1:]), torch.ones(len(E) - 1), accumulate=True)
    pb = b / b.sum(1, keepdim=True)
    bi = -pb[Vd[:-1], Vd[1:]].log().mean().item()
    return uni, bi


def minigpt_entraine(pas=4000):
    """Le mini-GPT du cours 4 et l'historique de ses pertes (entraîné une fois, mis en cache le temps de la génération)."""
    chemin = Path(tempfile.gettempdir()) / "s30_minigpt.pt"
    if not chemin.exists():
        torch.manual_seed(0)
        m = MiniGPT(V)
        opt = torch.optim.AdamW(m.parameters(), 3e-3, weight_decay=0.1)
        sched = torch.optim.lr_scheduler.OneCycleLR(
            opt, 3e-3, total_steps=pas, pct_start=0.05
        )
        g = torch.Generator().manual_seed(0)
        hist = []
        for p in range(1, pas + 1):
            x, y = lots(E, 32, 128, g)
            opt.zero_grad()
            F.cross_entropy(m(x).reshape(-1, V), y.reshape(-1)).backward()
            nn.utils.clip_grad_norm_(m.parameters(), 1.0)
            opt.step()
            sched.step()
            if p % 250 == 0:
                hist.append((p, perte(m, E), perte(m, Vd)))
        torch.save({"modele": m.state_dict(), "hist": hist}, chemin)
    d = torch.load(chemin)
    m = MiniGPT(V)
    m.load_state_dict(d["modele"])
    return m.eval(), d["hist"]
