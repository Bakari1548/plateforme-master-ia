"""Génère les illustrations des cours (SVG) dans le dossier images/ de chaque semaine.

Lancer depuis la racine du dépôt :  python3 content/illustrations/generer.py
Chaque figure reprend exactement l'exemple du cours qu'elle illustre ; les valeurs sont
calculées ici, pas recopiées à la main. Les SVG sont ensuite intégrés au fichier d'import
par « npm run content:bundle ».
"""

from pathlib import Path
import re

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib.patches import FancyArrowPatch, Rectangle  # noqa: E402

RACINE = Path(__file__).resolve().parents[1]
ENCRE, DOUX, GRILLE = "#16181d", "#5b5f68", "#e3e3dd"
BLEU, AMBRE, VERT, ROUGE = "#3d4edb", "#c26a12", "#1f7a4d", "#a33a2a"
BLEU_CLAIR, AMBRE_CLAIR = "#e4e5f9", "#fbebd6"
BOITE = dict(boxstyle="round,pad=0.2", fc="white", ec="none", alpha=0.9)  # fond sous les étiquettes

plt.rcParams.update(
    {
        "svg.fonttype": "none",  # texte gardé comme texte : fichiers légers et nets
        "font.family": "sans-serif",
        "font.sans-serif": ["Inter", "Helvetica", "Arial", "DejaVu Sans"],
        "font.size": 11,
        "axes.edgecolor": DOUX,
        "axes.labelcolor": ENCRE,
        "xtick.color": DOUX,
        "ytick.color": DOUX,
        "axes.spines.top": False,
        "axes.spines.right": False,
        "svg.hashsalt": "mia",  # identifiants stables d'une génération à l'autre
    }
)


def enregistrer(fig, semaine: str, nom: str):
    dossier = RACINE / semaine / "cours" / "images"
    dossier.mkdir(parents=True, exist_ok=True)
    chemin = dossier / nom
    fig.savefig(chemin, format="svg", bbox_inches="tight", pad_inches=0.15, metadata={"Date": None})
    plt.close(fig)
    # Allège le fichier : 2 décimales suffisent à l'écran.
    texte = re.sub(r"(\d+\.\d{2})\d+", r"\1", chemin.read_text())
    chemin.write_text(texte)
    print(f"{chemin.relative_to(RACINE)} · {len(texte) // 1024} Ko")


def fleche(ax, debut, fin, couleur, largeur=2.0, **kw):
    ax.add_patch(
        FancyArrowPatch(debut, fin, arrowstyle="-|>", mutation_scale=14, color=couleur, lw=largeur, **kw)
    )


def repere(ax, xmin, xmax, ymin, ymax):
    ax.set_xlim(xmin, xmax)
    ax.set_ylim(ymin, ymax)
    ax.set_aspect("equal")
    ax.grid(True, color=GRILLE, lw=0.8)
    ax.axhline(0, color=DOUX, lw=1)
    ax.axvline(0, color=DOUX, lw=1)
    ax.spines[:].set_visible(False)


# ---------------------------------------------------------------- semaine 1


def tangente():
    """Cours 3 : la dérivée est la pente de la tangente ; elle s'annule au fond du creux."""
    x = np.linspace(-2.2, 2.6, 200)
    fig, ax = plt.subplots(figsize=(6.4, 4))
    ax.plot(x, x**2, color=ENCRE, lw=2.2, label="f(x) = x²")
    a = 1.5
    ax.plot(x, a**2 + 2 * a * (x - a), color=BLEU, lw=1.8, ls="--")
    ax.plot([a], [a**2], "o", color=BLEU, ms=7)
    ax.annotate(
        f"en x = 1,5 : pente f′(1,5) = {2 * a:g}\nla courbe monte",
        (a, a**2), (-1.9, 4.6), color=BLEU, fontsize=11,
        arrowprops=dict(arrowstyle="-", color=BLEU, lw=0.8),
    )
    ax.plot(x, 0 * x, color=AMBRE, lw=1.8, ls="--")
    ax.plot([0], [0], "o", color=AMBRE, ms=7)
    ax.annotate("en x = 0 : pente f′(0) = 0\nfond du creux", (0, 0), (-2.1, -1.35), color=AMBRE, fontsize=11)
    ax.set_xlim(-2.2, 2.6)
    ax.set_ylim(-1.6, 6.5)
    ax.set_xlabel("x")
    ax.grid(True, color=GRILLE, lw=0.8)
    ax.legend(loc="upper left", frameon=False)
    enregistrer(fig, "bloc-0/semaine-01", "tangente.svg")


def aire():
    """Cours 4 : l'intégrale de x² entre 0 et 2 est l'aire sous la courbe, 8/3."""
    x = np.linspace(-0.3, 2.4, 200)
    fig, ax = plt.subplots(figsize=(6.4, 4))
    zone = np.linspace(0, 2, 100)
    ax.fill_between(zone, zone**2, color=BLEU_CLAIR)
    bords = np.linspace(0, 2, 9)
    for g in bords[:-1]:
        ax.add_patch(Rectangle((g, 0), 0.25, g**2, fill=False, ec=BLEU, lw=0.8, alpha=0.7))
    ax.plot(x, x**2, color=ENCRE, lw=2.2, label="f(x) = x²")
    somme = sum(g**2 * 0.25 for g in bords[:-1])
    ax.text(1.0, 0.45, "aire = 8/3 ≈ 2,67", bbox=BOITE, color=BLEU, fontsize=12, fontweight="bold")
    ax.text(0.05, 3.6, f"8 rectangles : {somme:.2f}\nplus ils sont fins, plus on approche 2,67".replace(".", ","),
            color=DOUX, fontsize=10)
    ax.set_xlim(-0.3, 2.4)
    ax.set_ylim(-0.3, 5)
    ax.set_xlabel("x")
    ax.grid(True, color=GRILLE, lw=0.8)
    ax.legend(loc="upper left", frameon=False)
    enregistrer(fig, "bloc-0/semaine-01", "aire.svg")


def grille(ax, x0, y0, valeurs, surligne=None, mode=None, couleur=BLEU, fond=BLEU_CLAIR, taille=0.8, police=14):
    """Dessine une matrice ; surligne une ligne ou une colonne (mode 'ligne' / 'colonne' / 'case')."""
    n, m = valeurs.shape
    for i in range(n):
        for j in range(m):
            actif = (mode == "ligne" and i == surligne) or (mode == "colonne" and j == surligne) or (
                mode == "case" and (i, j) == surligne
            )
            ax.add_patch(
                Rectangle((x0 + j * taille, y0 - (i + 1) * taille), taille, taille,
                          fc=fond if actif else "white", ec=couleur if actif else DOUX, lw=1.6 if actif else 1)
            )
            ax.text(x0 + (j + 0.5) * taille, y0 - (i + 0.5) * taille, str(valeurs[i, j]), ha="center",
                    va="center", fontsize=police, color=ENCRE, fontweight="bold" if actif else "normal")


def produit_matriciel():
    """Cours 5 : coefficient (1, 1) de AB = ligne 1 de A × colonne 1 de B."""
    A, B = np.array([[1, 2], [3, 4]]), np.array([[5, 6], [7, 8]])
    fig, ax = plt.subplots(figsize=(7, 2.9))
    ax.set_xlim(0, 8.6)
    ax.set_ylim(-0.6, 2.4)
    ax.axis("off")
    grille(ax, 0.2, 2, A, 0, "ligne")
    ax.text(0.2 + 0.8, 0.15, "A", ha="center", fontsize=13, color=DOUX)
    ax.text(2.15, 1.2, "×", fontsize=20, ha="center", va="center", color=DOUX)
    grille(ax, 2.6, 2, B, 0, "colonne", AMBRE, AMBRE_CLAIR)
    ax.text(2.6 + 0.8, 0.15, "B", ha="center", fontsize=13, color=DOUX)
    ax.text(4.55, 1.2, "=", fontsize=20, ha="center", va="center", color=DOUX)
    grille(ax, 5.0, 2, A @ B, (0, 0), "case", VERT, "#e6f4ec")
    ax.text(5.0 + 0.8, 0.15, "AB", ha="center", fontsize=13, color=DOUX)
    ax.text(6.9, 1.55, "1 × 5 + 2 × 7", fontsize=12, color=ENCRE)
    ax.text(6.9, 1.05, f"= {A[0] @ B[:, 0]}", fontsize=12, color=VERT, fontweight="bold")
    ax.text(0.2, -0.45, "ligne 1 de A  ×  colonne 1 de B  →  case (1, 1) de AB", fontsize=11, color=DOUX)
    enregistrer(fig, "bloc-0/semaine-01", "produit-matriciel.svg")


def lignes_de_niveau():
    """Cours 6 : lignes de niveau de f(x, y) = (x − 1)² + (y + 2)², gradient et descente."""
    f = lambda x, y: (x - 1) ** 2 + (y + 2) ** 2  # noqa: E731
    X, Y = np.meshgrid(np.linspace(-2, 4, 200), np.linspace(-5, 1.5, 200))
    fig, ax = plt.subplots(figsize=(6, 5.2))
    niveaux = [0.25, 1, 2, 4, 6, 9, 13]
    cs = ax.contour(X, Y, f(X, Y), levels=niveaux, colors=[DOUX], linewidths=0.9)
    ax.clabel(cs, levels=niveaux[1:], fontsize=8, fmt="%g")
    # descente de gradient du cours : départ (0, 0), pas 0,1
    p, chemin = np.array([0.0, 0.0]), [np.array([0.0, 0.0])]
    for _ in range(12):
        p = p - 0.1 * np.array([2 * (p[0] - 1), 2 * (p[1] + 2)])
        chemin.append(p.copy())
    chemin = np.array(chemin)
    ax.plot(chemin[:, 0], chemin[:, 1], "o-", color=BLEU, ms=4, lw=1.6, label="descente de gradient (pas 0,1)")
    # gradient en un point : il pointe vers la montée
    q = np.array([2.6, 0.4])
    g = np.array([2 * (q[0] - 1), 2 * (q[1] + 2)]) / 6
    fleche(ax, tuple(q), tuple(q + g), AMBRE)
    ax.text(q[0] + g[0] - 0.2, q[1] + g[1] + 0.15, "gradient : vers la montée", color=AMBRE, fontsize=10, ha="right", bbox=BOITE)
    ax.plot([0], [0], "s", color=BLEU, ms=7)
    ax.text(0.15, 0.15, "départ (0, 0)", color=BLEU, fontsize=10, bbox=BOITE)
    ax.plot([1], [-2], "*", color=VERT, ms=14)
    ax.text(1.3, -2.55, "fond de la vallée (1, −2)", color=VERT, fontsize=10, bbox=BOITE)
    ax.set_aspect("equal")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.legend(loc="lower left", frameon=False, fontsize=10)
    enregistrer(fig, "bloc-0/semaine-01", "lignes-de-niveau.svg")


def conditionnelle():
    """Cours 7 : les 100 e-mails ; P(spam | gratuit) = 24 / 31."""
    fig, ax = plt.subplots(figsize=(6.6, 4.6))
    ax.set_xlim(-0.2, 13.6)
    ax.set_ylim(-1.6, 10.2)
    ax.set_aspect("equal")
    ax.axis("off")
    # 100 cases : rang k = 0..99, rempli colonne par colonne ; spams d'abord
    cases = [("spam", True)] * 24 + [("spam", False)] * 6 + [("normal", True)] * 7 + [("normal", False)] * 63
    for k, (sorte, gratuit) in enumerate(cases):
        i, j = k % 10, k // 10
        ax.add_patch(
            Rectangle((j, 9 - i), 0.86, 0.86, fc=AMBRE_CLAIR if sorte == "spam" else "white",
                      ec=BLEU if gratuit else GRILLE, lw=2 if gratuit else 1)
        )
    ax.add_patch(Rectangle((10.5, 8.2), 0.6, 0.6, fc=AMBRE_CLAIR, ec=GRILLE))
    ax.text(11.3, 8.5, "spam (30)", va="center", fontsize=10, color=ENCRE)
    ax.add_patch(Rectangle((10.5, 7.2), 0.6, 0.6, fc="white", ec=GRILLE))
    ax.text(11.3, 7.5, "normal (70)", va="center", fontsize=10, color=ENCRE)
    ax.add_patch(Rectangle((10.5, 6.2), 0.6, 0.6, fc="white", ec=BLEU, lw=2))
    ax.text(11.3, 6.5, "contient\n« gratuit » (31)", va="center", fontsize=10, color=BLEU)
    ax.text(0, -0.75, "Parmi les 31 e-mails qui contiennent « gratuit », 24 sont des spams :", fontsize=10.5,
            color=ENCRE)
    ax.text(0, -1.45, f"P(spam | gratuit) = 24 / 31 ≈ {24 / 31:.2f}".replace(".", ","), fontsize=11.5,
            color=BLEU, fontweight="bold")
    enregistrer(fig, "bloc-0/semaine-01", "spam-gratuit.svg")


def moyenne_mediane():
    """Cours 8 : un seul salaire élevé tire la moyenne, pas la médiane."""
    salaires = np.array([150, 180, 200, 220, 250, 2000])
    fig, ax = plt.subplots(figsize=(6.8, 2.6))
    ax.plot(salaires, np.zeros_like(salaires), "o", color=ENCRE, ms=9)
    ax.axvline(np.median(salaires), color=VERT, lw=2)
    ax.axvline(salaires.mean(), color=ROUGE, lw=2, ls="--")
    ax.text(np.median(salaires) + 25, 0.62, f"médiane = {np.median(salaires):g}", color=VERT, fontsize=11)
    ax.text(salaires.mean() + 25, 0.32, f"moyenne = {salaires.mean():g}", color=ROUGE, fontsize=11)
    ax.text(2000, -0.45, "2 000", ha="center", fontsize=10, color=DOUX)
    ax.set_ylim(-0.7, 0.9)
    ax.set_yticks([])
    ax.spines["left"].set_visible(False)
    ax.set_xlabel("salaire mensuel (milliers de F CFA)")
    ax.set_xlim(0, 2150)
    enregistrer(fig, "bloc-0/semaine-01", "moyenne-mediane.svg")


# ---------------------------------------------------------------- semaine 2


def axes_numpy():
    """Cours 1 : axis=0 écrase les lignes (une valeur par colonne), axis=1 écrase les colonnes."""
    notes = np.array([[12, 15, 9], [14, 11, 16]])
    fig, ax = plt.subplots(figsize=(7, 3.4))
    ax.set_xlim(-1.6, 7.4)
    ax.set_ylim(-1.9, 2.4)
    ax.set_aspect("equal")
    ax.axis("off")
    grille(ax, 0, 2, notes)
    for j, m in enumerate(notes.mean(axis=0)):
        ax.text(j * 0.8 + 0.4, -0.75, f"{m:g}".replace(".", ","), ha="center", fontsize=13, color=BLEU, fontweight="bold")
    fleche(ax, (2.75, 1.9), (2.75, 0.1), BLEU)
    ax.text(-0.05, -1.45, "mean(axis=0) : on descend les lignes,\nune moyenne par matière", fontsize=10, color=BLEU,
            va="center")
    for i, m in enumerate(notes.mean(axis=1)):
        ax.text(3.3, 2 - (i + 0.5) * 0.8, f"{m:.2f}".rstrip("0").rstrip(".").replace(".", ","), va="center",
                fontsize=13, color=AMBRE, fontweight="bold")
    fleche(ax, (0.05, 2.25), (2.35, 2.25), AMBRE)
    ax.text(4.35, 1.2, "mean(axis=1) : on parcourt\nles colonnes, une moyenne\npar élève", fontsize=10, color=AMBRE,
            va="center")
    ax.text(-1.5, 1.6, "élève 1", fontsize=10, color=DOUX)
    ax.text(-1.5, 0.8, "élève 2", fontsize=10, color=DOUX)
    enregistrer(fig, "bloc-0/semaine-02", "axes.svg")


def broadcasting():
    """Cours 2 : (2, 3) + (3,) — la ligne est répétée sur chaque ligne."""
    x = np.array([[1, 2, 3], [4, 5, 6]])
    b = np.array([[100, 200, 300]])
    fig, ax = plt.subplots(figsize=(8, 2.4))
    ax.set_xlim(-0.2, 11)
    ax.set_ylim(-0.6, 1.9)
    ax.set_aspect("equal")
    ax.axis("off")
    t = 0.75
    grille(ax, 0, 1.6, x, taille=t, police=11)
    ax.text(2.6, 0.85, "+", fontsize=20, ha="center", va="center", color=DOUX)
    grille(ax, 3.0, 1.6, b, 0, "ligne", AMBRE, AMBRE_CLAIR, taille=t, police=11)
    # la ligne étirée (virtuelle)
    for j in range(3):
        ax.add_patch(Rectangle((3.0 + j * t, 1.6 - 2 * t), t, t, fc="white", ec=AMBRE, lw=1, ls="--"))
        ax.text(3.0 + (j + 0.5) * t, 1.6 - 1.5 * t, str(b[0, j]), ha="center", va="center", fontsize=11, color=AMBRE,
                alpha=0.75)
    ax.text(5.65, 0.85, "=", fontsize=20, ha="center", va="center", color=DOUX)
    grille(ax, 6.1, 1.6, x + b, taille=t, police=11)
    ax.text(0, -0.45, "forme (2, 3)", fontsize=10, color=DOUX)
    ax.text(3.0, -0.45, "(3,) étirée en (2, 3)", fontsize=10, color=AMBRE)
    ax.text(6.1, -0.45, "résultat (2, 3)", fontsize=10, color=DOUX)
    enregistrer(fig, "bloc-0/semaine-02", "broadcasting.svg")


# ---------------------------------------------------------------- semaine 3


def operations_vecteurs():
    """Cours 1 : addition (bout à bout, parallélogramme) et multiplication par un scalaire."""
    u, v = np.array([2, 1]), np.array([1, 3])
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(8, 4.6))
    repere(a1, -0.5, 4.5, -0.5, 4.5)
    for debut, fin, c, n, pos in [((0, 0), u, BLEU, "u = (2, 1)", (1.4, 0.2)),
                                  ((0, 0), v, AMBRE, "v = (1, 3)", (-0.45, 2.2)),
                                  ((0, 0), u + v, VERT, "u + v = (3, 4)", (1.85, 1.9))]:
        fleche(a1, debut, tuple(fin), c)
        a1.text(*pos, n, color=c, fontsize=12, bbox=BOITE)
    fleche(a1, tuple(u), tuple(u + v), AMBRE, largeur=1.2, ls="--")
    fleche(a1, tuple(v), tuple(u + v), BLEU, largeur=1.2, ls="--")
    a1.set_title("Additionner : mettre bout à bout", fontsize=11, color=ENCRE)
    repere(a2, -2.8, 5.2, -1.8, 2.8)
    for k, c, decal in [(2, VERT, (0.1, 0.35)), (0.5, AMBRE, (0.05, -0.45)), (-1, ROUGE, (-0.2, -0.55))]:
        fleche(a2, (0, 0), tuple(k * u), c)
        a2.text(k * u[0] + decal[0], k * u[1] + decal[1], f"{k:g} u".replace(".", ","), color=c, fontsize=12, bbox=BOITE)
    a2.set_title("Multiplier par un scalaire : même direction", fontsize=11, color=ENCRE)
    enregistrer(fig, "bloc-1/semaine-03", "operations.svg")


def espace_engendre():
    """Cours 2 : combinaisons a·u + b·v pour une famille non alignée puis alignée."""
    rng = np.random.default_rng(0)
    a, b = rng.uniform(-2, 2, size=(2, 300))
    fig, axes = plt.subplots(1, 2, figsize=(9, 4.4))
    for ax, titre, u, v in [(axes[0], "u = (1, 1), v = (1, −1) : tout un plan", (1, 1), (1, -1)),
                            (axes[1], "u = (1, 2), v = (2, 4) : une seule droite", (1, 2), (2, 4))]:
        pts = np.outer(a, u) + np.outer(b, v)
        repere(ax, -6.5, 6.5, -6.5, 6.5)
        coins = np.array([[-2, -2], [2, -2], [2, 2], [-2, 2]])  # a et b entre −2 et 2
        ax.fill(*(np.outer(coins[:, 0], u) + np.outer(coins[:, 1], v)).T, color=BLEU_CLAIR, alpha=0.7, lw=0)
        ax.scatter(pts[:, 0], pts[:, 1], s=6, color=BLEU, alpha=0.5, lw=0)
        fleche(ax, (0, 0), u, AMBRE, largeur=2.4)
        fleche(ax, (0, 0), v, ROUGE, largeur=2.4)
        ax.set_title(titre, fontsize=11, color=ENCRE)
    enregistrer(fig, "bloc-1/semaine-03", "espace-engendre.svg")


def changement_de_base():
    """Cours 4 : (5, 4) = 4,5 u + 0,5 v dans la base u = (1, 1), v = (1, −1)."""
    u, v, w = np.array([1, 1]), np.array([1, -1]), np.array([5, 4])
    c = np.linalg.solve(np.column_stack([u, v]), w)
    fig, ax = plt.subplots(figsize=(6, 5))
    repere(ax, -1, 6.5, -2.5, 5.5)
    for k in range(-3, 9):  # grille de la base (u, v)
        ax.plot(*(np.outer([-6, 6], v) + k * u).T, color=BLEU_CLAIR, lw=1)
        ax.plot(*(np.outer([-6, 6], u) + k * v).T, color=BLEU_CLAIR, lw=1)
    fleche(ax, (0, 0), tuple(c[0] * u), BLEU, largeur=1.6, ls="--")
    fleche(ax, tuple(c[0] * u), tuple(w), ROUGE, largeur=1.6, ls="--")
    fleche(ax, (0, 0), tuple(u), BLEU, largeur=2.6)
    fleche(ax, (0, 0), tuple(v), ROUGE, largeur=2.6)
    ax.text(0.2, 1.05, "u", color=BLEU, fontsize=12, fontweight="bold")
    ax.text(0.95, -1.4, "v", color=ROUGE, fontsize=12, fontweight="bold")
    ax.plot(*w, "o", color=VERT, ms=8)
    ax.text(0.6, 4.95, "w = (5, 4) = 4,5 u + 0,5 v", color=VERT, fontsize=11, bbox=BOITE)
    ax.text(1.6, 3.0, "4,5 u", color=BLEU, fontsize=10)
    ax.set_title("Même vecteur, autres coordonnées : (4,5 ; 0,5) dans la base (u, v)", fontsize=10.5, color=ENCRE)
    enregistrer(fig, "bloc-1/semaine-03", "changement-de-base.svg")


def sous_espaces():
    """Cours 5 : la droite y = 2x est un sous-espace, la droite y = 2x + 1 non."""
    x = np.linspace(-3, 3, 50)
    fig, ax = plt.subplots(figsize=(6, 5))
    repere(ax, -3, 3, -4, 4)
    ax.plot(x, 2 * x, color=VERT, lw=2.4, label="y = 2x : sous-espace")
    ax.plot(x, 2 * x + 1, color=ROUGE, lw=2.4, ls="--", label="y = 2x + 1 : pas un sous-espace")
    ax.plot([0], [0], "o", color=ENCRE, ms=8)
    ax.annotate("(0, 0) est sur la première droite,\npas sur la seconde", (0, 0), (0.35, -2.6), fontsize=10,
                color=ENCRE, arrowprops=dict(arrowstyle="-", color=DOUX, lw=0.8))
    fleche(ax, (0, 0), (1, 2), VERT, largeur=1.6)
    fleche(ax, (0, 0), (-1.5, -3), VERT, largeur=1.6)
    ax.text(1.05, 1.6, "(1, 2)", color=VERT, fontsize=10)
    ax.text(-2.55, -3.3, "−1,5 · (1, 2)", color=VERT, fontsize=10)
    ax.legend(loc="upper left", frameon=True, facecolor="white", edgecolor=GRILLE, framealpha=1, fontsize=10)
    enregistrer(fig, "bloc-1/semaine-03", "sous-espaces.svg")


# ---------------------------------------------------------------- semaine 4

S4 = "bloc-1/semaine-04"


def quadrillage(ax, A, etendue=3, couleur=GRILLE, lw=0.9):
    """Image du quadrillage entier par la matrice A (droites x = k et y = k)."""
    t = np.array([-etendue, etendue])
    for k in range(-etendue, etendue + 1):
        for p in (np.array([[k, k], t]), np.array([t, [k, k]])):
            q = A @ p
            ax.plot(q[0], q[1], color=couleur, lw=lw, zorder=0)


def carre(ax, A, couleur, alpha=0.25):
    coins = A @ np.array([[0, 1, 1, 0], [0, 0, 1, 1]])
    ax.fill(coins[0], coins[1], color=couleur, alpha=alpha, lw=0)
    ax.plot(np.append(coins[0], coins[0][0]), np.append(coins[1], coins[1][0]), color=couleur, lw=1.4)


def panneau(ax, A, titre, lim=2.6):
    ax.set_xlim(-lim, lim)
    ax.set_ylim(-lim, lim)
    ax.set_aspect("equal")
    ax.set_xticks([])
    ax.set_yticks([])
    ax.spines[:].set_visible(False)
    quadrillage(ax, np.eye(2), couleur="#f0f0ec")
    quadrillage(ax, A, couleur="#c9cad6")
    ax.axhline(0, color=DOUX, lw=0.8)
    ax.axvline(0, color=DOUX, lw=0.8)
    carre(ax, A, BLEU)
    fleche(ax, (0, 0), tuple(A[:, 0]), AMBRE, largeur=2.2)
    fleche(ax, (0, 0), tuple(A[:, 1]), ROUGE, largeur=2.2)
    ax.set_title(titre, fontsize=10.5, color=ENCRE)


def matrice_colonnes():
    """Cours 1 : les colonnes de A sont les images de e1 et e2 ; le carré devient un parallélogramme."""
    A = np.array([[2, 1], [1, 1]])
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(8.4, 4.4))
    for ax, M, titre in [(a1, np.eye(2), "Avant : e₁ = (1, 0), e₂ = (0, 1)"),
                         (a2, A, "Après A : Ae₁ = (2, 1), Ae₂ = (1, 1)")]:
        ax.set_xlim(-1.2, 3.6)
        ax.set_ylim(-1.2, 3.2)
        ax.set_aspect("equal")
        ax.spines[:].set_visible(False)
        ax.tick_params(labelsize=9)
        quadrillage(ax, M, couleur="#c9cad6")
        ax.axhline(0, color=DOUX, lw=0.8)
        ax.axvline(0, color=DOUX, lw=0.8)
        carre(ax, M, BLEU)
        fleche(ax, (0, 0), tuple(M[:, 0]), AMBRE, largeur=2.4)
        fleche(ax, (0, 0), tuple(M[:, 1]), ROUGE, largeur=2.4)
        ax.set_title(titre, fontsize=10.5, color=ENCRE)
    a2.text(3.05, 2.0, "(3, 2)", fontsize=10, color=BLEU, bbox=BOITE)
    a1.text(1.05, 1.05, "(1, 1)", fontsize=10, color=BLEU, bbox=BOITE)
    enregistrer(fig, S4, "colonnes-images.svg")


def transformations():
    """Cours 1 : quatre transformations usuelles du plan."""
    c, s = np.cos(np.pi / 2), np.sin(np.pi / 2)
    cas = [
        (np.array([[2, 0], [0, 0.5]]), "Étirement\n[[2, 0], [0, 0,5]]"),
        (np.array([[c, -s], [s, c]]).round(10), "Rotation de 90°\n[[0, −1], [1, 0]]"),
        (np.array([[1, 1], [0, 1]]), "Cisaillement\n[[1, 1], [0, 1]]"),
        (np.array([[1, 0], [0, 0]]), "Projection sur l’axe x\n[[1, 0], [0, 0]]"),
    ]
    fig, axes = plt.subplots(1, 4, figsize=(11, 3.3))
    for ax, (A, titre) in zip(axes, cas):
        panneau(ax, A, titre)
    enregistrer(fig, S4, "transformations.svg")


def drapeau():
    """Petite forme asymétrique (un « F ») pour voir les rotations et symétries."""
    return np.array([[0, 0, 0, 0.9, 0.9, 0, 0, 0.6, 0.6, 0], [0, 1.6, 1.6, 1.6, 1.6, 1.6, 0.8, 0.8, 0.8, 0.8]])


def composition():
    """Cours 2 : SR (rotation puis symétrie) et RS (symétrie puis rotation) ne donnent pas la même chose."""
    R, S = np.array([[0, -1], [1, 0]]), np.array([[1, 0], [0, -1]])
    F = drapeau()
    fig, axes = plt.subplots(1, 3, figsize=(10, 3.6))
    for ax, M, titre, c in [(axes[0], np.eye(2), "Forme de départ", ENCRE),
                            (axes[1], S @ R, "SR : rotation, puis symétrie", BLEU),
                            (axes[2], R @ S, "RS : symétrie, puis rotation", AMBRE)]:
        repere(ax, -2, 2, -2, 2)
        ax.set_xticks([-2, -1, 0, 1, 2])
        ax.tick_params(labelsize=8)
        G = M @ F
        for k in range(0, F.shape[1], 2):
            ax.plot(G[0, k:k + 2], G[1, k:k + 2], color=c, lw=3.5, solid_capstyle="round")
        ax.set_title(titre, fontsize=10.5, color=ENCRE)
    enregistrer(fig, S4, "composition.svg")


def trois_cas():
    """Cours 3 : deux équations à deux inconnues = deux droites."""
    x = np.linspace(-1, 4, 50)
    fig, axes = plt.subplots(1, 3, figsize=(10.5, 3.6))
    cas = [
        ("Une solution", [(lambda x: 2 - x + 0 * x, "x + y = 2"), (lambda x: x, "x − y = 0")], (1, 1)),
        ("Aucune solution", [(lambda x: 2 - x, "x + y = 2"), (lambda x: 2.5 - x, "2x + 2y = 5")], None),
        ("Une infinité", [(lambda x: 2 - x, "x + y = 2"), (lambda x: 2 - x, "3x + 3y = 6")], None),
    ]
    for ax, (titre, droites, sol) in zip(axes, cas):
        ax.set_xlim(-1, 4)
        ax.set_ylim(-1.5, 3.5)
        ax.set_aspect("equal")
        ax.grid(True, color=GRILLE, lw=0.8)
        ax.axhline(0, color=DOUX, lw=0.8)
        ax.axvline(0, color=DOUX, lw=0.8)
        ax.spines[:].set_visible(False)
        ax.tick_params(labelsize=8)
        styles = [dict(color=BLEU, lw=2.4), dict(color=AMBRE, lw=2.4, ls="--")]
        if titre == "Une infinité":
            styles = [dict(color=BLEU, lw=5, alpha=0.45), dict(color=AMBRE, lw=2, ls="--")]
        for (f, nom), st in zip(droites, styles):
            ax.plot(x, f(x), label=nom, **st)
        if sol:
            ax.plot(*sol, "o", color=VERT, ms=8, zorder=5)
            ax.text(sol[0] + 0.15, sol[1] + 0.3, "(1, 1)", color=VERT, fontsize=10, bbox=BOITE)
        ax.set_title(titre, fontsize=11, color=ENCRE)
        ax.legend(loc="lower left", fontsize=9, frameon=True, facecolor="white", edgecolor=GRILLE, framealpha=1)
    enregistrer(fig, S4, "trois-cas.svg")


def determinant():
    """Cours 4 : |det| = facteur d'aire ; det = 0 écrase le plan sur une droite."""
    fig, axes = plt.subplots(1, 3, figsize=(10.5, 3.9))
    cas = [
        (np.eye(2), "Carré unité : aire 1", "det = 1"),
        (np.array([[3, 1], [1, 2]]), "A = [[3, 1], [1, 2]]", "det = 3 × 2 − 1 × 1 = 5 : aire 5"),
        (np.array([[1, 2], [2, 4]]), "B = [[1, 2], [2, 4]]", "det = 1 × 4 − 2 × 2 = 0 : aire 0"),
    ]
    for ax, (A, titre, legende) in zip(axes, cas):
        ax.set_xlim(-0.6, 4.4)
        ax.set_ylim(-0.6, 6.4)
        ax.set_aspect("equal")
        ax.grid(True, color=GRILLE, lw=0.8)
        ax.axhline(0, color=DOUX, lw=0.8)
        ax.axvline(0, color=DOUX, lw=0.8)
        ax.spines[:].set_visible(False)
        ax.tick_params(labelsize=8)
        carre(ax, A, BLEU, alpha=0.3)
        fleche(ax, (0, 0), tuple(A[:, 0]), AMBRE, largeur=2.2)
        fleche(ax, (0, 0), tuple(A[:, 1]), ROUGE, largeur=2.2)
        ax.set_title(titre, fontsize=10.5, color=ENCRE)
        ax.text(-0.4, 5.8, legende, fontsize=9.5, color=BLEU, bbox=BOITE)
    enregistrer(fig, S4, "determinant.svg")


def noyau_image():
    """Cours 5 : A = [[1, 2], [2, 4]] écrase le noyau sur 0 et envoie tout le plan sur une droite."""
    A = np.array([[1, 2], [2, 4]])
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(9, 4.4))
    t = np.linspace(-3, 3, 2)
    repere(a1, -3, 3, -3, 3)
    a1.plot(-2 * t, t, color=ROUGE, lw=3, label="noyau : x + 2y = 0")
    pts = {"u = (1, 0)": (np.array([1, 0]), BLEU), "v = (0, 1)": (np.array([0, 1]), AMBRE),
           "w = (−2, 1)": (np.array([-2, 1]), ROUGE)}
    for nom, (p, c) in pts.items():
        fleche(a1, (0, 0), tuple(p), c, largeur=2.2)
        a1.text(p[0] + 0.1, p[1] + 0.2, nom, color=c, fontsize=10, bbox=BOITE)
    a1.set_title("Départ : le plan", fontsize=11, color=ENCRE)
    a1.legend(loc="lower right", fontsize=9, frameon=True, facecolor="white", edgecolor=GRILLE, framealpha=1)
    repere(a2, -3, 5, -3, 5)
    a2.plot(1.25 * t + 1, 2.5 * t + 2, color=VERT, lw=3, label="image : la droite y = 2x")
    for nom, (p, c) in pts.items():
        q = A @ p
        if q.any():
            fleche(a2, (0, 0), tuple(q), c, largeur=2.2)
            a2.text(q[0] + 0.15, q[1] - 0.1, f"A{nom[0]} = ({q[0]}, {q[1]})", color=c, fontsize=10, bbox=BOITE)
    a2.plot([0], [0], "o", color=ROUGE, ms=8)
    a2.text(0.25, -0.7, "Aw = (0, 0)", color=ROUGE, fontsize=10, bbox=BOITE)
    a2.set_title("Arrivée : tout tombe sur une droite", fontsize=11, color=ENCRE)
    a2.legend(loc="lower right", fontsize=9, frameon=True, facecolor="white", edgecolor=GRILLE, framealpha=1)
    enregistrer(fig, S4, "noyau-image.svg")


# ---------------------------------------------------------------- semaine 5

S5 = "bloc-1/semaine-05"


def angle_arc(ax, u, v, rayon, couleur):
    """Petit arc de cercle entre deux directions, pour marquer un angle."""
    t1, t2 = np.arctan2(u[1], u[0]), np.arctan2(v[1], v[0])
    if t2 < t1:
        t1, t2 = t2, t1
    t = np.linspace(t1, t2, 30)
    ax.plot(rayon * np.cos(t), rayon * np.sin(t), color=couleur, lw=1.5)


def produit_scalaire():
    """Cours 1 : le signe du produit scalaire suit l'angle (aigu, droit, obtus)."""
    cas = [
        (np.array([3, 1]), np.array([1, 2]), "angle aigu"),
        (np.array([3, 1]), np.array([-1, 3]), "angle droit"),
        (np.array([3, 1]), np.array([-2, 1]), "angle obtus"),
    ]
    fig, axes = plt.subplots(1, 3, figsize=(10.5, 3.6))
    for ax, (a, b, nom) in zip(axes, cas):
        repere(ax, -2.6, 3.6, -0.8, 3.4)
        ax.tick_params(labelsize=8)
        fleche(ax, (0, 0), tuple(a), BLEU, largeur=2.4)
        fleche(ax, (0, 0), tuple(b), AMBRE, largeur=2.4)
        ax.text(a[0] - 0.15, a[1] - 0.75, "a", color=BLEU, fontsize=12, bbox=BOITE)
        ax.text(b[0] + 0.1, b[1] + 0.1, "b", color=AMBRE, fontsize=12, bbox=BOITE)
        ps = int(a @ b)
        if ps == 0:
            c = 0.35
            u, v = a / np.linalg.norm(a), b / np.linalg.norm(b)
            ax.plot([c * u[0], c * (u[0] + v[0]), c * v[0]], [c * u[1], c * (u[1] + v[1]), c * v[1]], color=VERT, lw=1.5)
        else:
            angle_arc(ax, a, b, 0.6, VERT)
        signe = "positif" if ps > 0 else "nul" if ps == 0 else "négatif"
        ax.set_title(f"{nom} : a · b = {ps} ({signe})", fontsize=10.5, color=ENCRE)
    enregistrer(fig, S5, "produit-scalaire.svg")


def normes():
    """Cours 2 : boules unités L1, L2, L∞, et taxi contre vol d'oiseau pour (3, 4)."""
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 4.4))
    repere(a1, -1.5, 1.5, -1.5, 1.5)
    t = np.linspace(0, 2 * np.pi, 200)
    a1.plot([1, 0, -1, 0, 1], [0, 1, 0, -1, 0], color=AMBRE, lw=2.5, label="L1 : |x| + |y| = 1")
    a1.plot(np.cos(t), np.sin(t), color=BLEU, lw=2.5, label="L2 : x² + y² = 1")
    a1.plot([1, -1, -1, 1, 1], [1, 1, -1, -1, 1], color=VERT, lw=2.5, label="L∞ : max(|x|, |y|) = 1")
    a1.legend(loc="lower center", bbox_to_anchor=(0.5, -0.32), ncol=1, fontsize=9, frameon=False)
    a1.set_title("Vecteurs de norme 1", fontsize=11, color=ENCRE)
    a2.set_xlim(-0.5, 4.5)
    a2.set_ylim(-0.5, 4.5)
    a2.set_aspect("equal")
    for k in range(5):
        a2.plot([k, k], [-0.3, 4.3], color=GRILLE, lw=6)
        a2.plot([-0.3, 4.3], [k, k], color=GRILLE, lw=6)
    a2.spines[:].set_visible(False)
    a2.set_xticks([])
    a2.set_yticks([])
    a2.plot([0, 3, 3], [0, 0, 4], color=AMBRE, lw=3, label="taxi (L1) : 3 + 4 = 7")
    a2.plot([0, 3], [0, 4], color=BLEU, lw=2.5, ls="--", label="oiseau (L2) : √(9 + 16) = 5")
    a2.plot([0, 3], [0, 4], "o", color=ENCRE, ms=7)
    a2.text(-0.35, -0.45, "départ", fontsize=9.5, color=ENCRE)
    a2.text(3.1, 4.05, "arrivée", fontsize=9.5, color=ENCRE)
    a2.legend(loc="lower center", bbox_to_anchor=(0.5, -0.25), fontsize=9, frameon=False)
    a2.set_title("Aller de 3 rues à l'est et 4 au nord", fontsize=11, color=ENCRE)
    enregistrer(fig, S5, "normes.svg")


def gram_schmidt():
    """Cours 3 : a1 = (3, 1), a2 = (2, 2) → q1 = (3, 1)/√10, q2 = (−1, 3)/√10."""
    a1, a2 = np.array([3.0, 1.0]), np.array([2.0, 2.0])
    q1 = a1 / np.linalg.norm(a1)
    partie = (a2 @ q1) * q1
    reste = a2 - partie
    q2 = reste / np.linalg.norm(reste)
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 4.2))
    repere(g, -1, 3.6, -0.6, 2.6)
    fleche(g, (0, 0), tuple(a1), BLEU, largeur=2.4)
    fleche(g, (0, 0), tuple(a2), AMBRE, largeur=2.4)
    g.plot([0, partie[0]], [0, partie[1]], color=DOUX, lw=5, alpha=0.35, solid_capstyle="butt")
    g.plot([partie[0], a2[0]], [partie[1], a2[1]], color=ROUGE, ls="--", lw=1.6)
    fleche(g, (0, 0), tuple(reste), ROUGE, largeur=2.4)
    g.text(3.05, 0.75, "a1 = (3, 1)", color=BLEU, fontsize=10, bbox=BOITE)
    g.text(1.6, 2.15, "a2 = (2, 2)", color=AMBRE, fontsize=10, bbox=BOITE)
    g.text(partie[0] - 0.2, partie[1] - 0.45, "partie de a2 selon a1", color=DOUX, fontsize=9, bbox=BOITE)
    g.text(reste[0] + 0.12, reste[1] + 0.12, f"reste ({reste[0]:.1f} ; {reste[1]:.1f})".replace(".", ","),
           color=ROUGE, fontsize=10, bbox=BOITE)
    g.set_title("On retire à a2 sa partie selon a1", fontsize=11, color=ENCRE)
    repere(d, -1.4, 1.4, -0.4, 1.4)
    fleche(d, (0, 0), tuple(q1), BLEU, largeur=2.4)
    fleche(d, (0, 0), tuple(q2), ROUGE, largeur=2.4)
    c = 0.12
    d.plot([c * q1[0], c * (q1[0] + q2[0]), c * q2[0]], [c * q1[1], c * (q1[1] + q2[1]), c * q2[1]], color=VERT, lw=1.5)
    d.text(q1[0] + 0.03, q1[1] - 0.18, "q1 = (3, 1)/√10", color=BLEU, fontsize=10, bbox=BOITE)
    d.text(q2[0] - 0.55, q2[1] + 0.07, "q2 = (−1, 3)/√10", color=ROUGE, fontsize=10, bbox=BOITE)
    d.set_title("Base orthonormée obtenue", fontsize=11, color=ENCRE)
    enregistrer(fig, S5, "gram-schmidt.svg")


def projection():
    """Cours 4 : b = (1, 3) projeté sur la droite de a = (2, 1) : p = (2, 1), r = (−1, 2)."""
    a, b = np.array([2.0, 1.0]), np.array([1.0, 3.0])
    p = (a @ b) / (a @ a) * a
    fig, ax = plt.subplots(figsize=(6, 4.6))
    repere(ax, -1, 4.2, -0.8, 3.6)
    t = np.array([-0.6, 2.0])
    ax.plot(t * a[0], t * a[1], color=DOUX, lw=1.5, ls=":", label="droite portée par a")
    fleche(ax, (0, 0), tuple(a), BLEU, largeur=2.6)
    fleche(ax, (0, 0), tuple(b), AMBRE, largeur=2.6)
    fleche(ax, tuple(p), tuple(b), ROUGE, largeur=2.2)
    u, v = a / np.linalg.norm(a), (b - p) / np.linalg.norm(b - p)
    c = 0.22
    coin = [p - c * u, p + c * (v - u), p + c * v]
    ax.plot([q[0] for q in coin], [q[1] for q in coin], color=VERT, lw=1.6)
    ax.plot([p[0]], [p[1]], "o", color=BLEU, ms=7)
    ax.text(1.0, 3.12, "b = (1, 3)", color=AMBRE, fontsize=11, bbox=BOITE)
    ax.text(2.15, 0.6, "p = a = (2, 1)", color=BLEU, fontsize=11, bbox=BOITE)
    ax.text(1.6, 2.15, "r = b − p = (−1, 2)", color=ROUGE, fontsize=11, bbox=BOITE)
    ax.legend(loc="lower right", fontsize=9, frameon=True, facecolor="white", edgecolor=GRILLE, framealpha=1)
    ax.set_title("La projection : le pied de la perpendiculaire", fontsize=11, color=ENCRE)
    enregistrer(fig, S5, "projection.svg")


def moindres_carres():
    """Cours 5 : points (1, 2), (2, 3), (3, 5), (4, 6) ; droite y = 0,5 + 1,4x ; résidus."""
    x = np.array([1.0, 2.0, 3.0, 4.0])
    y = np.array([2.0, 3.0, 5.0, 6.0])
    A = np.column_stack([np.ones_like(x), x])
    c, m = np.linalg.lstsq(A, y, rcond=None)[0]
    fig, ax = plt.subplots(figsize=(6.6, 4.6))
    ax.grid(True, color=GRILLE, lw=0.8)
    xs = np.linspace(0, 5, 2)
    ax.plot(xs, c + m * xs, color=BLEU, lw=2.5,
            label=f"y = {c:.1f} + {m:.1f}x".replace(".", ","))
    for xi, yi in zip(x, y):
        pred = c + m * xi
        ax.plot([xi, xi], [pred, yi], color=ROUGE, lw=2)
        ax.text(xi + 0.08, (pred + yi) / 2 - 0.1, f"{yi - pred:+.1f}".replace(".", ",").replace("-", "−"),
                color=ROUGE, fontsize=10, bbox=BOITE)
    ax.plot(x, y, "o", color=AMBRE, ms=9, zorder=3, label="observations")
    somme = ((y - (c + m * x)) ** 2).sum()
    ax.text(0.2, 6.6, f"somme des carrés des résidus : {somme:.1f}".replace(".", ","), fontsize=10, color=ENCRE,
            bbox=BOITE)
    ax.set_xlim(0, 5)
    ax.set_ylim(0, 7.4)
    ax.set_xlabel("expérience (années)")
    ax.set_ylabel("salaire (centaines de milliers de F)")
    ax.legend(loc="lower right", fontsize=9.5, frameon=True, facecolor="white", edgecolor=GRILLE, framealpha=1)
    enregistrer(fig, S5, "moindres-carres.svg")


# ---------------------------------------------------------------- semaine 6

S6 = "bloc-1/semaine-06"


def vecteurs_propres():
    """Cours 1 : des vecteurs en cercle et leurs images par A = [[2, 1], [1, 2]]."""
    A = np.array([[2.0, 1.0], [1.0, 2.0]])
    angles = np.linspace(0, 2 * np.pi, 16, endpoint=False)
    fig, axes = plt.subplots(1, 2, figsize=(10, 4.8))
    for ax, titre, transforme in [(axes[0], "Avant : des vecteurs de longueur 1", False),
                                  (axes[1], "Après A : la plupart ont tourné", True)]:
        repere(ax, -3.4, 3.4, -3.4, 3.4)
        for d, coul in [(np.array([1, 1]), VERT), (np.array([1, -1]), AMBRE)]:
            ax.plot([-3.3 * d[0], 3.3 * d[0]], [-3.3 * d[1], 3.3 * d[1]], color=coul, lw=1.2, ls=":")
        for t in angles:
            v = np.array([np.cos(t), np.sin(t)])
            propre = abs(abs(v[0]) - abs(v[1])) < 1e-9
            w = A @ v if transforme else v
            if propre:
                coul = VERT if v[0] * v[1] > 0 else AMBRE
            else:
                coul = DOUX
            fleche(ax, (0, 0), tuple(w), coul, largeur=2.4 if propre else 1.3)
        ax.set_title(titre, fontsize=11, color=ENCRE)
    axes[1].text(1.0, 2.75, "y = x : étiré 3 fois", color=VERT, fontsize=10, bbox=BOITE)
    axes[1].text(0.55, -1.45, "y = −x : inchangé", color=AMBRE, fontsize=10, bbox=BOITE)
    enregistrer(fig, S6, "vecteurs-propres.svg")


def chaine_markov():
    """Cours 2 : part de la population en ville, x_{k+1} = M x_k, depuis 20 %, 50 % et 90 %."""
    M = np.array([[0.9, 0.2], [0.1, 0.8]])
    fig, ax = plt.subplots(figsize=(7, 4.2))
    ax.grid(True, color=GRILLE, lw=0.8)
    for depart, coul in [(0.2, AMBRE), (0.5, VERT), (0.9, BLEU)]:
        x = np.array([depart, 1 - depart])
        parts = [x[0]]
        for _ in range(20):
            x = M @ x
            parts.append(x[0])
        ax.plot(range(21), np.array(parts) * 100, "o-", color=coul, ms=4, lw=2,
                label=f"départ : {int(depart * 100)} % en ville")
    ax.axhline(200 / 3, color=ROUGE, ls="--", lw=1.5)
    ax.text(13.5, 69, "équilibre : 2/3 ≈ 66,7 %", color=ROUGE, fontsize=10, bbox=BOITE)
    ax.set_xlabel("années")
    ax.set_ylabel("part de la population en ville (%)")
    ax.set_xlim(0, 20)
    ax.set_ylim(0, 100)
    ax.legend(loc="lower right", fontsize=9.5, frameon=True, facecolor="white", edgecolor=GRILLE, framealpha=1)
    enregistrer(fig, S6, "chaine-markov.svg")


def forme_quadratique():
    """Cours 3 : lignes de niveau de 2x² + 2xy + 2y², axes propres (1, 1) et (1, −1)."""
    xs = np.linspace(-2.2, 2.2, 300)
    X, Y = np.meshgrid(xs, xs)
    Q = 2 * X**2 + 2 * X * Y + 2 * Y**2
    fig, ax = plt.subplots(figsize=(6, 5.2))
    ax.contour(X, Y, Q, levels=[0.5, 1.5, 3, 5, 7.5], colors=[BLEU], linewidths=1.6)
    ax.set_aspect("equal")
    for spine in ax.spines.values():
        spine.set_color(GRILLE)
    ax.axhline(0, color=DOUX, lw=0.8)
    ax.axvline(0, color=DOUX, lw=0.8)
    fleche(ax, (0, 0), (0.75, 0.75), VERT, largeur=2.6)
    fleche(ax, (0, 0), (1.3, -1.3), AMBRE, largeur=2.6)
    ax.text(0.8, 0.95, "(1, 1) : λ = 3\nmonte vite", color=VERT, fontsize=10, bbox=BOITE)
    ax.text(0.35, -1.85, "(1, −1) : λ = 1\nmonte lentement", color=AMBRE, fontsize=10, bbox=BOITE)
    ax.set_title("q(x, y) = 2x² + 2xy + 2y²", fontsize=11, color=ENCRE)
    ax.set_xlim(-2.2, 2.2)
    ax.set_ylim(-2.2, 2.2)
    enregistrer(fig, S6, "forme-quadratique.svg")


def svd():
    """Cours 4 : A = [[3, 0], [4, 5]] = U Σ Vᵀ appliqué au cercle unité, en trois étapes."""
    A = np.array([[3.0, 0.0], [4.0, 5.0]])
    U, s, Vt = np.linalg.svd(A)
    if U[0, 0] < 0:
        U[:, 0] *= -1
        Vt[0] *= -1
    if np.linalg.det(Vt) < 0:
        Vt[1] *= -1
        U[:, 1] *= -1
    t = np.linspace(0, 2 * np.pi, 200)
    cercle = np.vstack([np.cos(t), np.sin(t)])
    etapes = [
        ("cercle unité", np.eye(2), "v"),
        ("après Vᵀ : rotation", Vt, "e"),
        ("après Σ : étirement", np.diag(s) @ Vt, "s"),
        ("après U : l'ellipse A(cercle)", A, "u"),
    ]
    fig, axes = plt.subplots(1, 4, figsize=(13, 3.6))
    for ax, (titre, T, mode) in zip(axes, etapes):
        limite = 1.6 if mode in ("v", "e") else 7
        repere(ax, -limite, limite, -limite, limite)
        ax.tick_params(labelsize=7)
        c = T @ cercle
        ax.fill(c[0], c[1], color=BLEU, alpha=0.12)
        ax.plot(c[0], c[1], color=BLEU, lw=1.8)
        for k, coul in [(0, VERT), (1, AMBRE)]:
            v = T @ Vt[k]
            fleche(ax, (0, 0), tuple(v), coul, largeur=2.4)
        ax.set_title(titre, fontsize=10.5, color=ENCRE)
    axes[0].text(-1.5, 1.25, "v1, v2 (zoom)", fontsize=9.5, color=ENCRE, bbox=BOITE)
    axes[1].text(-1.5, 1.25, "(zoom)", fontsize=9.5, color=ENCRE, bbox=BOITE)
    axes[2].text(-6.5, 4.6, f"σ1 = {s[0]:.2f}\nσ2 = {s[1]:.2f}".replace(".", ","), fontsize=9.5, color=ENCRE, bbox=BOITE)
    axes[3].text(-6.5, 4.6, "σ1 u1, σ2 u2", fontsize=9.5, color=ENCRE, bbox=BOITE)
    enregistrer(fig, S6, "svd.svg")


def image_paysage(n=120):
    """Image synthétique en niveaux de gris : ciel en dégradé, soleil, collines."""
    y, x = np.mgrid[0:n, 0:n] / n
    img = 0.25 + 0.5 * y
    img[(x - 0.7) ** 2 + (y - 0.28) ** 2 < 0.012] = 0.95
    colline = y > 0.62 + 0.08 * np.sin(6 * x)
    img[colline] = 0.15 + 0.1 * x[colline]
    return img


def compression():
    """Cours 5 : l'image et ses approximations de rang 1, 5 et 20 ; les valeurs singulières."""
    img = image_paysage()
    U, s, Vt = np.linalg.svd(img)
    fig, axes = plt.subplots(1, 5, figsize=(14, 3.3), gridspec_kw={"width_ratios": [1, 1, 1, 1, 1.35]})
    for ax, k in zip(axes[:4], [None, 1, 5, 20]):
        if k is None:
            rendu, titre = img, "originale (14 400 nombres)"
        else:
            rendu = U[:, :k] @ np.diag(s[:k]) @ Vt[:k]
            titre = f"rang {k} ({k * 241} nombres)"
        ax.imshow(np.clip(rendu, 0, 1), cmap="gray", vmin=0, vmax=1, interpolation="nearest")
        ax.set_title(titre.replace("4820", "4 820").replace("1205", "1 205"), fontsize=10, color=ENCRE)
        ax.set_xticks([])
        ax.set_yticks([])
    ax = axes[4]
    ax.semilogy(range(1, 26), s[:25], "o-", color=BLEU, ms=3.5, lw=1.5)
    ax.grid(True, color=GRILLE, lw=0.8)
    ax.set_title("valeurs singulières (échelle log)", fontsize=10, color=ENCRE)
    ax.set_xlabel("rang", fontsize=9)
    ax.tick_params(labelsize=8)
    enregistrer(fig, S6, "compression.svg")


# ---------------------------------------------------------------- semaine 7

S7 = "bloc-1/semaine-07"


def taylor():
    """Cours 1 : e^x et ses approximations de Taylor d'ordre 1, 2 et 3 autour de 0."""
    xs = np.linspace(-2.2, 2.2, 300)
    fig, ax = plt.subplots(figsize=(6.4, 4.6))
    ax.plot(xs, np.exp(xs), color=ENCRE, lw=2.6, label="eˣ")
    styles = [(1, AMBRE, "ordre 1 : 1 + x"), (2, VERT, "ordre 2 : + x²/2"), (3, BLEU, "ordre 3 : + x³/6")]
    for n, couleur, nom in styles:
        approx = sum(xs**k / np.prod(range(1, k + 1)) for k in range(n + 1))
        ax.plot(xs, approx, color=couleur, lw=1.6, ls="--", label=nom)
    ax.plot([0], [1], "o", color=ENCRE, ms=6)
    ax.annotate("point de départ (0, 1)", (0, 1), (0.35, 0.25), color=ENCRE, fontsize=10, bbox=BOITE)
    ax.set_xlim(-2.2, 2.2)
    ax.set_ylim(-1.2, 7.5)
    ax.grid(True, color=GRILLE, lw=0.8)
    ax.axhline(0, color=DOUX, lw=1)
    ax.axvline(0, color=DOUX, lw=1)
    ax.set_xlabel("x")
    ax.legend(loc="upper left", frameon=False, fontsize=10)
    enregistrer(fig, S7, "taylor.svg")


def coupes():
    """Cours 2 : la colline f = 9 − x² − 2y², coupée en y = 1 et en x = 1 ; pentes −2 et −4 en (1, 1)."""
    f = lambda x, y: 9 - x**2 - 2 * y**2  # noqa: E731
    fig = plt.figure(figsize=(7, 5.4))
    ax = fig.add_subplot(projection="3d")
    xs = np.linspace(-2, 2, 17)
    X, Y = np.meshgrid(xs, xs)
    ax.plot_surface(X, Y, f(X, Y), color=BLEU_CLAIR, edgecolor="white", lw=0.2, alpha=0.55)
    t = np.linspace(-2, 2, 100)
    ax.plot(t, np.ones_like(t), f(t, 1), color=AMBRE, lw=2.6, zorder=5, label="coupe y = 1 : pente −2 selon x")
    ax.plot(np.ones_like(t), t, f(1, t), color=VERT, lw=2.6, zorder=5, label="coupe x = 1 : pente −4 selon y")
    d = np.linspace(-0.9, 0.9, 2)
    ax.plot(1 + d, [1, 1], 6 - 2 * d, color=AMBRE, lw=1.8, ls="--", zorder=6)
    ax.plot([1, 1], 1 + d, 6 - 4 * d, color=VERT, lw=1.8, ls="--", zorder=6)
    ax.scatter([1], [1], [6], color=ENCRE, s=36, depthshade=False, zorder=7)
    ax.text(1.1, 1.1, 6.6, "(1, 1, 6)", color=ENCRE, fontsize=10, zorder=8)
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.set_zlabel("altitude f(x, y)")
    ax.set_xticks([-2, -1, 0, 1, 2])
    ax.set_yticks([-2, -1, 0, 1, 2])
    ax.set_zticks([-3, 0, 3, 6, 9])
    ax.view_init(elev=26, azim=-130)
    ax.set_box_aspect((1, 1, 0.75))
    ax.legend(loc="upper left", frameon=False, fontsize=10)
    enregistrer(fig, S7, "coupes.svg")


def gradient_lignes_niveau():
    """Cours 3 : lignes de niveau de x² + 3y² et gradients perpendiculaires ; au point (1, 1), (2, 6) ⟂ (3, −1)."""
    xs = np.linspace(-3, 3, 300)
    X, Y = np.meshgrid(xs, np.linspace(-2.2, 2.2, 300))
    fig, ax = plt.subplots(figsize=(6.6, 5))
    niveaux = [1, 2, 4, 6, 8]
    cs = ax.contour(X, Y, X**2 + 3 * Y**2, levels=niveaux, colors=[DOUX], linewidths=1)
    ax.clabel(cs, fontsize=8, fmt="%g")
    for angle in np.linspace(0, 2 * np.pi, 10, endpoint=False):
        p = np.array([2 * np.cos(angle), 2 / np.sqrt(3) * np.sin(angle)])  # sur l'ellipse f = 4
        if np.allclose(p, [1, 1], atol=0.35):
            continue
        g = np.array([2 * p[0], 6 * p[1]]) * 0.12
        fleche(ax, tuple(p), tuple(p + g), AMBRE, largeur=1.6)
    a = np.array([1.0, 1.0])
    fleche(ax, tuple(a), tuple(a + np.array([2, 6]) * 0.12), BLEU, largeur=2.4)
    tangente = np.array([3, -1]) / np.sqrt(10)
    ax.plot(*np.array([a - 0.9 * tangente, a + 0.9 * tangente]).T, color=VERT, lw=2, ls="--")
    ax.plot(*a, "o", color=ENCRE, ms=5)
    ax.text(1.35, 1.75, "∇f(1, 1) = (2, 6)", color=BLEU, fontsize=10, bbox=BOITE)
    ax.text(1.85, 0.25, "direction (3, −1)\npente nulle", color=VERT, fontsize=10, bbox=BOITE)
    ax.set_aspect("equal")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.set_title("f(x, y) = x² + 3y²", fontsize=11, color=ENCRE)
    enregistrer(fig, S7, "gradient-lignes-niveau.svg")


def zigzag():
    """Cours 3 : descente de gradient sur x² + 10y², pas 0,09, départ (−5 ; 1,5)."""
    X, Y = np.meshgrid(np.linspace(-5.6, 1.6, 300), np.linspace(-1.9, 1.9, 300))
    fig, ax = plt.subplots(figsize=(7, 3.8))
    ax.contour(X, Y, X**2 + 10 * Y**2, levels=[0.5, 2, 5, 10, 18, 28], colors=[DOUX], linewidths=0.9)
    p, chemin = np.array([-5.0, 1.5]), [np.array([-5.0, 1.5])]
    for _ in range(20):
        p = p - 0.09 * np.array([2 * p[0], 20 * p[1]])
        chemin.append(p.copy())
    chemin = np.array(chemin)
    ax.plot(chemin[:, 0], chemin[:, 1], "o-", color=BLEU, ms=3.5, lw=1.4, label="descente de gradient (pas 0,09)")
    ax.plot([0], [0], "*", color=VERT, ms=14)
    ax.text(-5.1, 1.62, "départ", color=BLEU, fontsize=10, bbox=BOITE)
    ax.text(0.15, -0.55, "minimum", color=VERT, fontsize=10, bbox=BOITE)
    ax.set_aspect("equal")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.set_title("f(x, y) = x² + 10y² : une vallée étroite", fontsize=11, color=ENCRE)
    ax.legend(loc="lower left", frameon=False, fontsize=10)
    enregistrer(fig, S7, "zigzag.svg")


def points_critiques():
    """Cours 4 : bol x² + y², dôme −x² − y², selle x² − y²."""
    fig = plt.figure(figsize=(12, 4))
    xs = np.linspace(-1.5, 1.5, 11)
    X, Y = np.meshgrid(xs, xs)
    cas = [(X**2 + Y**2, "minimum : x² + y²", VERT), (-(X**2) - Y**2, "maximum : −x² − y²", ROUGE),
           (X**2 - Y**2, "col : x² − y²", AMBRE)]
    for k, (Z, titre, couleur) in enumerate(cas):
        ax = fig.add_subplot(1, 3, k + 1, projection="3d", computed_zorder=False)
        ax.plot_surface(X, Y, Z, color=BLEU_CLAIR, edgecolor="white", lw=0.2, alpha=0.85)
        ax.scatter([0], [0], [0], color=couleur, s=70, depthshade=False, zorder=10)
        ax.set_title(titre, fontsize=11, color=couleur)
        ax.set_xticks([-1, 0, 1])
        ax.set_yticks([-1, 0, 1])
        ax.set_zticks([])
        ax.set_xlabel("x", fontsize=9)
        ax.set_ylabel("y", fontsize=9)
        ax.view_init(elev=24, azim=-55)
    enregistrer(fig, S7, "points-critiques.svg")


def col_et_minimum():
    """Cours 4 : lignes de niveau de x³ − 3x + y² ; minimum local (1, 0) et col (−1, 0)."""
    X, Y = np.meshgrid(np.linspace(-2.4, 2.4, 400), np.linspace(-2, 2, 400))
    Z = X**3 - 3 * X + Y**2
    fig, ax = plt.subplots(figsize=(6.6, 5))
    niveaux = [-1.8, -1.4, -0.8, 0, 1, 2, 3, 4.5]
    cs = ax.contour(X, Y, Z, levels=niveaux, colors=[DOUX], linewidths=0.9, linestyles="solid")
    ax.clabel(cs, levels=[0, 1, 3, 4.5], fontsize=8, fmt="%g")
    ax.contour(X, Y, Z, levels=[2], colors=[AMBRE], linewidths=1.8)
    ax.plot([1], [0], "*", color=VERT, ms=14)
    ax.plot([-1], [0], "X", color=AMBRE, ms=10)
    ax.text(0.45, -1.35, "minimum local (1, 0)\nf = −2", color=VERT, fontsize=10, bbox=BOITE)
    ax.text(-2.3, 0.35, "col (−1, 0)\nf = 2", color=AMBRE, fontsize=10, bbox=BOITE)
    ax.set_aspect("equal")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.set_title("f(x, y) = x³ − 3x + y²", fontsize=11, color=ENCRE)
    enregistrer(fig, S7, "col-et-minimum.svg")


def erreur_pas():
    """Cours 5 : erreur des différences avant et centrée sur la dérivée de x³ en 2, selon le pas h."""
    hs = 10.0 ** -np.arange(1, 15, 0.25)
    f = lambda x: x**3  # noqa: E731
    avant = np.abs((f(2 + hs) - f(2)) / hs - 12)
    centree = np.abs((f(2 + hs) - f(2 - hs)) / (2 * hs) - 12)
    fig, ax = plt.subplots(figsize=(6.6, 4.4))
    ax.loglog(hs, np.maximum(avant, 1e-16), "o-", color=AMBRE, ms=3, lw=1.4, label="différence avant")
    ax.loglog(hs, np.maximum(centree, 1e-16), "o-", color=BLEU, ms=3, lw=1.4, label="différence centrée")
    ax.invert_xaxis()
    ax.grid(True, color=GRILLE, lw=0.8, which="major")
    ax.set_xlabel("pas h (de plus en plus petit vers la droite)")
    ax.set_ylabel("erreur sur f′(2)")
    ax.text(1e-2, 2e-12, "erreur de Taylor\n(h trop grand)", color=DOUX, fontsize=10, ha="center", bbox=BOITE)
    ax.text(1e-12, 2e-12, "erreur d'arrondi\n(h trop petit)", color=DOUX, fontsize=10, ha="center", bbox=BOITE)
    ax.legend(loc="upper center", frameon=False, fontsize=10)
    ax.set_ylim(1e-13, 3)
    enregistrer(fig, S7, "erreur-pas.svg")


# ---------------------------------------------------------------- semaine 8

S8 = "bloc-1/semaine-08"


def noeud(ax, xy, texte_noeud, couleur=ENCRE, fond="white", taille=12):
    """Un nœud de graphe de calcul : une étiquette dans un cadre arrondi."""
    ax.text(*xy, texte_noeud, ha="center", va="center", fontsize=taille, color=couleur, zorder=3,
            bbox=dict(boxstyle="round,pad=0.45", fc=fond, ec=couleur, lw=1.4))


def arete(ax, debut, fin, valeur=None, gradient=None, decalage=0.0):
    """Une flèche de la passe avant, avec la valeur au-dessus et le gradient en dessous."""
    fleche(ax, debut, fin, DOUX, largeur=1.4, shrinkA=22, shrinkB=22)
    mx, my = (debut[0] + fin[0]) / 2, (debut[1] + fin[1]) / 2 + decalage
    if valeur is not None:
        ax.text(mx, my + 0.22, valeur, ha="center", fontsize=10, color=ENCRE, bbox=BOITE, zorder=4)
    if gradient is not None:
        ax.text(mx, my - 0.3, gradient, ha="center", fontsize=10, color=AMBRE, bbox=BOITE, zorder=4)


def jacobienne_polaire():
    """Cours 1 : grille (r, θ) et son image par les coordonnées polaires ; petit carré et parallélogramme de J."""
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 4.6), gridspec_kw={"width_ratios": [1, 1.15]})
    r0, t0, dr, dt = 2.0, np.pi / 6, 0.3, 0.15
    for r in np.arange(0.5, 3.01, 0.5):
        g.plot([r, r], [0, np.pi / 2], color=GRILLE, lw=1)
        t = np.linspace(0, np.pi / 2, 100)
        d.plot(r * np.cos(t), r * np.sin(t), color=GRILLE, lw=1)
    for t in np.linspace(0, np.pi / 2, 7):
        g.plot([0, 3], [t, t], color=GRILLE, lw=1)
        d.plot([0, 3 * np.cos(t)], [0, 3 * np.sin(t)], color=GRILLE, lw=1)
    carre = np.array([[r0, t0], [r0 + dr, t0], [r0 + dr, t0 + dt], [r0, t0 + dt], [r0, t0]])
    g.fill(carre[:, 0], carre[:, 1], color=AMBRE_CLAIR, ec=AMBRE, lw=1.6)
    g.annotate("petit rectangle\ndr × dθ", (r0 + dr, t0 + dt), (2.35, 1.15), color=AMBRE, fontsize=10,
               arrowprops=dict(arrowstyle="-", color=AMBRE), bbox=BOITE)
    g.set_xlim(0, 3.1)
    g.set_ylim(0, np.pi / 2 + 0.05)
    g.set_xlabel("r (distance)")
    g.set_ylabel("θ (angle, en radians)")
    g.set_title("avant : le plan (r, θ)", fontsize=11, color=ENCRE)
    # image exacte du rectangle
    bord = []
    for r, t in [(r0 + dr * u, t0) for u in np.linspace(0, 1, 20)] + [(r0 + dr, t0 + dt * u) for u in np.linspace(0, 1, 20)] + \
            [(r0 + dr * (1 - u), t0 + dt) for u in np.linspace(0, 1, 20)] + [(r0, t0 + dt * (1 - u)) for u in np.linspace(0, 1, 20)]:
        bord.append((r * np.cos(t), r * np.sin(t)))
    bord = np.array(bord)
    d.fill(bord[:, 0], bord[:, 1], color=AMBRE_CLAIR, ec=AMBRE, lw=1.6, label="image exacte")
    J = np.array([[np.cos(t0), -r0 * np.sin(t0)], [np.sin(t0), r0 * np.cos(t0)]])
    o = np.array([r0 * np.cos(t0), r0 * np.sin(t0)])
    par = np.array([o, o + J @ [dr, 0], o + J @ [dr, dt], o + J @ [0, dt], o])
    d.plot(par[:, 0], par[:, 1], color=BLEU, lw=1.6, ls="--", label="parallélogramme de J")
    d.annotate("aire ≈ r · dr · dθ", (o[0] - 0.05, o[1] + 0.2), (0.6, 2.2), color=BLEU, fontsize=10,
               arrowprops=dict(arrowstyle="-", color=BLEU), bbox=BOITE)
    d.set_aspect("equal")
    d.set_xlim(0, 3.1)
    d.set_ylim(0, 3.1)
    d.set_xlabel("x = r cos θ")
    d.set_ylabel("y = r sin θ")
    d.set_title("après : le plan (x, y)", fontsize=11, color=ENCRE)
    d.legend(loc="upper right", frameon=False, fontsize=10)
    fig.tight_layout()
    enregistrer(fig, S8, "jacobienne-polaire.svg")


def graphe_retropropagation():
    """Cours 2 : graphe du petit réseau, valeurs (avant) et gradients (arrière)."""
    fig, ax = plt.subplots(figsize=(10, 3.4))
    pos = {"x": (0, 1.6), "w1": (0, 0), "m1": (1.8, 0.8), "s": (3.6, 0.8), "w2": (3.6, -0.8),
           "m2": (5.4, 0.8), "L": (7.4, 0.8)}
    noeud(ax, pos["x"], "x = 1", DOUX)
    noeud(ax, pos["w1"], "w₁ = 0,5", BLEU, BLEU_CLAIR)
    noeud(ax, pos["m1"], "×")
    noeud(ax, pos["s"], "σ")
    noeud(ax, pos["w2"], "w₂ = 2", BLEU, BLEU_CLAIR)
    noeud(ax, pos["m2"], "×")
    noeud(ax, pos["L"], "(ŷ − 1)²")
    arete(ax, pos["x"], pos["m1"])
    arete(ax, pos["w1"], pos["m1"])
    ax.text(0, -0.6, "∂L/∂w₁ = 0,2302", ha="center", fontsize=10, color=AMBRE, bbox=BOITE)
    arete(ax, pos["m1"], pos["s"], "z₁ = 0,5", "0,2302")
    arete(ax, pos["s"], pos["m2"], "h = 0,6225", "0,9797")
    arete(ax, pos["w2"], pos["m2"])
    ax.text(3.6, -1.4, "∂L/∂w₂ = 0,3049", ha="center", fontsize=10, color=AMBRE, bbox=BOITE)
    arete(ax, pos["m2"], pos["L"], "ŷ = 1,2449", "0,4898")
    ax.text(8.6, 0.8, "L = 0,0600", fontsize=11, color=ENCRE, va="center", bbox=BOITE)
    ax.text(0.9, 2.3, "passe avant : valeurs →", fontsize=11, color=ENCRE)
    ax.text(5.4, 2.3, "← passe arrière : gradients", fontsize=11, color=AMBRE)
    ax.set_xlim(-0.8, 9.8)
    ax.set_ylim(-1.8, 2.6)
    ax.axis("off")
    enregistrer(fig, S8, "graphe-retropropagation.svg")


def formes_gradients():
    """Cours 3 : les formes de ∂L/∂W = 2 r xᵀ et de ∇ₓL = Wᵀ (2r)."""
    fig, ax = plt.subplots(figsize=(8.6, 4.6))

    def bloc(x, y, lignes, colonnes, nom, couleur, fond):
        c = 0.42
        ax.add_patch(plt.Rectangle((x, y - lignes * c), colonnes * c, lignes * c, fc=fond, ec=couleur, lw=1.5))
        for i in range(1, lignes):
            ax.plot([x, x + colonnes * c], [y - i * c] * 2, color=couleur, lw=0.5, alpha=0.5)
        for j in range(1, colonnes):
            ax.plot([x + j * c] * 2, [y, y - lignes * c], color=couleur, lw=0.5, alpha=0.5)
        ax.text(x + colonnes * c / 2, y + 0.18, nom, ha="center", fontsize=11, color=couleur)
        ax.text(x + colonnes * c / 2, y - lignes * c - 0.32, f"{lignes} × {colonnes}", ha="center", fontsize=9, color=DOUX)
        return x + colonnes * c

    fin = bloc(0, 4.2, 3, 2, "∂L/∂W", BLEU, BLEU_CLAIR)
    ax.text(fin + 0.35, 3.6, "=", fontsize=18, color=ENCRE, va="center")
    fin = bloc(fin + 0.9, 4.2, 3, 1, "2 r", AMBRE, AMBRE_CLAIR)
    ax.text(fin + 0.25, 3.6, "×", fontsize=16, color=ENCRE, va="center")
    bloc(fin + 0.8, 4.2, 1, 2, "xᵀ", VERT, "#dff0e6")
    ax.text(5.2, 3.6, "même forme que W :\nune ligne par sortie,\nune colonne par entrée", fontsize=10, color=DOUX, va="center")

    fin = bloc(0, 1.7, 2, 1, "∇ₓL", VERT, "#dff0e6")
    ax.text(fin + 0.35, 1.1, "=", fontsize=18, color=ENCRE, va="center")
    fin = bloc(fin + 0.9, 1.7, 2, 3, "Wᵀ", BLEU, BLEU_CLAIR)
    ax.text(fin + 0.25, 1.1, "×", fontsize=16, color=ENCRE, va="center")
    bloc(fin + 0.8, 1.7, 3, 1, "2 r", AMBRE, AMBRE_CLAIR)
    ax.text(5.2, 1.1, "même forme que x :\nle gradient revient\npar la transposée", fontsize=10, color=DOUX, va="center")
    ax.set_xlim(-0.3, 8.2)
    ax.set_ylim(-0.1, 4.7)
    ax.set_aspect("equal")
    ax.axis("off")
    enregistrer(fig, S8, "formes-gradients.svg")


def newton_gradient():
    """Cours 4 : sur x² + 10y², descente de gradient (zigzag) contre un pas de Newton."""
    X, Y = np.meshgrid(np.linspace(-5.6, 1.6, 300), np.linspace(-1.9, 1.9, 300))
    fig, ax = plt.subplots(figsize=(7, 3.8))
    ax.contour(X, Y, X**2 + 10 * Y**2, levels=[0.5, 2, 5, 10, 18, 28], colors=[DOUX], linewidths=0.9)
    p, chemin = np.array([-5.0, 1.5]), [np.array([-5.0, 1.5])]
    for _ in range(20):
        p = p - 0.09 * np.array([2 * p[0], 20 * p[1]])
        chemin.append(p.copy())
    chemin = np.array(chemin)
    ax.plot(chemin[:, 0], chemin[:, 1], "o-", color=BLEU, ms=3.5, lw=1.3, label="descente de gradient : 20 pas")
    fleche(ax, (-5, 1.5), (0, 0), AMBRE, largeur=2.4)
    ax.plot([], [], color=AMBRE, lw=2.4, label="Newton : 1 pas")
    ax.plot([0], [0], "*", color=VERT, ms=14, zorder=5)
    ax.text(-5.1, 1.62, "départ", color=ENCRE, fontsize=10, bbox=BOITE)
    ax.set_aspect("equal")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.set_title("f(x, y) = x² + 10y²", fontsize=11, color=ENCRE)
    ax.legend(loc="lower left", frameon=False, fontsize=10)
    enregistrer(fig, S8, "newton-gradient.svg")


def graphe_autodiff():
    """Cours 5 : f = (x + y) × x ; les gradients de x s'additionnent (5 + 2 = 7)."""
    fig, ax = plt.subplots(figsize=(8.6, 3.8))
    pos = {"x": (0, 1.8), "y": (0, -0.2), "a": (2.6, 0.8), "f": (5.4, 1.8)}
    noeud(ax, pos["x"], "x = 2\ngrad 5 + 2 = 7", BLEU, BLEU_CLAIR)
    noeud(ax, pos["y"], "y = 3\ngrad 2", BLEU, BLEU_CLAIR)
    noeud(ax, pos["a"], "+")
    noeud(ax, pos["f"], "×")
    arete(ax, pos["x"], pos["a"], gradient="2", decalage=-0.15)
    arete(ax, pos["y"], pos["a"], gradient="2", decalage=-0.1)
    arete(ax, pos["a"], pos["f"], "a = 5", "2")
    fleche(ax, pos["x"], pos["f"], DOUX, largeur=1.4, shrinkA=40, shrinkB=22)
    ax.text(2.7, 2.15, "x (deuxième usage)", ha="center", fontsize=10, color=ENCRE, bbox=BOITE)
    ax.text(2.7, 1.62, "5", ha="center", fontsize=10, color=AMBRE, bbox=BOITE)
    ax.text(6.7, 1.8, "f = 10\ngrad 1", fontsize=11, color=ENCRE, va="center", bbox=BOITE)
    ax.set_xlim(-1.2, 7.8)
    ax.set_ylim(-0.9, 2.7)
    ax.axis("off")
    enregistrer(fig, S8, "graphe-autodiff.svg")


# ---------------------------------------------------------------- semaine 9

S9 = "bloc-1/semaine-09"


def frequences_bayes():
    """Cours 1 : 1 000 personnes ; 20 malades dont 18 positifs, 49 faux positifs parmi les 980 saines."""
    rng = np.random.default_rng(3)
    colonnes, lignes = 50, 20
    xs, ys = np.meshgrid(np.arange(colonnes), np.arange(lignes))
    xs, ys = xs.ravel(), lignes - 1 - ys.ravel()
    ordre = rng.permutation(1000)
    malades = ordre[:20]
    vrais_positifs = malades[:18]
    faux_positifs = ordre[20:69]
    fig, ax = plt.subplots(figsize=(9.5, 4.6))
    sains = np.setdiff1d(np.arange(1000), malades)
    ax.scatter(xs[sains], ys[sains], s=16, color=GRILLE, zorder=2)
    ax.scatter(xs[malades], ys[malades], s=26, color=ROUGE, zorder=3)
    positifs = np.concatenate([vrais_positifs, faux_positifs])
    ax.scatter(xs[positifs], ys[positifs], s=120, facecolors="none", edgecolors=ENCRE, linewidths=1.3, zorder=4)
    ax.scatter([], [], s=26, color=ROUGE, label="malade (20)")
    ax.scatter([], [], s=16, color=GRILLE, label="sain (980)")
    ax.scatter([], [], s=120, facecolors="none", edgecolors=ENCRE, label="test positif (18 + 49 = 67)")
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.02), ncol=3, frameon=False, fontsize=10)
    ax.set_title("1 000 personnes testées : parmi les 67 positifs, 18 sont malades (≈ 27 %)", fontsize=11, color=ENCRE)
    ax.set_xlim(-1, colonnes)
    ax.set_ylim(-1, lignes)
    ax.set_aspect("equal")
    ax.axis("off")
    enregistrer(fig, S9, "frequences-bayes.svg")


def loi_deux_des():
    """Cours 2 : loi de la somme de deux dés et sa fonction de répartition."""
    k = np.arange(2, 13)
    p = np.minimum(k - 1, 13 - k) / 36
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 3.8))
    g.bar(k, p, width=0.55, color=BLEU)
    g.set_xticks(k)
    g.set_yticks(np.arange(0, 7) / 36, [f"{i}/36" for i in range(7)])
    g.set_xlabel("somme k")
    g.set_title("loi : P(S = k)", fontsize=11, color=ENCRE)
    g.grid(True, axis="y", color=GRILLE, lw=0.8)
    F = np.cumsum(p)
    d.step(np.concatenate([[1], k, [13]]), np.concatenate([[0], F, [1]]), where="post", color=AMBRE, lw=2)
    d.plot(k, F, "o", color=AMBRE, ms=5)
    d.set_xticks(k)
    d.set_xlim(1, 13)
    d.set_ylim(0, 1.05)
    d.set_xlabel("x")
    d.set_title("fonction de répartition : F(x) = P(S ≤ x)", fontsize=11, color=ENCRE)
    d.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S9, "loi-deux-des.svg")


def trois_lois():
    """Cours 3 : Bernoulli(0,3), binomiale(10 ; 0,3), Poisson(3) contre binomiale(1000 ; 0,003)."""
    from scipy.stats import binom, poisson

    fig, axes = plt.subplots(1, 3, figsize=(11, 3.6), sharey=True)
    axes[0].bar([0, 1], [0.7, 0.3], width=0.5, color=BLEU)
    axes[0].set_xticks([0, 1])
    axes[0].set_title("Bernoulli, p = 0,3", fontsize=11, color=ENCRE)
    k = np.arange(11)
    axes[1].bar(k, binom.pmf(k, 10, 0.3), width=0.6, color=BLEU)
    axes[1].set_xticks(k)
    axes[1].set_title("binomiale, n = 10, p = 0,3", fontsize=11, color=ENCRE)
    k = np.arange(11)
    axes[2].bar(k, poisson.pmf(k, 3), width=0.6, color=VERT, label="Poisson, λ = 3")
    axes[2].plot(k, binom.pmf(k, 1000, 0.003), "o", color=AMBRE, ms=6, label="binomiale, n = 1 000, p = 0,003")
    axes[2].set_xticks(k)
    axes[2].set_title("Poisson ≈ binomiale (n grand, p petit)", fontsize=11, color=ENCRE)
    axes[2].legend(frameon=False, fontsize=9, loc="upper right")
    for ax in axes:
        ax.grid(True, axis="y", color=GRILLE, lw=0.8)
        ax.set_xlabel("k")
    axes[0].set_ylabel("P(X = k)")
    fig.tight_layout()
    enregistrer(fig, S9, "trois-lois.svg")


def meme_esperance():
    """Cours 4 : dé ordinaire et dé truqué (1 ou 6), même espérance 3,5, écarts-types 1,71 et 2,5."""
    fig, axes = plt.subplots(2, 1, figsize=(7, 4.8), sharex=True)
    cas = [(np.arange(1, 7), np.full(6, 1 / 6), "dé ordinaire : σ ≈ 1,71", BLEU),
           (np.array([1, 6]), np.array([0.5, 0.5]), "dé truqué (1 ou 6) : σ = 2,5", AMBRE)]
    for ax, (x, p, titre, couleur) in zip(axes, cas):
        ax.bar(x, p, width=0.5, color=couleur)
        ax.plot([3.5], [-0.035], marker="^", color=ENCRE, ms=13, clip_on=False)
        ax.annotate("espérance 3,5", (3.5, -0.035), (3.95, 0.33), color=ENCRE, fontsize=10,
                    arrowprops=dict(arrowstyle="-", color=DOUX), bbox=BOITE)
        ax.axhline(0, color=DOUX, lw=1.2)
        ax.set_ylim(-0.06, 0.6)
        ax.set_title(titre, fontsize=11, color=couleur)
        ax.set_yticks([0, 1 / 6, 0.5], ["0", "1/6", "1/2"])
        ax.grid(True, axis="y", color=GRILLE, lw=0.8)
    axes[1].set_xticks(range(1, 7))
    axes[1].set_xlabel("valeur")
    fig.tight_layout()
    enregistrer(fig, S9, "meme-esperance.svg")


def convergence_pi():
    """Cours 5 : estimation de π par Monte-Carlo selon N, avec la bande ± 2 écarts-types."""
    rng = np.random.default_rng(0)
    N = 1_000_000
    points = rng.random((N, 2))
    dedans = ((points**2).sum(axis=1) <= 1).cumsum()
    ns = np.unique(np.logspace(1, 6, 400).astype(int))
    estim = 4 * dedans[ns - 1] / ns
    sigma = 4 * np.sqrt(np.pi / 4 * (1 - np.pi / 4) / ns)
    fig, ax = plt.subplots(figsize=(7.2, 4))
    ax.fill_between(ns, np.pi - 2 * sigma, np.pi + 2 * sigma, color=GRILLE, alpha=0.8, label="π ± 2 écarts-types")
    ax.plot(ns, estim, color=BLEU, lw=1.6, label="estimation de Monte-Carlo")
    ax.axhline(np.pi, color=AMBRE, lw=1.4, ls="--", label="π")
    ax.set_xscale("log")
    ax.set_ylim(2.6, 3.7)
    ax.set_xlabel("nombre de fléchettes N")
    ax.set_ylabel("estimation de π")
    ax.legend(frameon=False, fontsize=10, loc="upper right")
    ax.grid(True, color=GRILLE, lw=0.8)
    enregistrer(fig, S9, "convergence-pi.svg")


# ---------------------------------------------------------------- semaine 10

S10 = "bloc-1/semaine-10"


def densite_aire():
    """Cours 1 : histogramme normalisé de √U contre la densité 2x ; aire P(X ≤ 0,5) = 0,25."""
    rng = np.random.default_rng(0)
    X = np.sqrt(rng.random(100_000))
    xs = np.linspace(0, 1, 100)
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 3.8), sharey=True)
    g.hist(X, bins=25, range=(0, 1), density=True, color=BLEU_CLAIR, edgecolor="white")
    g.plot(xs, 2 * xs, color=AMBRE, lw=2.4, label="densité f(x) = 2x")
    g.set_title("histogramme normalisé de 100 000 valeurs", fontsize=11, color=ENCRE)
    g.legend(frameon=False, fontsize=10, loc="upper left")
    d.plot(xs, 2 * xs, color=AMBRE, lw=2.4)
    zone = xs[xs <= 0.5]
    d.fill_between(zone, 0, 2 * zone, color=AMBRE_CLAIR)
    d.text(0.33, 0.22, "aire = 0,25", fontsize=11, color=ENCRE, bbox=BOITE)
    d.set_title("P(X ≤ 0,5) : l'aire sous la courbe", fontsize=11, color=ENCRE)
    for ax in (g, d):
        ax.set_xlim(0, 1)
        ax.set_ylim(0, 2.15)
        ax.set_xlabel("x")
        ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S10, "densite-aire.svg")


def trois_densites():
    """Cours 2 : uniforme, exponentielle, normale ; règle 68-95-99,7."""
    from scipy.stats import norm

    fig, (g, d) = plt.subplots(1, 2, figsize=(10.5, 3.9))
    xs = np.linspace(-0.5, 5, 600)
    g.plot(xs, np.where((xs >= 0) & (xs <= 4), 0.25, 0), color=BLEU, lw=2.2, label="uniforme sur [0, 4]")
    g.plot(xs[xs >= 0], np.exp(-xs[xs >= 0]), color=AMBRE, lw=2.2, label="exponentielle, λ = 1")
    g.plot(xs, norm.pdf(xs, 2, 0.7), color=VERT, lw=2.2, label="normale, μ = 2, σ = 0,7")
    g.set_ylim(0, 1.05)
    g.legend(frameon=False, fontsize=9.5)
    g.set_title("trois densités", fontsize=11, color=ENCRE)
    g.grid(True, color=GRILLE, lw=0.8)
    z = np.linspace(-4, 4, 800)
    d.plot(z, norm.pdf(z), color=ENCRE, lw=2)
    for k, couleur, texte_k in [(3, "#e8e8e3", "99,7 %"), (2, BLEU_CLAIR, "95 %"), (1, AMBRE_CLAIR, "68 %")]:
        zone = z[np.abs(z) <= k]
        d.fill_between(zone, 0, norm.pdf(zone), color=couleur)
    d.text(0, 0.17, "68 %", ha="center", fontsize=11, color=ENCRE)
    d.annotate("95 %", (-1.5, 0.06), (-3.6, 0.25), fontsize=11, color=ENCRE, arrowprops=dict(arrowstyle="-", color=DOUX))
    d.annotate("99,7 %", (2.5, 0.01), (2.6, 0.2), fontsize=11, color=ENCRE, arrowprops=dict(arrowstyle="-", color=DOUX))
    d.set_xticks([-3, -2, -1, 0, 1, 2, 3], ["−3σ", "−2σ", "−σ", "μ", "+σ", "+2σ", "+3σ"])
    d.set_ylim(0, 0.45)
    d.set_title("la règle des 68-95-99,7", fontsize=11, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S10, "trois-densites.svg")


def correlations():
    """Cours 3 : nuages de corrélations −0,8, 0, 0,5, 0,95 et une parabole de corrélation ≈ 0."""
    rng = np.random.default_rng(1)
    fig, axes = plt.subplots(1, 5, figsize=(12.5, 2.9))
    for ax, rho in zip(axes[:4], [-0.8, 0, 0.5, 0.95]):
        pts = rng.multivariate_normal([0, 0], [[1, rho], [rho, 1]], size=150)
        ax.plot(pts[:, 0], pts[:, 1], "o", ms=2.6, color=BLEU, mew=0)
        ax.set_title(f"ρ = {rho:g}".replace(".", ",").replace("-", "−"), fontsize=11, color=ENCRE)
    x = rng.normal(size=150)
    y = x**2 + rng.normal(scale=0.3, size=150)
    axes[4].plot(x, y, "o", ms=2.6, color=AMBRE, mew=0)
    axes[4].set_title(f"y ≈ x² : ρ = {np.corrcoef(x, y)[0, 1]:.2f}".replace(".", ","), fontsize=11, color=ENCRE)
    for ax in axes:
        ax.set_xticks([])
        ax.set_yticks([])
    fig.tight_layout()
    enregistrer(fig, S10, "correlations.svg")


def normale_bivariee():
    """Cours 3 : (taille, poids) ~ N((170, 70), [[49, 49], [49, 100]]) ; ellipses et vecteurs propres."""
    rng = np.random.default_rng(0)
    mu = np.array([170, 70])
    Sigma = np.array([[49, 49], [49, 100]])
    pts = rng.multivariate_normal(mu, Sigma, size=400)
    fig, ax = plt.subplots(figsize=(6.4, 5))
    ax.plot(pts[:, 0], pts[:, 1], "o", ms=2.4, color=BLEU, mew=0, alpha=0.6)
    valeurs, vecteurs = np.linalg.eigh(Sigma)
    t = np.linspace(0, 2 * np.pi, 200)
    for k in (1, 2, 3):
        cercle = np.stack([np.cos(t), np.sin(t)])
        ell = mu[:, None] + vecteurs @ (k * np.sqrt(valeurs)[:, None] * cercle)
        ax.plot(ell[0], ell[1], color=ENCRE, lw=1.2)
    for v, lam, couleur in zip(vecteurs.T, valeurs, [VERT, AMBRE]):
        fin = mu + 2 * np.sqrt(lam) * v * (1 if v[1] >= 0 else -1)
        fleche(ax, tuple(mu), tuple(fin), couleur, largeur=2.4)
    ax.text(178, 98, "axe principal\nλ ≈ 129,7", fontsize=10, color=AMBRE, bbox=BOITE)
    ax.text(150, 82, "λ ≈ 19,3", fontsize=10, color=VERT, bbox=BOITE)
    ax.set_xlabel("taille (cm)")
    ax.set_ylabel("poids (kg)")
    ax.set_aspect("equal")
    ax.grid(True, color=GRILLE, lw=0.8)
    enregistrer(fig, S10, "normale-bivariee.svg")


def loi_grands_nombres():
    """Cours 4 : moyennes courantes de cinq suites de lancers de dé, et l'entonnoir ± 2 erreurs types."""
    rng = np.random.default_rng(2)
    n = np.arange(1, 10_001)
    fig, ax = plt.subplots(figsize=(7.2, 4))
    couleurs = [BLEU, AMBRE, VERT, ROUGE, "#7a5cc8"]
    for c in couleurs:
        des = rng.integers(1, 7, size=10_000)
        idx = np.unique(np.logspace(0, 4, 300).astype(int)) - 1
        ax.plot(n[idx], (des.cumsum() / n)[idx], color=c, lw=1.2, alpha=0.9)
    n = np.unique(np.logspace(0, 4, 300).astype(int))
    et = np.sqrt(35 / 12 / n)
    ax.plot(n, 3.5 + 2 * et, color=DOUX, ls="--", lw=1)
    ax.plot(n, 3.5 - 2 * et, color=DOUX, ls="--", lw=1)
    ax.axhline(3.5, color=ENCRE, lw=1.4)
    ax.set_xscale("log")
    ax.set_ylim(1, 6)
    ax.set_xlabel("nombre de lancers n")
    ax.set_ylabel("moyenne des n premiers lancers")
    ax.text(1.3e3, 4.3, "espérance 3,5 ± 2 erreurs types", fontsize=10, color=DOUX, bbox=BOITE)
    ax.grid(True, color=GRILLE, lw=0.8)
    enregistrer(fig, S10, "loi-grands-nombres.svg")


def tcl_exponentielle():
    """Cours 5 : moyennes de n exponentielles (n = 1, 2, 5, 30) contre la normale de même moyenne et écart-type."""
    from scipy.stats import norm

    rng = np.random.default_rng(0)
    fig, axes = plt.subplots(1, 4, figsize=(12, 3.1))
    for ax, k in zip(axes, [1, 2, 5, 30]):
        m = rng.exponential(size=(100_000, k)).mean(axis=1)
        ax.hist(m, bins=60, range=(0, 3.5), density=True, color=BLEU, alpha=0.35, edgecolor="white", lw=0.3)
        xs = np.linspace(0, 3.5, 300)
        ax.plot(xs, norm.pdf(xs, 1, 1 / np.sqrt(k)), color=AMBRE, lw=2)
        ax.set_title(f"n = {k}", fontsize=11, color=ENCRE)
        ax.set_yticks([])
        ax.set_xlabel("moyenne")
    fig.tight_layout()
    enregistrer(fig, S10, "tcl-exponentielle.svg")


# ---------------------------------------------------------------- semaine 11

S11 = "bloc-1/semaine-11"


def cibles_biais_variance():
    """Cours 1 : quatre cibles, biais faible ou fort, variance faible ou forte."""
    rng = np.random.default_rng(5)
    fig, axes = plt.subplots(2, 2, figsize=(6.6, 6.6))
    cas = [(0, 0.15, "biais faible, variance faible"), (0.55, 0.15, "biais fort, variance faible"),
           (0, 0.5, "biais faible, variance forte"), (0.55, 0.5, "biais fort, variance forte")]
    for ax, (decalage, dispersion, titre) in zip(axes.ravel(), cas):
        for r, c in [(1.5, "#f1f1ec"), (1.0, "#dfe3f7"), (0.5, BLEU_CLAIR), (0.15, AMBRE_CLAIR)]:
            ax.add_patch(plt.Circle((0, 0), r, color=c, ec=DOUX, lw=0.8))
        pts = rng.normal(0, dispersion, size=(15, 2)) + np.array([decalage, decalage * 0.8])
        ax.plot(pts[:, 0], pts[:, 1], "o", ms=5, color=ROUGE, mew=0)
        ax.set_xlim(-1.6, 1.6)
        ax.set_ylim(-1.6, 1.6)
        ax.set_aspect("equal")
        ax.axis("off")
        ax.set_title(titre, fontsize=10.5, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S11, "cibles-biais-variance.svg")


def vraisemblance_clics():
    """Cours 2 : L(p) = p^7 (1 − p)^13 et sa log-vraisemblance, maximum en 0,35."""
    p = np.linspace(0.005, 0.995, 400)
    L = p**7 * (1 - p) ** 13
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 3.7))
    g.plot(p, L * 1e6, color=BLEU, lw=2.2)
    g.axvline(0.35, color=AMBRE, ls="--", lw=1.4)
    g.set_xlabel("p")
    g.set_ylabel("L(p)   (× 10⁻⁶)")
    g.set_title("vraisemblance", fontsize=11, color=ENCRE)
    d.plot(p, np.log(L), color=BLEU, lw=2.2)
    d.axvline(0.35, color=AMBRE, ls="--", lw=1.4)
    d.set_ylim(-40, -10)
    d.set_xlabel("p")
    d.set_title("log-vraisemblance", fontsize=11, color=ENCRE)
    d.text(0.38, -36, "maximum en p = 0,35", fontsize=10, color=AMBRE, bbox=BOITE)
    for ax in (g, d):
        ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S11, "vraisemblance-clics.svg")


def pertes():
    """Cours 3 : erreur quadratique et absolue ; entropie croisée pour un exemple positif."""
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 3.8))
    e = np.linspace(-3.2, 3.2, 300)
    g.plot(e, e**2, color=BLEU, lw=2.2, label="erreur quadratique (bruit normal)")
    g.plot(e, np.abs(e), color=AMBRE, lw=2.2, label="erreur absolue (bruit de Laplace)")
    g.set_xlabel("écart y − ŷ")
    g.set_ylim(0, 10.5)
    g.legend(frameon=False, fontsize=9.5, loc="upper center")
    g.set_title("régression", fontsize=11, color=ENCRE)
    p = np.linspace(0.01, 1, 300)
    d.plot(p, -np.log(p), color=VERT, lw=2.2)
    for v in (0.1, 0.5, 0.9):
        d.plot([v], [-np.log(v)], "o", color=ENCRE, ms=5)
        d.annotate(f"{-np.log(v):.2f}".replace(".", ","), (v, -np.log(v)), (v + 0.04, -np.log(v) + 0.25), fontsize=9.5, color=ENCRE)
    d.set_xlabel("probabilité prédite p̂ pour un exemple positif")
    d.set_ylabel("perte − ln p̂")
    d.set_ylim(0, 4.7)
    d.set_title("classification : entropie croisée", fontsize=11, color=ENCRE)
    for ax in (g, d):
        ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S11, "pertes.svg")


def l1_l2():
    """Cours 4 : ellipses de l'erreur contre le disque (L2) et le losange (L1)."""
    fig, axes = plt.subplots(1, 2, figsize=(9.4, 4.6))
    centre = np.array([1.6, 2.4])
    A = np.array([[1.0, 0.6], [0.6, 1.4]])
    W1, W2 = np.meshgrid(np.linspace(-2.2, 3.4, 300), np.linspace(-2.2, 3.4, 300))
    D = np.stack([W1 - centre[0], W2 - centre[1]])
    Q = A[0, 0] * D[0] ** 2 + 2 * A[0, 1] * D[0] * D[1] + A[1, 1] * D[1] ** 2
    for ax, titre in zip(axes, ["ridge (L2) : un disque", "lasso (L1) : un losange"]):
        ax.contour(W1, W2, Q, levels=[0.3, 1.0, 2.0, 3.3, 4.9], colors=[DOUX], linewidths=0.9)
        ax.plot(*centre, "o", color=ENCRE, ms=5)
        ax.text(centre[0] + 0.1, centre[1] + 0.15, "moindres carrés", fontsize=9.5, color=ENCRE)
        ax.axhline(0, color=GRILLE, lw=1)
        ax.axvline(0, color=GRILLE, lw=1)
        ax.set_aspect("equal")
        ax.set_xlim(-2.2, 3.4)
        ax.set_ylim(-2.2, 3.4)
        ax.set_xlabel("w₁")
        ax.set_ylabel("w₂")
        ax.set_title(titre, fontsize=11, color=ENCRE)
    t = np.linspace(0, 2 * np.pi, 300)
    axes[0].fill(1.3 * np.cos(t), 1.3 * np.sin(t), color=BLEU_CLAIR, ec=BLEU, lw=1.6)
    # point de contact numérique sur le disque
    angles = np.linspace(0, 2 * np.pi, 4000)
    pts = 1.3 * np.stack([np.cos(angles), np.sin(angles)])
    d = pts - centre[:, None]
    q = A[0, 0] * d[0] ** 2 + 2 * A[0, 1] * d[0] * d[1] + A[1, 1] * d[1] ** 2
    contact = pts[:, q.argmin()]
    axes[0].plot(*contact, "o", color=ROUGE, ms=7, zorder=5)
    axes[0].contour(W1, W2, Q, levels=[q.min()], colors=[ROUGE], linewidths=1.6)
    axes[1].fill([1.3, 0, -1.3, 0], [0, 1.3, 0, -1.3], color=AMBRE_CLAIR, ec=AMBRE, lw=1.6)
    u = np.linspace(0, 1, 4000)
    bord = np.concatenate([np.stack([1.3 * (1 - u), 1.3 * u]), np.stack([-1.3 * u, 1.3 * (1 - u)]),
                           np.stack([-1.3 * (1 - u), -1.3 * u]), np.stack([1.3 * u, -1.3 * (1 - u)])], axis=1)
    d = bord - centre[:, None]
    q1 = A[0, 0] * d[0] ** 2 + 2 * A[0, 1] * d[0] * d[1] + A[1, 1] * d[1] ** 2
    coin = bord[:, q1.argmin()]
    axes[1].contour(W1, W2, Q, levels=[q1.min()], colors=[ROUGE], linewidths=1.6)
    axes[1].plot(*coin, "o", color=ROUGE, ms=7, zorder=5)
    axes[1].text(0.12, 0.95, "w₁ = 0", fontsize=10, color=ROUGE, bbox=BOITE)
    fig.tight_layout()
    enregistrer(fig, S11, "l1-l2.svg")


# ---------------------------------------------------------------- semaine 12

S12 = "bloc-1/semaine-12"


def ic_simulation():
    """Cours 1 : cent intervalles de confiance à 95 % autour de la vraie moyenne 10."""
    from scipy import stats

    rng = np.random.default_rng(4)
    fig, ax = plt.subplots(figsize=(8, 5.2))
    t = stats.t.ppf(0.975, 29)
    manques = 0
    for i in range(100):
        x = rng.normal(10, 2, 30)
        m, h = x.mean(), t * x.std(ddof=1) / np.sqrt(30)
        ok = m - h < 10 < m + h
        manques += not ok
        ax.plot([m - h, m + h], [i, i], color=BLEU if ok else ROUGE, lw=1.6 if ok else 2.2)
        ax.plot([m], [i], "o", color=BLEU if ok else ROUGE, ms=2.5, mew=0)
    ax.axvline(10, color=AMBRE, lw=2)
    ax.set_yticks([])
    ax.set_xlabel("intervalle de confiance à 95 % de chaque échantillon")
    ax.set_title(f"100 échantillons de 30 valeurs : {100 - manques} intervalles contiennent la vraie moyenne (10)",
                 fontsize=11, color=ENCRE)
    ax.grid(True, axis="x", color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S12, "ic-simulation.svg")


def p_valeur():
    """Cours 2 : loi binomiale B(100 ; 0,5), queues au-delà de 60 et en deçà de 40."""
    from scipy import stats

    k = np.arange(25, 76)
    pk = stats.binom.pmf(k, 100, 0.5)
    queue = (k >= 60) | (k <= 40)
    fig, ax = plt.subplots(figsize=(8.5, 3.8))
    ax.bar(k[~queue], pk[~queue], width=0.85, color=DOUX)
    ax.bar(k[queue], pk[queue], width=0.85, color=ROUGE)
    ax.axvline(50, color=ENCRE, lw=1, ls=":")
    ax.text(63, 0.05, "60 faces ou plus\n40 faces ou moins\nprobabilité totale ≈ 0,057", fontsize=10, color=ROUGE, bbox=BOITE)
    ax.set_xlabel("nombre de faces sur 100 lancers (pièce équilibrée)")
    ax.set_ylabel("probabilité")
    ax.grid(True, axis="y", color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S12, "p-valeur.svg")


def ab_test():
    """Cours 3 : incertitude sur les taux de conversion de A (5 %) et B (6,25 %)."""
    from scipy import stats

    x = np.linspace(0.035, 0.08, 400)
    fig, ax = plt.subplots(figsize=(8.5, 3.8))
    for taux, nom, couleur in [(0.05, "A : 200 / 4 000", DOUX), (0.0625, "B : 250 / 4 000", BLEU)]:
        es = np.sqrt(taux * (1 - taux) / 4000)
        y = stats.norm.pdf(x, taux, es)
        ax.plot(x * 100, y, color=couleur, lw=2.2, label=nom)
        ax.fill_between(x * 100, y, color=couleur, alpha=0.18)
    ax.set_xlabel("taux de conversion (%)")
    ax.set_yticks([])
    ax.legend(frameon=False, fontsize=10)
    ax.grid(True, axis="x", color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S12, "ab-test.svg")


def bootstrap_medianes():
    """Cours 4 : 10 000 médianes bootstrap des 12 délais de livraison."""
    d = np.array([2, 3, 3, 4, 4, 5, 5, 6, 7, 9, 14, 21])
    rng = np.random.default_rng(42)
    med = np.median(d[rng.integers(0, len(d), size=(10_000, len(d)))], axis=1)
    valeurs, effectifs = np.unique(med, return_counts=True)
    fig, ax = plt.subplots(figsize=(8.5, 3.8))
    ax.bar(valeurs, effectifs, width=0.4, color=BLEU)
    bas, haut = np.percentile(med, [2.5, 97.5])
    for v in (bas, haut):
        ax.axvline(v, color=AMBRE, lw=2, ls="--")
    ax.text(haut + 0.3, effectifs.max() * 0.8, f"intervalle à 95 % :\n[{bas:g} ; {haut:g}] jours".replace(".", ","),
            fontsize=10, color=AMBRE, bbox=BOITE)
    ax.set_xlabel("médiane de l'échantillon bootstrap (jours)")
    ax.set_ylabel("nombre d'échantillons")
    ax.grid(True, axis="y", color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S12, "bootstrap-medianes.svg")


def beta_posterior():
    """Cours 5 : a priori Beta(2, 38), vraisemblance de 7/20, a posteriori Beta(9, 51)."""
    from scipy import stats

    p = np.linspace(0.001, 0.7, 500)
    fig, ax = plt.subplots(figsize=(8.5, 3.9))
    a_priori = stats.beta.pdf(p, 2, 38)
    vrais = stats.beta.pdf(p, 8, 14)  # vraisemblance normalisée
    post = stats.beta.pdf(p, 9, 51)
    ax.plot(p, a_priori, color=DOUX, lw=2, ls="--", label="a priori Beta(2, 38)")
    ax.plot(p, vrais, color=AMBRE, lw=2.2, label="vraisemblance : 7 clics sur 20")
    ax.plot(p, post, color=BLEU, lw=2.6, label="a posteriori Beta(9, 51)")
    ax.set_xlabel("proportion de clics p")
    ax.set_ylabel("densité")
    ax.legend(frameon=False, fontsize=10)
    ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S12, "beta-posterior.svg")


# ---------------------------------------------------------------- semaine 13

S13 = "bloc-1/semaine-13"


def convexe_non_convexe():
    """Cours 1 : x⁴ − 4x² + x (deux creux) et une parabole convexe avec une corde."""
    f = lambda x: x**4 - 4 * x**2 + x
    df = lambda x: 4 * x**3 - 8 * x + 1
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 3.9))
    x = np.linspace(-2.2, 2.1, 400)
    g.plot(x, f(x), color=ENCRE, lw=2.2)
    for depart, couleur in [(-2.0, BLEU), (2.0, AMBRE)]:
        xs = [depart]
        for _ in range(12):
            xs.append(xs[-1] - 0.02 * df(xs[-1]))
        xs = np.array(xs)
        g.plot(xs, f(xs), "o-", color=couleur, ms=4, lw=1.2, mew=0)
    g.annotate("minimum global", (-1.47, f(-1.47)), (-1.3, -7.2), fontsize=10, color=BLEU, ha="center")
    g.annotate("minimum local", (1.35, f(1.35)), (1.25, -4.6), fontsize=10, color=AMBRE, ha="center")
    g.set_ylim(-8, 8)
    g.set_title("non convexe : la descente s'arrête dans le creux le plus proche", fontsize=10.5, color=ENCRE)
    x = np.linspace(-2, 2, 200)
    d.plot(x, x**2 + 0.3 * x, color=ENCRE, lw=2.2)
    a, b = -1.6, 1.3
    d.plot([a, b], [a**2 + 0.3 * a, b**2 + 0.3 * b], "o-", color=VERT, lw=1.8, ms=5)
    d.text(-0.3, 2.6, "corde au-dessus de la courbe", fontsize=10, color=VERT, ha="center", bbox=BOITE)
    d.set_title("convexe : un seul creux", fontsize=10.5, color=ENCRE)
    for ax in (g, d):
        ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S13, "convexe-non-convexe.svg")


def taux_apprentissage():
    """Cours 2 : descente sur w² avec η = 0,01, 0,1 et 1,1 ; courbes de perte."""
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 3.9))
    w = np.linspace(-7.5, 7.5, 300)
    g.plot(w, w**2, color=GRILLE, lw=1.5)
    for eta, couleur, nom, depart in [(0.01, DOUX, "η = 0,01", -5.0), (0.1, BLEU, "η = 0,1", 5.0), (1.1, ROUGE, "η = 1,1", 2.0)]:
        ws = [depart]
        for _ in range(15 if eta < 1 else 6):
            ws.append(ws[-1] * (1 - 2 * eta))
        ws = np.array(ws)
        g.plot(ws, ws**2, "o-", color=couleur, ms=4.5, lw=1, mew=0, label=nom)
        t = np.arange(40)
        d.semilogy(t, (5 * (1 - 2 * eta) ** t) ** 2, color=couleur, lw=2.2, label=nom)
    g.set_ylim(-1, 56)
    g.set_xlabel("w")
    g.legend(frameon=False, fontsize=9.5, loc="upper center")
    d.set_ylim(1e-6, 1e8)
    d.set_xlabel("étape")
    d.set_ylabel("perte w²")
    d.legend(frameon=False, fontsize=9.5)
    for ax in (g, d):
        ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S13, "taux-apprentissage.svg")


def sgd_trajectoires():
    """Cours 3 : trajectoires de la descente complète et des mini-lots ; perte selon les exemples vus."""
    rng = np.random.default_rng(0)
    n = 2000
    X = rng.normal(size=(n, 2)) * np.array([1.0, 0.4])
    y = X @ np.array([2.0, -3.0]) + rng.normal(0, 1, n)
    perte = lambda w: np.mean((X @ w - y) ** 2)
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 4.1))
    a, b = np.meshgrid(np.linspace(-1, 4, 120), np.linspace(-5, 1, 120))
    Z = np.array([[perte(np.array([u, v])) for u, v in zip(lu, lv)] for lu, lv in zip(a, b)])
    g.contour(a, b, Z, levels=12, colors=GRILLE, linewidths=0.9)
    w = np.zeros(2)
    complet = [w.copy()]
    for _ in range(30):
        w = w - 0.3 * 2 / n * X.T @ (X @ w - y)
        complet.append(w.copy())
    w = np.zeros(2)
    lots = [w.copy()]
    for _ in range(150):
        i = rng.integers(0, n, 16)
        w = w - 0.05 * 2 / 16 * X[i].T @ (X[i] @ w - y[i])
        lots.append(w.copy())
    complet, lots = np.array(complet), np.array(lots)
    g.plot(lots[:, 0], lots[:, 1], "-", color=AMBRE, lw=1, label="mini-lots de 16")
    g.plot(complet[:, 0], complet[:, 1], "o-", color=BLEU, ms=3, lw=1.5, mew=0, label="descente complète")
    g.plot([2], [-3], "*", color=ENCRE, ms=12)
    g.legend(frameon=False, fontsize=9.5, loc="lower left")
    g.set_xlabel("w₁")
    g.set_ylabel("w₂")
    vus_complet = np.arange(len(complet)) * n
    vus_lots = np.arange(len(lots)) * 16
    d.plot(vus_complet[:6], [perte(w) for w in complet[:6]], "o-", color=BLEU, lw=2, ms=4, mew=0, label="descente complète")
    d.plot(vus_lots, [perte(w) for w in lots], color=AMBRE, lw=1.3, label="mini-lots de 16")
    d.set_xlabel("exemples parcourus")
    d.set_ylabel("perte")
    d.set_xlim(0, 2400)
    d.legend(frameon=False, fontsize=9.5)
    for ax in (g, d):
        ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S13, "sgd-trajectoires.svg")


def momentum():
    """Cours 4 : descente simple et momentum dans la vallée x² + 50y²."""
    grad = lambda p: np.array([2 * p[0], 100 * p[1]])
    fig, ax = plt.subplots(figsize=(9, 3.6))
    a, b = np.meshgrid(np.linspace(-11, 11, 200), np.linspace(-1.3, 1.3, 200))
    ax.contour(a, b, a**2 + 50 * b**2, levels=[1, 5, 15, 35, 60, 100, 150], colors=GRILLE, linewidths=0.9)
    p = np.array([10.0, 1.0])
    simple = [p]
    for _ in range(60):
        p = p - 0.019 * grad(p)
        simple.append(p)
    p, v = np.array([10.0, 1.0]), np.zeros(2)
    mom = [p]
    for _ in range(60):
        v = 0.9 * v + grad(p)
        p = p - 0.01 * v
        mom.append(p)
    simple, mom = np.array(simple), np.array(mom)
    ax.plot(simple[:, 0], simple[:, 1], "o-", color=DOUX, ms=3, lw=1, mew=0, label="descente simple (η = 0,019)")
    ax.plot(mom[:, 0], mom[:, 1], "o-", color=BLEU, ms=3, lw=1.6, mew=0, label="momentum (η = 0,01, β = 0,9)")
    ax.plot([0], [0], "*", color=ENCRE, ms=12)
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.set_title("60 premières étapes depuis (10, 1)", fontsize=10.5, color=ENCRE)
    ax.legend(frameon=False, fontsize=9.5, loc="lower left")
    fig.tight_layout()
    enregistrer(fig, S13, "momentum.svg")


def lagrange():
    """Cours 5 : cercles de niveau de x² + y², droite x + 2y = 5 tangente en (1, 2)."""
    fig, ax = plt.subplots(figsize=(5, 4.7))
    t = np.linspace(0, 2 * np.pi, 300)
    for r in [1, 1.6, np.sqrt(5), 2.9, 3.5]:
        ax.plot(r * np.cos(t), r * np.sin(t), color=BLEU if abs(r - np.sqrt(5)) < 1e-9 else GRILLE,
                lw=2 if abs(r - np.sqrt(5)) < 1e-9 else 1)
    x = np.linspace(-1.5, 4, 50)
    ax.plot(x, (5 - x) / 2, color=AMBRE, lw=2.2)
    ax.text(3.2, 1.25, "x + 2y = 5", fontsize=10.5, color=AMBRE, bbox=BOITE)
    ax.plot([1], [2], "o", color=ENCRE, ms=6)
    ax.annotate("", (1.6, 3.2), (1, 2), arrowprops=dict(arrowstyle="-|>", color=BLEU, lw=2))
    ax.annotate("", (1.3, 2.6), (1, 2), arrowprops=dict(arrowstyle="-|>", color=AMBRE, lw=2))
    ax.text(1.7, 3.2, r"$\nabla f$", fontsize=12, color=BLEU)
    ax.text(0.55, 2.65, r"$\nabla g$", fontsize=12, color=AMBRE)
    ax.text(0.35, 1.5, "(1, 2)", fontsize=10, color=ENCRE)
    ax.set_xlim(-3.7, 4)
    ax.set_ylim(-3.7, 3.9)
    ax.set_aspect("equal")
    ax.grid(True, color=GRILLE, lw=0.6)
    fig.tight_layout()
    enregistrer(fig, S13, "lagrange.svg")


# ---------------------------------------------------------------- semaine 14

S14 = "bloc-1/semaine-14"


def entropie():
    """Cours 1 : entropie d'une pièce selon p ; quatre lois sur quatre issues et leurs entropies."""
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 3.9), gridspec_kw={"width_ratios": [1, 1.3]})
    p = np.linspace(0.001, 0.999, 300)
    g.plot(p, -p * np.log2(p) - (1 - p) * np.log2(1 - p), color=BLEU, lw=2.4)
    h = -0.9 * np.log2(0.9) - 0.1 * np.log2(0.1)
    g.plot([0.9], [h], "o", color=AMBRE, ms=6)
    g.annotate("p = 0,9 : 0,47 bit", (0.9, h), (0.52, 0.3), fontsize=10, color=AMBRE, arrowprops=dict(arrowstyle="-", color=AMBRE))
    g.set_xlabel("probabilité de face p")
    g.set_ylabel("entropie (bits)")
    g.set_ylim(0, 1.1)
    g.grid(True, color=GRILLE, lw=0.8)
    lois = [[1, 0, 0, 0], [0.85, 0.05, 0.05, 0.05], [0.5, 0.25, 0.125, 0.125], [0.25] * 4]
    for i, loi in enumerate(lois):
        loi = np.array(loi)
        hh = -np.sum(loi[loi > 0] * np.log2(loi[loi > 0]))
        x = i * 5 + np.arange(4)
        d.bar(x, loi, width=0.8, color=BLEU if i < 3 else VERT)
        d.text(i * 5 + 1.5, 1.06, f"H = {abs(hh):.2f}".replace(".", ",").replace(",00", ""), ha="center", fontsize=10, color=ENCRE)
    d.set_xticks([])
    d.set_ylim(0, 1.18)
    d.set_ylabel("probabilité")
    d.grid(True, axis="y", color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S14, "entropie.svg")


def perte_entropie_croisee():
    """Cours 2 : la perte −ln q selon la probabilité donnée à la bonne classe."""
    fig, ax = plt.subplots(figsize=(8, 3.8))
    q = np.linspace(0.005, 1, 400)
    ax.plot(q, -np.log(q), color=BLEU, lw=2.4)
    for v in (0.01, 0.1, 0.7, 0.99):
        ax.plot([v], [-np.log(v)], "o", color=AMBRE, ms=6)
        texte_v = f"q = {v:g} : {-np.log(v):.2f}".replace(".", ",")
        ax.annotate(texte_v, (v, -np.log(v)), (v + 0.04, -np.log(v) + 0.35), fontsize=10, color=ENCRE, bbox=BOITE)
    ax.set_xlabel("probabilité q donnée à la bonne classe")
    ax.set_ylabel("perte − ln q (nats)")
    ax.set_ylim(0, 5.6)
    ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S14, "perte-entropie-croisee.svg")


def kl_deux_sens():
    """Cours 3 : une loi à deux bosses, ajustée par la divergence directe et par l'inverse."""
    from scipy.stats import norm

    x = np.linspace(-7, 7, 600)
    p = 0.5 * norm.pdf(x, -2.5, 0.8) + 0.5 * norm.pdf(x, 2.5, 0.8)
    fig, ax = plt.subplots(figsize=(8.5, 3.8))
    ax.fill_between(x, p, color=DOUX, alpha=0.25)
    ax.plot(x, p, color=DOUX, lw=2, label="loi p à deux bosses")
    ax.plot(x, norm.pdf(x, 0, 2.62), color=BLEU, lw=2.4, label="ajustée par D(p ‖ q) : couvre tout")
    ax.plot(x, norm.pdf(x, 2.49, 0.81), color=AMBRE, lw=2.4, ls="--", label="ajustée par D(q ‖ p) : une seule bosse")
    ax.set_yticks([])
    ax.legend(frameon=False, fontsize=9.5, loc="upper left")
    ax.set_ylim(0, 0.62)
    ax.grid(True, axis="x", color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S14, "kl-deux-sens.svg")


def information_mutuelle():
    """Cours 4 : diagramme des entropies, information mutuelle au centre (exemple météo et parapluie)."""
    from matplotlib.patches import Circle

    fig, ax = plt.subplots(figsize=(7.5, 4.2))
    ax.add_patch(Circle((-0.75, 0), 1.6, fc=BLEU_CLAIR, ec=BLEU, lw=2, alpha=0.8))
    ax.add_patch(Circle((0.75, 0), 1.6, fc=AMBRE_CLAIR, ec=AMBRE, lw=2, alpha=0.6))
    ax.text(-1.55, 0.1, "H(X | Y)\n0,533", ha="center", fontsize=11, color=BLEU)
    ax.text(1.55, 0.1, "H(Y | X)\n0,545", ha="center", fontsize=11, color=AMBRE)
    ax.text(0, 0.1, "I(X ; Y)\n0,348", ha="center", fontsize=11.5, color=ENCRE, weight="bold")
    ax.text(-1.4, 1.85, "H(X) = 0,881 (temps)", ha="center", fontsize=10.5, color=BLEU)
    ax.text(1.4, 1.85, "H(Y) = 0,893 (parapluie)", ha="center", fontsize=10.5, color=AMBRE)
    ax.text(0, -2.05, "ensemble des deux disques : H(X, Y) = 1,426 bit", ha="center", fontsize=10.5, color=DOUX)
    ax.set_xlim(-3, 3)
    ax.set_ylim(-2.3, 2.2)
    ax.set_aspect("equal")
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S14, "information-mutuelle.svg")


# ---------------------------------------------------------------- semaine 15

S15 = "bloc-2/semaine-15"


def supervise_non_supervise():
    """Cours 1 : iris colorés par espèce, puis par groupe des k-moyennes."""
    from sklearn.cluster import KMeans
    from sklearn.datasets import load_iris

    X, y = load_iris(return_X_y=True)
    groupes = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X).labels_
    # chaque groupe prend la couleur de l'espèce majoritaire qu'il contient
    correspondance = {g: np.bincount(y[groupes == g]).argmax() for g in range(3)}
    groupes = np.array([correspondance[g] for g in groupes])
    couleurs = np.array([BLEU, AMBRE, VERT])
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 3.9), sharey=True)
    for ax, etiquettes, titre in [(g, y, "vraies espèces (supervisé)"), (d, groupes, "groupes des k-moyennes, sans étiquettes")]:
        ax.scatter(X[:, 2], X[:, 3], c=couleurs[etiquettes], s=16, linewidths=0)
        ax.set_title(titre, fontsize=10.5, color=ENCRE)
        ax.set_xlabel("longueur des pétales (cm)")
        ax.grid(True, color=GRILLE, lw=0.8)
    g.set_ylabel("largeur des pétales (cm)")
    fig.tight_layout()
    enregistrer(fig, S15, "supervise-non-supervise.svg")


def sur_sous_apprentissage():
    """Cours 2 : polynômes de degré 1, 3 et 9 sur 15 points ; erreurs selon le degré."""
    from sklearn.linear_model import LinearRegression
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import PolynomialFeatures

    rng = np.random.default_rng(0)
    x = rng.uniform(0, 1, 15)
    y = np.sin(2 * np.pi * x) + rng.normal(0, 0.3, 15)
    xt = rng.uniform(0, 1, 1000)
    yt = np.sin(2 * np.pi * xt) + rng.normal(0, 0.3, 1000)
    fig = plt.figure(figsize=(11, 3.6))
    grille = np.linspace(0, 1, 400)
    for i, degre in enumerate([1, 3, 9]):
        ax = fig.add_subplot(1, 4, i + 1)
        m = make_pipeline(PolynomialFeatures(degre), LinearRegression()).fit(x.reshape(-1, 1), y)
        ax.plot(grille, np.sin(2 * np.pi * grille), color=DOUX, ls="--", lw=1.2)
        ax.plot(grille, m.predict(grille.reshape(-1, 1)), color=BLEU, lw=2)
        ax.plot(x, y, "o", color=AMBRE, ms=4, mew=0)
        ax.set_ylim(-2, 2)
        ax.set_title(f"degré {degre}", fontsize=10.5, color=ENCRE)
        ax.set_xticks([])
        ax.set_yticks([])
    ax = fig.add_subplot(1, 4, 4)
    degres = list(range(0, 13))
    e_tr, e_te = [], []
    for degre in degres:
        m = make_pipeline(PolynomialFeatures(degre), LinearRegression()).fit(x.reshape(-1, 1), y)
        e_tr.append(np.sqrt(np.mean((m.predict(x.reshape(-1, 1)) - y) ** 2)))
        e_te.append(np.sqrt(np.mean((m.predict(xt.reshape(-1, 1)) - yt) ** 2)))
    ax.plot(degres, e_tr, "o-", color=BLEU, ms=3, mew=0, label="entraînement")
    ax.plot(degres, e_te, "o-", color=ROUGE, ms=3, mew=0, label="test")
    ax.set_ylim(0, 1.2)
    ax.set_xlabel("degré")
    ax.set_ylabel("RMSE")
    ax.legend(frameon=False, fontsize=9)
    ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S15, "sur-sous-apprentissage.svg")


def biais_variance():
    """Cours 3 : vingt ajustements de degré 1 et 7 ; biais², variance et erreur selon le degré."""
    from sklearn.linear_model import LinearRegression
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import PolynomialFeatures

    f = lambda x: np.sin(2 * np.pi * x)
    grille = np.linspace(0.05, 0.95, 100).reshape(-1, 1)
    fig, axes = plt.subplots(1, 3, figsize=(11, 3.6))
    for ax, degre in zip(axes[:2], [1, 7]):
        rng = np.random.default_rng(3)
        for _ in range(20):
            x = rng.uniform(0, 1, 30)
            y = f(x) + rng.normal(0, 0.3, 30)
            m = make_pipeline(PolynomialFeatures(degre), LinearRegression()).fit(x.reshape(-1, 1), y)
            ax.plot(grille, m.predict(grille), color=BLEU, lw=0.8, alpha=0.6)
        ax.plot(grille, f(grille), color=AMBRE, lw=2.2, ls="--")
        ax.set_ylim(-2, 2)
        ax.set_title(f"degré {degre} : 20 échantillons", fontsize=10.5, color=ENCRE)
        ax.set_xticks([])
        ax.set_yticks([])
    degres = list(range(0, 9))
    b2, var = [], []
    for degre in degres:
        rng = np.random.default_rng(1)
        preds = []
        for _ in range(300):
            x = rng.uniform(0, 1, 30)
            y = f(x) + rng.normal(0, 0.3, 30)
            preds.append(make_pipeline(PolynomialFeatures(degre), LinearRegression()).fit(x.reshape(-1, 1), y).predict(grille))
        preds = np.array(preds)
        b2.append(np.mean((preds.mean(axis=0) - f(grille.ravel())) ** 2))
        var.append(np.mean(preds.var(axis=0)))
    b2, var = np.array(b2), np.array(var)
    ax = axes[2]
    ax.plot(degres, b2, "o-", color=AMBRE, ms=3, mew=0, label="biais²")
    ax.plot(degres, var, "o-", color=BLEU, ms=3, mew=0, label="variance")
    ax.plot(degres, b2 + var + 0.09, "o-", color=ROUGE, ms=3, mew=0, lw=2, label="erreur totale")
    ax.set_ylim(0, 0.8)
    ax.set_xlabel("degré")
    ax.legend(frameon=False, fontsize=9)
    ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S15, "biais-variance.svg")


def decoupage_temporel():
    """Cours 4 : découpage au hasard et découpage dans le temps d'une série."""
    rng = np.random.default_rng(0)
    jours = np.arange(1000)
    ventes = np.cumsum(rng.normal(0, 1, 1000)) + 100
    test = np.zeros(1000, bool)
    test[np.random.default_rng(1).choice(1000, 200, replace=False)] = True
    fig, (h, b) = plt.subplots(2, 1, figsize=(9, 4.6), sharex=True)
    h.plot(jours, ventes, "-", color=BLEU, lw=1, label="entraînement")
    h.plot(jours[test][::2], ventes[test][::2], "o", color=AMBRE, ms=3, mew=0, label="test")
    h.set_title("découpage au hasard : chaque jour de test est entouré de jours d'entraînement", fontsize=10.5, color=ENCRE)
    b.plot(jours[:800], ventes[:800], "-", color=BLEU, lw=1, label="entraînement")
    b.plot(jours[800:], ventes[800:], "-", color=AMBRE, lw=2, label="test")
    b.axvline(800, color=DOUX, ls="--")
    b.set_title("découpage dans le temps : le test est dans le futur", fontsize=10.5, color=ENCRE)
    b.set_xlabel("jour")
    for ax in (h, b):
        ax.legend(frameon=False, fontsize=9, loc="lower left")
        ax.grid(True, color=GRILLE, lw=0.8)
        ax.set_ylabel("ventes")
    fig.tight_layout()
    enregistrer(fig, S15, "decoupage-temporel.svg")


def validation_croisee():
    """Cours 5 : schéma de la validation croisée à 5 plis, avec le test à part."""
    from matplotlib.patches import Rectangle

    scores = [0.956, 0.967, 0.989, 0.956, 0.978]
    fig, ax = plt.subplots(figsize=(9, 4.0))
    for tour in range(5):
        y = 4.6 - tour
        for pli in range(5):
            couleur = AMBRE if pli == tour else BLEU
            ax.add_patch(Rectangle((pli * 1.2, y), 1.1, 0.7, fc=couleur, ec="white", alpha=0.85))
        ax.text(-0.3, y + 0.35, f"tour {tour + 1}", ha="right", va="center", fontsize=10, color=ENCRE)
        ax.text(6.2, y + 0.35, f"score {scores[tour]:.3f}".replace(".", ","), va="center", fontsize=10, color=ENCRE)
    ax.text(6.2, -0.15, "moyenne 0,969 ± 0,013", va="center", fontsize=10.5, color=ROUGE)
    ax.add_patch(Rectangle((0, -0.6), 2.2, 0.7, fc=DOUX, ec="white", alpha=0.7))
    ax.text(1.1, -0.25, "test (à part)", ha="center", va="center", fontsize=10, color="white")
    ax.text(0.55, 5.55, "validation", fontsize=9.5, color=AMBRE)
    ax.text(2.0, 5.55, "entraînement", fontsize=9.5, color=BLEU)
    ax.set_xlim(-1.4, 8.6)
    ax.set_ylim(-0.8, 5.9)
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S15, "validation-croisee.svg")


# ---------------------------------------------------------------- semaine 16

S16 = "bloc-2/semaine-16"


def _logements():
    import pandas as pd

    rng = np.random.default_rng(0)
    n = 500
    logements = pd.DataFrame({
        "surface": rng.uniform(20, 150, n).round(),
        "distance": rng.uniform(0, 20, n).round(1),
        "etage": rng.integers(0, 8, n),
    })
    prix = 50 + 3 * logements["surface"] - 4 * logements["distance"] + 2 * logements["etage"] + rng.normal(0, 25, n)
    return logements, prix


def regression_lineaire_residus():
    """Cours 1 : prédit contre réel, et résidus, sur le test des logements."""
    from sklearn.linear_model import LinearRegression
    from sklearn.model_selection import train_test_split

    logements, prix = _logements()
    X_tr, X_te, y_tr, y_te = train_test_split(logements, prix, test_size=0.2, random_state=0)
    pred = LinearRegression().fit(X_tr, y_tr).predict(X_te)
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 3.9))
    g.plot(pred, y_te, "o", color=BLEU, ms=4, mew=0)
    lim = [min(pred.min(), y_te.min()) - 10, max(pred.max(), y_te.max()) + 10]
    g.plot(lim, lim, color=AMBRE, lw=1.5, ls="--")
    g.set_xlabel("prix prédit (k€)")
    g.set_ylabel("vrai prix (k€)")
    d.plot(pred, y_te - pred, "o", color=BLEU, ms=4, mew=0)
    d.axhline(0, color=AMBRE, lw=1.5, ls="--")
    d.set_xlabel("prix prédit (k€)")
    d.set_ylabel("résidu (k€)")
    for ax in (g, d):
        ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S16, "regression-lineaire-residus.svg")


def regression_polynomiale():
    """Cours 2 : consommation selon la vitesse, droite et parabole."""
    from sklearn.linear_model import LinearRegression
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import PolynomialFeatures

    rng = np.random.default_rng(0)
    vitesse = rng.uniform(30, 130, 200)
    conso = 4 + 0.0012 * (vitesse - 70) ** 2 + rng.normal(0, 0.4, 200)
    grille = np.linspace(30, 130, 200).reshape(-1, 1)
    fig, ax = plt.subplots(figsize=(8, 4))
    ax.plot(vitesse, conso, "o", color=DOUX, ms=3.5, mew=0, alpha=0.8, label="trajets")
    for degre, couleur, nom in [(1, ROUGE, "droite (degré 1)"), (2, BLEU, "parabole (degré 2)")]:
        m = make_pipeline(PolynomialFeatures(degre), LinearRegression()).fit(vitesse.reshape(-1, 1), conso)
        ax.plot(grille, m.predict(grille), color=couleur, lw=2.4, label=nom)
    ax.set_xlabel("vitesse (km/h)")
    ax.set_ylabel("consommation (L/100 km)")
    ax.legend(frameon=False, fontsize=10)
    ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S16, "regression-polynomiale.svg")


def chemin_ridge():
    """Cours 3 : coefficients de Ridge sur le diabète selon alpha."""
    from sklearn.datasets import load_diabetes
    from sklearn.linear_model import Ridge
    from sklearn.preprocessing import StandardScaler

    donnees = load_diabetes(as_frame=True)
    X = StandardScaler().fit_transform(donnees.data)
    y = donnees.target
    alphas = np.logspace(-2, 4, 60)
    coefs = np.array([Ridge(alpha=a).fit(X, y).coef_ for a in alphas])
    fig, ax = plt.subplots(figsize=(8.5, 4))
    palette = [BLEU, AMBRE, VERT, ROUGE, "#7a5195", "#2f4b7c", "#a05195", "#665191", "#d45087", "#888888"]
    for j, nom in enumerate(donnees.data.columns):
        ax.plot(alphas, coefs[:, j], color=palette[j], lw=1.8)
        ax.text(alphas[0] * 0.8, coefs[0, j], nom, fontsize=8.5, color=palette[j], ha="right", va="center")
    ax.set_xscale("log")
    ax.axhline(0, color=ENCRE, lw=0.8)
    ax.set_xlabel("alpha (échelle logarithmique)")
    ax.set_ylabel("coefficient")
    ax.set_xlim(alphas[0] * 0.15, alphas[-1])
    ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S16, "chemin-ridge.svg")


def lasso():
    """Cours 4 : disque et losange de contrainte ; chemin du Lasso sur le diabète."""
    from sklearn.datasets import load_diabetes
    from sklearn.linear_model import lasso_path
    from sklearn.preprocessing import StandardScaler

    fig = plt.figure(figsize=(11, 3.9))
    w1, w2 = np.meshgrid(np.linspace(-1.5, 3.5, 300), np.linspace(-1.5, 3.5, 300))
    centre = np.array([2.4, 0.7])
    for k, (forme, titre) in enumerate([("disque", "Ridge : disque"), ("losange", "Lasso : losange, w₂ = 0")]):
        ax = fig.add_subplot(1, 3, k + 1)
        Z = (w1 - centre[0]) ** 2 + 2 * (w2 - centre[1]) ** 2 - 0.8 * (w1 - centre[0]) * (w2 - centre[1])
        if forme == "disque":
            t = np.linspace(0, 2 * np.pi, 200)
            ax.fill(np.cos(t), np.sin(t), color=BLEU_CLAIR, ec=BLEU, lw=1.5)
            niveaux = [1.939, 4, 7]
        else:
            ax.fill([1, 0, -1, 0], [0, 1, 0, -1], color=BLEU_CLAIR, ec=BLEU, lw=1.5)
            niveaux = [2.156, 4, 7]
        ax.contour(w1, w2, Z, levels=niveaux, colors=[AMBRE, GRILLE, GRILLE], linewidths=[2, 1, 1])
        ax.plot(*centre, "o", color=AMBRE, ms=5)
        ax.axhline(0, color=ENCRE, lw=0.6)
        ax.axvline(0, color=ENCRE, lw=0.6)
        ax.set_aspect("equal")
        ax.set_xlim(-1.5, 3.5)
        ax.set_ylim(-1.5, 3.5)
        ax.set_xticks([])
        ax.set_yticks([])
        ax.set_title(titre, fontsize=10.5, color=ENCRE)
    donnees = load_diabetes(as_frame=True)
    X = StandardScaler().fit_transform(donnees.data)
    y = donnees.target.values - donnees.target.mean()
    alphas, coefs, _ = lasso_path(X, y, alphas=np.logspace(-1.5, 1.8, 80))
    ax = fig.add_subplot(1, 3, 3)
    palette = [BLEU, AMBRE, VERT, ROUGE, "#7a5195", "#2f4b7c", "#a05195", "#665191", "#d45087", "#888888"]
    for j, nom in enumerate(donnees.data.columns):
        ax.plot(alphas, coefs[j], color=palette[j], lw=1.6)
        if nom in ("bmi", "s5", "bp", "s1"):
            ax.text(alphas.min() * 0.9, coefs[j, -1], nom, fontsize=8.5, color=palette[j], ha="right", va="center")
    ax.set_xscale("log")
    ax.axhline(0, color=ENCRE, lw=0.8)
    ax.set_xlabel("alpha")
    ax.set_title("chemin du Lasso (diabète)", fontsize=10.5, color=ENCRE)
    ax.set_xlim(alphas.min() * 0.25, alphas.max())
    ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S16, "lasso.svg")


# ---------------------------------------------------------------- semaine 17
S17 = "bloc-2/semaine-17"


def _tumeurs():
    from sklearn.datasets import load_breast_cancer
    from sklearn.model_selection import train_test_split

    donnees = load_breast_cancer(as_frame=True)
    X = donnees.data[["mean radius", "mean texture"]]
    y = 1 - donnees.target
    return train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)


def frontiere_logistique():
    """Cours 1 : probabilité d'être maligne dans le plan rayon, texture ; frontière à 0,5."""
    from matplotlib.colors import LinearSegmentedColormap
    from sklearn.linear_model import LogisticRegression

    X_tr, X_te, y_tr, y_te = _tumeurs()
    m = LogisticRegression().fit(X_tr, y_tr)
    import pandas as pd

    xs, ys = np.linspace(6, 26, 120), np.linspace(9, 36, 120)
    gx, gy = np.meshgrid(xs, ys)
    grille = pd.DataFrame({"mean radius": gx.ravel(), "mean texture": gy.ravel()})
    p = m.predict_proba(grille)[:, 1].reshape(gx.shape)
    fig, ax = plt.subplots(figsize=(7.6, 5))
    fond = LinearSegmentedColormap.from_list("f", [BLEU_CLAIR, "white", AMBRE_CLAIR])
    ax.contourf(gx, gy, p, levels=np.linspace(0, 1, 11), cmap=fond)
    ax.contour(gx, gy, p, levels=[0.5], colors=[ENCRE], linewidths=2)
    ax.contour(gx, gy, p, levels=[0.1, 0.9], colors=[DOUX], linewidths=1, linestyles="--")
    X_te = X_te.to_numpy()
    for classe, couleur, nom in [(0, BLEU, "bénigne"), (1, AMBRE, "maligne")]:
        sel = np.asarray(y_te) == classe
        ax.plot(X_te[sel, 0], X_te[sel, 1], "o", color=couleur, ms=5, mew=0.6, mec="white", label=nom)
    ax.text(16.9, 10.2, "p = 0,5", color=ENCRE, fontsize=10, bbox=BOITE)
    ax.set_xlabel("rayon moyen")
    ax.set_ylabel("texture moyenne")
    ax.legend(frameon=False, loc="upper left")
    fig.tight_layout()
    enregistrer(fig, S17, "frontiere-logistique.svg")


def softmax_chiffres():
    """Cours 2 : six chiffres de test et leurs dix probabilités."""
    from sklearn.datasets import load_digits
    from sklearn.linear_model import LogisticRegression
    from sklearn.model_selection import train_test_split
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import StandardScaler

    X, y = load_digits(return_X_y=True)
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
    m = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_tr, y_tr)
    P = m.predict_proba(X_te)
    pmax = P.max(axis=1)
    nets = [i for i in np.argsort(-pmax) if m.predict(X_te[i:i + 1])[0] == y_te[i]][:200:70][:3]
    ambigus = list(np.argsort(pmax)[:3])
    fig, axes = plt.subplots(2, 6, figsize=(11, 3.9), gridspec_kw={"height_ratios": [1.1, 1]})
    for j, i in enumerate(nets + ambigus):
        axes[0, j].imshow(X_te[i].reshape(8, 8), cmap="Greys", interpolation="nearest")
        axes[0, j].set_xticks([])
        axes[0, j].set_yticks([])
        axes[0, j].set_title(f"vrai : {y_te[i]}", fontsize=10, color=ENCRE)
        couleurs = [AMBRE if k == y_te[i] else BLEU for k in range(10)]
        axes[1, j].bar(range(10), P[i], color=couleurs, width=0.75)
        axes[1, j].set_ylim(0, 1)
        axes[1, j].set_xticks(range(10))
        axes[1, j].tick_params(labelsize=8)
        axes[1, j].grid(True, axis="y", color=GRILLE, lw=0.8)
        if j:
            axes[1, j].set_yticklabels([])
    axes[1, 0].set_ylabel("probabilité")
    fig.text(0.27, 0.98, "chiffres nets", ha="center", fontsize=11, color=ENCRE)
    fig.text(0.76, 0.98, "chiffres ambigus", ha="center", fontsize=11, color=ENCRE)
    fig.tight_layout(rect=(0, 0, 1, 0.95))
    enregistrer(fig, S17, "softmax-chiffres.svg")


def matrices_confusion():
    """Cours 3 : la matrice du dépistage et celle des tumeurs, avec leurs métriques."""
    fig, axes = plt.subplots(1, 2, figsize=(9.6, 4.4))
    for ax, titre, (vn, fp, fn, vp) in [(axes[0], "dépistage", (855, 95, 5, 45)),
                                         (axes[1], "tumeurs (30 variables)", (90, 0, 2, 51))]:
        cases = [[(vn, "VN", VERT), (fp, "FP", ROUGE)], [(fn, "FN", ROUGE), (vp, "VP", VERT)]]
        for r in range(2):
            for c in range(2):
                n, nom, coul = cases[r][c]
                ax.add_patch(Rectangle((c, 1 - r), 1, 1, fc=coul, alpha=0.14 if n else 0.05, ec="white", lw=3))
                ax.text(c + 0.5, 1.58 - r, nom, ha="center", fontsize=10, color=DOUX)
                ax.text(c + 0.5, 1.38 - r, f"{n}", ha="center", va="center", fontsize=18, color=coul)
        ax.set_xlim(0, 2)
        ax.set_ylim(0, 2)
        ax.set_aspect("equal")
        ax.set_xticks([0.5, 1.5], ["prédit négatif", "prédit positif"])
        ax.set_yticks([1.5, 0.5], ["vrai négatif", "vrai positif"])
        ax.tick_params(length=0)
        ax.spines[:].set_visible(False)
        ax.set_title(titre, fontsize=12, color=ENCRE)
        total = vn + fp + fn + vp
        pr, ra = vp / (vp + fp), vp / (vp + fn)
        f1 = 2 * pr * ra / (pr + ra)
        txt = f"exactitude {(vp + vn) / total:.3f}   précision {pr:.2f}\nrappel {ra:.3f}   F1 {f1:.3f}".replace(".", ",")
        ax.text(1, -0.32, txt, ha="center", va="top", fontsize=10, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S17, "matrices-confusion.svg")


def roc_precision_rappel():
    """Cours 4 : courbes ROC et précision-rappel des modèles rayon + texture et texture seule."""
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import precision_recall_curve, roc_auc_score, roc_curve

    X_tr, X_te, y_tr, y_te = _tumeurs()
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 4.6))
    for cols, couleur, nom in [(["mean radius", "mean texture"], BLEU, "rayon et texture"),
                               (["mean texture"], AMBRE, "texture seule")]:
        p = LogisticRegression().fit(X_tr[cols], y_tr).predict_proba(X_te[cols])[:, 1]
        fa, vp, _ = roc_curve(y_te, p)
        auc = roc_auc_score(y_te, p)
        g.plot(fa, vp, color=couleur, lw=2.3, label=f"{nom} (AUC {auc:.3f})".replace(".", ","))
        pr, ra, _ = precision_recall_curve(y_te, p)
        d.plot(ra, pr, color=couleur, lw=2.3, label=nom)
        if couleur == BLEU:
            yv = np.asarray(y_te)
            for s, dx in [(0.9, 0.04), (0.5, 0.04), (0.1, 0.04)]:
                pred = p >= s
                x, yy = np.mean(pred[yv == 0]), np.mean(pred[yv == 1])
                g.plot([x], [yy], "o", color=ENCRE, ms=6)
                g.text(x + dx, yy - 0.06, f"seuil {s}".replace(".", ","), fontsize=9, color=ENCRE, bbox=BOITE)
    g.plot([0, 1], [0, 1], color=DOUX, ls="--", lw=1.2, label="hasard")
    d.axhline(np.mean(y_te), color=DOUX, ls="--", lw=1.2, label="hasard")
    g.set_xlabel("taux de fausses alertes")
    g.set_ylabel("taux de vrais positifs (rappel)")
    d.set_xlabel("rappel")
    d.set_ylabel("précision")
    g.set_title("courbe ROC", fontsize=12, color=ENCRE)
    d.set_title("courbe précision-rappel", fontsize=12, color=ENCRE)
    for ax in (g, d):
        ax.set_xlim(-0.02, 1.02)
        ax.set_ylim(0, 1.04)
        ax.grid(True, color=GRILLE, lw=0.8)
        ax.legend(frameon=False, fontsize=9, loc="lower right" if ax is g else "lower left")
    fig.tight_layout()
    enregistrer(fig, S17, "roc-precision-rappel.svg")


def desequilibre():
    """Cours 5 : précision et rappel des fraudes selon le remède, sur les transactions simulées."""
    from sklearn.datasets import make_classification
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import precision_score, recall_score
    from sklearn.model_selection import train_test_split
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import StandardScaler

    X, y = make_classification(n_samples=20000, n_features=10, n_informative=4, weights=[0.98],
                               flip_y=0.005, class_sep=2.0, random_state=1)
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
    base = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_tr, y_tr)
    pond = make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced")).fit(X_tr, y_tr)
    p = base.predict_proba(X_te)[:, 1]
    lignes = [("toujours « normal »", np.zeros_like(y_te)), ("logistique, seuil 0,5", base.predict(X_te)),
              ("seuil abaissé à 0,212", (p >= 0.212).astype(int)), ("classes pondérées", pond.predict(X_te))]
    fig, ax = plt.subplots(figsize=(8.4, 3.6))
    for k, (nom, pred) in enumerate(lignes):
        ra = recall_score(y_te, pred)
        pr = precision_score(y_te, pred, zero_division=0)
        yk = len(lignes) - 1 - k
        ax.barh(yk + 0.18, ra, height=0.34, color=AMBRE, label="rappel" if k == 0 else None)
        ax.barh(yk - 0.18, pr, height=0.34, color=BLEU, label="précision" if k == 0 else None)
        ax.text(ra + 0.01, yk + 0.18, f"{ra:.2f}".replace(".", ","), va="center", fontsize=9, color=ENCRE)
        ax.text(pr + 0.01, yk - 0.18, f"{pr:.2f}".replace(".", ","), va="center", fontsize=9, color=ENCRE)
    ax.set_yticks(range(len(lignes)), [n for n, _ in lignes][::-1])
    ax.set_xlim(0, 1.08)
    ax.set_xlabel("sur les 111 fraudes du test")
    ax.grid(True, axis="x", color=GRILLE, lw=0.8)
    ax.set_axisbelow(True)
    ax.legend(frameon=False, loc="upper right", fontsize=10)
    fig.tight_layout()
    enregistrer(fig, S17, "desequilibre.svg")


# ---------------------------------------------------------------- semaine 18
S18 = "bloc-2/semaine-18"


def _zones(ax, modele, X, y, couleurs, clairs, pas=200, marge=0.5):
    from matplotlib.colors import ListedColormap

    x0, x1 = X[:, 0].min() - marge, X[:, 0].max() + marge
    y0, y1 = X[:, 1].min() - marge, X[:, 1].max() + marge
    gx, gy = np.meshgrid(np.linspace(x0, x1, pas), np.linspace(y0, y1, pas))
    z = modele.predict(np.c_[gx.ravel(), gy.ravel()]).reshape(gx.shape)
    zones = ax.contourf(gx, gy, z, levels=np.arange(len(clairs) + 1) - 0.5, cmap=ListedColormap(clairs))
    zones.set_rasterized(True)  # contours très détaillés : en image, le fichier reste léger
    for k, c in enumerate(couleurs):
        ax.plot(X[y == k, 0], X[y == k, 1], "o", color=c, ms=4.5, mew=0.6, mec="white")
    ax.set_xlim(x0, x1)
    ax.set_ylim(y0, y1)


def knn_frontieres():
    """Cours 1 : zones de décision des k plus proches voisins sur deux variables des vins."""
    from sklearn.datasets import load_wine
    from sklearn.neighbors import KNeighborsClassifier
    from sklearn.preprocessing import StandardScaler

    d = load_wine()
    X = StandardScaler().fit_transform(d.data[:, [0, 6]])  # alcool, flavonoïdes
    y = d.target
    fig, axes = plt.subplots(1, 3, figsize=(11, 3.9), sharey=True)
    for ax, k in zip(axes, [1, 15, 60]):
        m = KNeighborsClassifier(k).fit(X, y)
        _zones(ax, m, X, y, [BLEU, AMBRE, VERT], [BLEU_CLAIR, AMBRE_CLAIR, "#dcefe4"], pas=150)
        ax.set_title(f"k = {k}", fontsize=12, color=ENCRE)
        ax.set_xlabel("alcool (standardisé)")
    axes[0].set_ylabel("flavonoïdes (standardisés)")
    fig.tight_layout()
    enregistrer(fig, S18, "knn-frontieres.svg")


def naif_gaussien():
    """Cours 2 : lois normales estimées par GaussianNB pour le taux d'alcool des trois cépages."""
    from scipy.stats import norm
    from sklearn.datasets import load_wine
    from sklearn.naive_bayes import GaussianNB

    d = load_wine()
    x = d.data[:, 0]
    g = GaussianNB().fit(x.reshape(-1, 1), d.target)
    grille = np.linspace(10.8, 15.2, 300)
    fig, ax = plt.subplots(figsize=(8, 3.8))
    for k, c in enumerate([BLEU, AMBRE, VERT]):
        ax.hist(x[d.target == k], bins=np.arange(10.8, 15.3, 0.2), density=True, color=c, alpha=0.22)
        mu, sd = g.theta_[k, 0], np.sqrt(g.var_[k, 0])
        ax.plot(grille, norm.pdf(grille, mu, sd), color=c, lw=2.4, label=f"cépage {k} : moyenne {mu:.2f}".replace(".", ","))
    ax.set_xlabel("taux d'alcool (%)")
    ax.set_ylabel("densité")
    ax.legend(frameon=False, fontsize=10)
    ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S18, "naif-gaussien.svg")


def _bande(ax, svm, x0, x1):
    w, b = svm.coef_[0], svm.intercept_[0]
    xs = np.array([x0, x1])
    for niveau, style in [(0, "-"), (-1, "--"), (1, "--")]:
        ax.plot(xs, (niveau - b - w[0] * xs) / w[1], color=ENCRE, lw=2 if niveau == 0 else 1.2, ls=style)
    sv = svm.support_vectors_
    ax.plot(sv[:, 0], sv[:, 1], "o", ms=12, mfc="none", mec=ENCRE, mew=1.3)


def marge_maximale():
    """Cours 3 : plusieurs séparatrices possibles, puis celle de la SVM avec sa marge."""
    from sklearn.svm import SVC

    X = np.array([[0, 0], [1, 0], [1, 1], [0.2, 1.4], [3, 3], [4, 4], [5, 3], [4.2, 2.4]])
    y = np.array([0, 0, 0, 0, 1, 1, 1, 1])
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 4.4), sharey=True)
    for ax in (g, d):
        ax.plot(X[y == 0, 0], X[y == 0, 1], "o", color=BLEU, ms=8)
        ax.plot(X[y == 1, 0], X[y == 1, 1], "o", color=AMBRE, ms=8)
        ax.set_xlim(-1, 6)
        ax.set_ylim(-1, 5)
        ax.set_aspect("equal")
        ax.grid(True, color=GRILLE, lw=0.8)
    xs = np.array([-1, 6])
    for pente, orig, c in [(-0.4, 2.6, DOUX), (-2.5, 6.4, DOUX), (-1, 4, DOUX)]:
        g.plot(xs, pente * xs + orig, color=c, lw=1.6)
    g.set_title("plusieurs frontières possibles", fontsize=12, color=ENCRE)
    svm = SVC(kernel="linear", C=1e6).fit(X, y)
    _bande(d, svm, -1, 6)
    d.add_patch(FancyArrowPatch((2.5, -0.5), (4.5, 1.5), arrowstyle="<|-|>", mutation_scale=12, color=VERT, lw=1.6))
    d.text(3.75, 0.2, "marge", fontsize=11, color=VERT, bbox=BOITE)
    d.set_title("la SVM : marge maximale", fontsize=12, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S18, "marge-maximale.svg")


def svm_c():
    """Cours 3 : marge souple selon C sur 80 points."""
    from sklearn.datasets import make_blobs
    from sklearn.svm import SVC

    X, y = make_blobs(n_samples=80, centers=[[-1.5, -1], [1.5, 1]], cluster_std=1.0, random_state=3)
    fig, axes = plt.subplots(1, 4, figsize=(12, 3.6), sharey=True)
    for ax, C in zip(axes, [0.01, 0.1, 1, 100]):
        svm = SVC(kernel="linear", C=C).fit(X, y)
        ax.plot(X[y == 0, 0], X[y == 0, 1], "o", color=BLEU, ms=4)
        ax.plot(X[y == 1, 0], X[y == 1, 1], "o", color=AMBRE, ms=4)
        _bande(ax, svm, -5, 5)
        ax.set_xlim(-4.5, 4.5)
        ax.set_ylim(-4, 4)
        ax.set_aspect("equal")
        ax.set_title(f"C = {C}   ·   {svm.n_support_.sum()} vecteurs".replace(".", ","), fontsize=10, color=ENCRE)
        ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S18, "svm-c.svg")


def plongement_cercles():
    """Cours 4 : les cercles, puis la hauteur x1² + x2² qui les sépare."""
    from sklearn.datasets import make_circles

    X, y = make_circles(n_samples=300, noise=0.08, factor=0.5, random_state=0)
    X, y = X[::2], y[::2]  # un point sur deux suffit à voir la forme, et allège le fichier
    r2 = (X**2).sum(1)
    fig = plt.figure(figsize=(10.5, 4.4))
    g = fig.add_subplot(1, 2, 1)
    g.plot(X[y == 0, 0], X[y == 0, 1], "o", color=BLEU, ms=4)
    g.plot(X[y == 1, 0], X[y == 1, 1], "o", color=AMBRE, ms=4)
    g.set_aspect("equal")
    g.set_xlabel("x₁")
    g.set_ylabel("x₂")
    g.grid(True, color=GRILLE, lw=0.8)
    d = fig.add_subplot(1, 2, 2, projection="3d")
    for k, c in [(0, BLEU), (1, AMBRE)]:
        d.scatter(X[y == k, 0], X[y == k, 1], r2[y == k], color=c, s=8, depthshade=False, rasterized=True)
    gx, gy = np.meshgrid(np.linspace(-1.2, 1.2, 2), np.linspace(-1.2, 1.2, 2))
    d.plot_surface(gx, gy, np.full_like(gx, 0.5), color=VERT, alpha=0.25)
    d.set_xlabel("x₁")
    d.set_ylabel("x₂")
    d.set_zlabel("x₁² + x₂²")
    d.view_init(elev=14, azim=-60)
    fig.tight_layout()
    enregistrer(fig, S18, "plongement-cercles.svg")


def svm_rbf_gamma():
    """Cours 4 : zones de décision d'une SVM gaussienne sur les demi-lunes selon gamma."""
    from sklearn.datasets import make_moons
    from sklearn.model_selection import train_test_split
    from sklearn.svm import SVC

    X, y = make_moons(n_samples=400, noise=0.3, random_state=0)
    X_tr, _, y_tr, _ = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
    fig, axes = plt.subplots(1, 3, figsize=(10.5, 3.6), sharey=True)
    for ax, gm in zip(axes, [0.1, 1, 100]):
        m = SVC(gamma=gm, C=1).fit(X_tr, y_tr)
        # modèle entraîné sur les 280 points ; on n'en dessine qu'un sur trois pour garder un fichier léger
        _zones(ax, m, X_tr[::3], y_tr[::3], [BLEU, AMBRE], [BLEU_CLAIR, AMBRE_CLAIR], pas=110, marge=0.4)
        ax.set_title(f"γ = {gm}".replace(".", ","), fontsize=12, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S18, "svm-rbf-gamma.svg")


# ---------------------------------------------------------------- semaine 19
S19 = "bloc-2/semaine-19"


def arbre_decoupage():
    """Cours 1 : un arbre de profondeur 2 sur deux variables des tumeurs, et son découpage en rectangles."""
    from sklearn.datasets import load_breast_cancer
    from sklearn.model_selection import train_test_split
    from sklearn.tree import DecisionTreeClassifier

    d = load_breast_cancer()
    X, y = d.data[:, [7, 20]], 1 - d.target  # concavités moyennes, rayon maximal
    X_tr, _, y_tr, _ = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
    t = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X_tr, y_tr).tree_
    noms = ["concavités moyennes", "rayon maximal"]
    fig, (g, dr) = plt.subplots(1, 2, figsize=(11, 4.6), gridspec_kw={"width_ratios": [1.05, 1]})
    g.axis("off")
    g.set_xlim(0, 1)
    g.set_ylim(0, 1)
    pos = {0: (0.5, 0.85), 1: (0.25, 0.5), 4: (0.75, 0.5)}

    def boite(x, yy, texte_, couleur):
        g.text(x, yy, texte_, ha="center", va="center", fontsize=9.5, color=ENCRE,
               bbox=dict(boxstyle="round,pad=0.4", fc=couleur, ec=DOUX, lw=0.8))

    for noeud, (x, yy) in pos.items():
        boite(x, yy, f"{noms[t.feature[noeud]]}\n≤ {t.threshold[noeud]:.3g} ?".replace(".", ","), "white")
    feuilles = {2: (0.12, 0.13), 3: (0.38, 0.13), 5: (0.62, 0.13), 6: (0.88, 0.13)}
    for f, (x, yy) in feuilles.items():
        b, m = t.value[f][0] * t.n_node_samples[f]
        classe = "maligne" if m > b else "bénigne"
        boite(x, yy, f"{classe}\n{int(round(b))} B · {int(round(m))} M", AMBRE_CLAIR if m > b else BLEU_CLAIR)
    for parent, enfants in {0: (1, 4), 1: (2, 3), 4: (5, 6)}.items():
        x0, y0 = pos[parent]
        for k, e in enumerate(enfants):
            x1, y1 = pos.get(e, feuilles.get(e))
            g.annotate("", xy=(x1, y1 + 0.07), xytext=(x0, y0 - 0.07), arrowprops=dict(arrowstyle="-|>", color=DOUX, lw=1))
            g.text((x0 + x1) / 2 + (-0.04 if k == 0 else 0.04), (y0 + y1) / 2, "oui" if k == 0 else "non", fontsize=8.5, color=DOUX, ha="center")
    dr.plot(X_tr[y_tr == 0, 0], X_tr[y_tr == 0, 1], "o", color=BLEU, ms=3.5, mew=0)
    dr.plot(X_tr[y_tr == 1, 0], X_tr[y_tr == 1, 1], "o", color=AMBRE, ms=3.5, mew=0)
    s0, s1, s4 = t.threshold[0], t.threshold[1], t.threshold[4]
    xm, xM, ym, yM = 0, X_tr[:, 0].max() * 1.03, X_tr[:, 1].min() * 0.95, X_tr[:, 1].max() * 1.03
    rects = [((xm, ym), s0 - xm, s1 - ym, t.feature[1]), ((xm, s1), s0 - xm, yM - s1, t.feature[1])]
    dr.axvline(s0, color=ENCRE, lw=1.8)
    if t.feature[1] == 1:
        dr.plot([xm, s0], [s1, s1], color=ENCRE, lw=1.4)
    else:
        dr.plot([s1, s1], [ym, yM], color=ENCRE, lw=1.4)
    if t.feature[4] == 1:
        dr.plot([s0, xM], [s4, s4], color=ENCRE, lw=1.4)
    else:
        dr.plot([s4, s4], [ym, yM], color=ENCRE, lw=1.4)
    dr.set_xlim(xm, xM)
    dr.set_ylim(ym, yM)
    dr.set_xlabel(noms[0])
    dr.set_ylabel(noms[1])
    dr.grid(True, color=GRILLE, lw=0.8)
    del rects
    fig.tight_layout()
    enregistrer(fig, S19, "arbre-decoupage.svg")


def foret_frontieres():
    """Cours 2 : zones de décision d'un arbre, d'un bagging et d'une forêt sur des demi-lunes bruitées."""
    from sklearn.datasets import make_moons
    from sklearn.ensemble import BaggingClassifier, RandomForestClassifier
    from sklearn.tree import DecisionTreeClassifier

    X, y = make_moons(n_samples=300, noise=0.3, random_state=1)
    modeles = [("un arbre", DecisionTreeClassifier(random_state=0)),
               ("bagging (200 arbres)", BaggingClassifier(DecisionTreeClassifier(), n_estimators=200, random_state=0)),
               ("forêt aléatoire (200 arbres)", RandomForestClassifier(n_estimators=200, random_state=0))]
    fig, axes = plt.subplots(1, 3, figsize=(10.5, 3.5), sharey=True)
    for ax, (nom, m) in zip(axes, modeles):
        m.fit(X, y)
        _zones(ax, m, X[::2], y[::2], [BLEU, AMBRE], [BLEU_CLAIR, AMBRE_CLAIR], pas=120, marge=0.4)
        ax.set_title(nom, fontsize=11, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S19, "foret-frontieres.svg")


def boosting_etapes():
    """Cours 3 : prédictions du gradient boosting après 1, 10 et 100 arbres, et courbes d'erreur."""
    from sklearn.ensemble import GradientBoostingRegressor
    from sklearn.model_selection import train_test_split

    rng = np.random.default_rng(0)
    x = np.sort(rng.uniform(0, 6, 300))
    y = np.sin(x) + 0.3 * rng.normal(size=300)
    X_tr, X_te, y_tr, y_te = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)
    gb = GradientBoostingRegressor(learning_rate=0.1, n_estimators=200, max_depth=2, random_state=0).fit(X_tr, y_tr)
    grille = np.linspace(0, 6, 400).reshape(-1, 1)
    etapes = list(gb.staged_predict(grille))
    fig, (g, d) = plt.subplots(1, 2, figsize=(10.5, 4))
    g.plot(X_tr[:, 0], y_tr, "o", color=DOUX, ms=3, mew=0, alpha=0.6)
    for k, c in [(1, ROUGE), (10, AMBRE), (100, BLEU)]:
        g.plot(grille[:, 0], etapes[k - 1], color=c, lw=2.2, label=f"{k} arbre{'s' if k > 1 else ''}")
    g.set_xlabel("x")
    g.set_ylabel("y")
    g.legend(frameon=False, fontsize=10)
    g.grid(True, color=GRILLE, lw=0.8)
    rmse = lambda X_, y_: [np.sqrt(np.mean((y_ - p) ** 2)) for p in gb.staged_predict(X_)]
    e_tr, e_te = rmse(X_tr, y_tr), rmse(X_te, y_te)
    n = np.arange(1, 201)
    d.plot(n, e_tr, color=VERT, lw=2.2, label="entraînement")
    d.plot(n, e_te, color=AMBRE, lw=2.2, label="test")
    k = int(np.argmin(e_te))
    d.plot([k + 1], [e_te[k]], "o", color=ENCRE, ms=6)
    d.annotate(f"minimum : {k + 1} arbres", (k + 1, e_te[k]), xytext=(k + 30, e_te[k] + 0.12), fontsize=9.5, color=ENCRE,
               arrowprops=dict(arrowstyle="-|>", color=DOUX, lw=1))
    d.set_xlabel("nombre d'arbres")
    d.set_ylabel("RMSE")
    d.legend(frameon=False, fontsize=10)
    d.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S19, "boosting-etapes.svg")


def _credits():
    import pandas as pd

    rng = np.random.default_rng(0)
    n = 30000
    age = rng.integers(20, 70, n)
    contrat = rng.choice(["CDI", "CDD", "indépendant", "sans emploi"], n, p=[0.6, 0.2, 0.12, 0.08])
    revenu = np.round(rng.lognormal(np.log(2200), 0.45, n) * np.where(contrat == "sans emploi", 0.45, 1.0))
    montant = np.round(rng.lognormal(np.log(12000), 0.8, n), -2)
    duree = rng.choice([12, 24, 36, 48, 60, 84], n)
    incidents = rng.poisson(0.3, n)
    anciennete = np.round(np.minimum(rng.exponential(6, n), age - 18), 1)
    region = rng.choice([f"R{k}" for k in range(1, 9)], n)
    endettement = montant / duree * 1.05 / revenu
    z = (-3.2 + 6.0 * np.maximum(endettement - 0.33, 0) + 0.9 * incidents - 0.06 * np.minimum(anciennete, 10)
         + np.select([contrat == "CDD", contrat == "indépendant", contrat == "sans emploi"], [0.5, 0.4, 1.3], 0)
         + 0.02 * np.abs(age - 40) + 0.6 * (incidents > 0) * (contrat != "CDI") + 0.2 * (region == "R3"))
    defaut = rng.binomial(1, 1 / (1 + np.exp(-z)))
    credits = pd.DataFrame({"age": age, "revenu": revenu.astype(float), "montant": montant, "duree": duree,
                            "incidents": incidents, "anciennete": anciennete,
                            "contrat": pd.Categorical(contrat), "region": pd.Categorical(region)})
    credits.loc[rng.random(n) < 0.06, "revenu"] = np.nan
    return credits, defaut


def xgb_arret_importance():
    """Cours 4 : AUC de validation selon le nombre d'arbres, et importance par gain."""
    import pandas as pd
    import xgboost as xgb
    from sklearn.model_selection import train_test_split

    credits, defaut = _credits()
    X_tr, _, y_tr, _ = train_test_split(credits, defaut, test_size=0.2, random_state=0, stratify=defaut)
    X_fit, X_val, y_fit, y_val = train_test_split(X_tr, y_tr, test_size=0.2, random_state=0, stratify=y_tr)
    sans = xgb.XGBClassifier(n_estimators=2000, learning_rate=0.05, max_depth=4, enable_categorical=True,
                             tree_method="hist", eval_metric="auc", random_state=0)
    sans.fit(X_fit, y_fit, eval_set=[(X_fit, y_fit), (X_val, y_val)], verbose=False)
    r = sans.evals_result()
    avec = xgb.XGBClassifier(n_estimators=2000, learning_rate=0.05, max_depth=4, subsample=0.8, colsample_bytree=0.8,
                             enable_categorical=True, tree_method="hist", early_stopping_rounds=50, eval_metric="auc", random_state=0)
    avec.fit(X_fit, y_fit, eval_set=[(X_val, y_val)], verbose=False)
    fig, (g, d) = plt.subplots(1, 2, figsize=(10.5, 4), gridspec_kw={"width_ratios": [1.3, 1]})
    n = np.arange(1, 2001)
    g.plot(n, r["validation_0"]["auc"], color=VERT, lw=2, label="entraînement")
    g.plot(n, r["validation_1"]["auc"], color=AMBRE, lw=2, label="validation")
    k = int(np.argmax(r["validation_1"]["auc"]))
    g.axvline(k + 1, color=ENCRE, lw=1.2, ls="--")
    g.text(k + 40, 0.80, f"meilleur : {k + 1} arbres", fontsize=9.5, color=ENCRE, bbox=BOITE)
    g.set_xscale("log")
    g.set_ylim(0.78, 1.0)
    g.set_yticks([0.8, 0.85, 0.9, 0.95, 1.0])
    g.set_xlabel("nombre d'arbres (échelle logarithmique)")
    g.set_ylabel("AUC")
    g.legend(frameon=False, fontsize=10, loc="upper left")
    g.grid(True, color=GRILLE, lw=0.8)
    imp = pd.Series(avec.get_booster().get_score(importance_type="gain"))
    imp = (imp / imp.sum()).sort_values()
    d.barh(range(len(imp)), imp.values, color=BLEU)
    d.set_yticks(range(len(imp)), imp.index)
    for i, v in enumerate(imp.values):
        d.text(v + 0.005, i, f"{100 * v:.0f} %", va="center", fontsize=9, color=ENCRE)
    d.set_xlim(0, imp.max() * 1.25)
    d.set_xlabel("part du gain total")
    d.grid(True, axis="x", color=GRILLE, lw=0.8)
    d.set_axisbelow(True)
    fig.tight_layout()
    enregistrer(fig, S19, "xgb-arret-importance.svg")


# ---------------------------------------------------------------- audit du programme (déc. 2026)
def acp_vins():
    """Semaine 6, cours 6 : carte des vins et cercle des corrélations."""
    from sklearn.datasets import load_wine
    from sklearn.decomposition import PCA
    from sklearn.preprocessing import StandardScaler

    d = load_wine()
    Z = StandardScaler().fit_transform(d.data)
    acp = PCA(n_components=2).fit(Z)
    signe = np.sign([acp.components_[0][6], acp.components_[1][9]])
    P = acp.transform(Z) * signe
    comp = acp.components_ * signe[:, None]
    corr = comp.T * np.sqrt(acp.explained_variance_)
    fig, (g, dr) = plt.subplots(1, 2, figsize=(10.5, 4.8))
    for k, c in enumerate([BLEU, AMBRE, VERT]):
        g.plot(P[d.target == k, 0], P[d.target == k, 1], "o", color=c, ms=4.5, mew=0, label=f"cépage {k}")
    g.axhline(0, color=GRILLE, lw=1)
    g.axvline(0, color=GRILLE, lw=1)
    r = acp.explained_variance_ratio_
    g.set_xlabel(f"composante 1 ({100 * r[0]:.1f} %)".replace(".", ","))
    g.set_ylabel(f"composante 2 ({100 * r[1]:.1f} %)".replace(".", ","))
    g.legend(frameon=False, fontsize=9.5)
    noms = {6: ("flavonoïdes", 0, -0.09), 5: ("phénols totaux", 0, 0.1), 11: ("OD280/OD315", 0, -0.08),
            8: ("proanthocyanidines", 0.02, -0.05), 7: ("phénols non flav.", 0, 0.09),
            9: ("intensité couleur", 0, 0.08), 0: ("alcool", 0.03, 0.05), 12: ("proline", 0.04, 0.03)}
    t = np.linspace(0, 2 * np.pi, 200)
    dr.plot(np.cos(t), np.sin(t), color=DOUX, lw=1)
    dr.axhline(0, color=GRILLE, lw=1)
    dr.axvline(0, color=GRILLE, lw=1)
    for j in range(13):
        principal = j in noms
        dr.annotate("", xy=corr[j], xytext=(0, 0),
                    arrowprops=dict(arrowstyle="-|>", color=BLEU if principal else DOUX, lw=1.4 if principal else 0.8))
        if principal:
            nom, dx, dy = noms[j]
            dr.text(corr[j, 0] + dx + (0.03 if corr[j, 0] >= 0 else -0.03), corr[j, 1] + dy, nom, fontsize=8.5,
                    color=ENCRE, ha="left" if corr[j, 0] >= 0 else "right", va="center")
    dr.set_xlim(-1.25, 1.25)
    dr.set_ylim(-1.15, 1.15)
    dr.set_aspect("equal")
    dr.set_xlabel("corrélation avec la composante 1")
    dr.set_ylabel("corrélation avec la composante 2")
    fig.tight_layout()
    enregistrer(fig, S6, "acp-vins.svg")


def concentration():
    """Semaine 10, cours 6 : probabilité exacte d'écart et bornes de Tchebychev et de Hoeffding."""
    from scipy.stats import binom

    n = 100
    eps = np.linspace(0.02, 0.3, 120)
    exacte = [binom.cdf(np.floor(n * (0.5 - e) + 1e-9), n, 0.5) + binom.sf(np.ceil(n * (0.5 + e) - 1e-9) - 1, n, 0.5) for e in eps]
    tcheb = np.minimum(0.25 / (n * eps**2), 1)
    hoef = np.minimum(2 * np.exp(-2 * n * eps**2), 1)
    fig, ax = plt.subplots(figsize=(7.6, 4.4))
    ax.step(eps, exacte, where="mid", color=ENCRE, lw=2, label="probabilité exacte")
    ax.plot(eps, hoef, color=BLEU, lw=2.4, label="borne de Hoeffding")
    ax.plot(eps, tcheb, color=AMBRE, lw=2.4, label="borne de Tchebychev")
    ax.set_yscale("log")
    ax.set_ylim(1e-9, 1.5)
    ax.set_xlabel("écart ε de la fréquence de pile à 0,5 (100 lancers)")
    ax.set_ylabel("probabilité (échelle logarithmique)")
    ax.legend(frameon=False, fontsize=10)
    ax.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S10, "concentration.svg")


def dualite():
    """Semaine 13, cours 6 : géométrie KKT et fonction duale de « min x² + y² sous x + y >= 2 »."""
    fig, (g, d) = plt.subplots(1, 2, figsize=(10.5, 4.4))
    xs = np.linspace(-0.5, 2.5, 300)
    gx, gy = np.meshgrid(xs, xs)
    g.contour(gx, gy, gx**2 + gy**2, levels=[0.5, 1, 2, 3, 4.5, 6.5], colors=[DOUX], linewidths=1)
    g.fill_between(xs, 2 - xs, 2.5, color=VERT, alpha=0.12)
    g.plot(xs, 2 - xs, color=VERT, lw=2)
    g.text(1.75, 1.95, "zone permise\nx + y ≥ 2", fontsize=9.5, color=ENCRE, ha="center")
    g.plot([1], [1], "o", color=ENCRE, ms=7)
    g.annotate("", xy=(1.45, 1.45), xytext=(1, 1), arrowprops=dict(arrowstyle="-|>", color=AMBRE, lw=2))
    g.text(1.5, 1.32, "∇f", color=AMBRE, fontsize=11)
    g.annotate("", xy=(0.6, 0.6), xytext=(1, 1), arrowprops=dict(arrowstyle="-|>", color=BLEU, lw=2))
    g.text(0.42, 0.72, "∇g", color=BLEU, fontsize=11)
    g.text(1.05, 0.82, "(1, 1)", fontsize=9.5, color=ENCRE)
    g.set_xlim(-0.5, 2.5)
    g.set_ylim(-0.5, 2.5)
    g.set_aspect("equal")
    g.set_xlabel("x")
    g.set_ylabel("y")
    lam = np.linspace(0, 4, 300)
    d.plot(lam, 2 * lam - lam**2 / 2, color=BLEU, lw=2.4, label="fonction duale d(λ)")
    d.axhline(2, color=AMBRE, lw=1.6, ls="--", label="valeur optimale = 2")
    d.plot([2], [2], "o", color=ENCRE, ms=7)
    d.text(2.08, 1.72, "λ* = 2", fontsize=10, color=ENCRE)
    d.set_ylim(-0.2, 2.6)
    d.set_xlabel("λ")
    d.legend(frameon=False, fontsize=10, loc="lower center")
    d.grid(True, color=GRILLE, lw=0.8)
    fig.tight_layout()
    enregistrer(fig, S13, "dualite.svg")


def dimension_vc():
    """Semaine 15, cours 6 : les droites pulvérisent 3 points, pas 4."""
    from itertools import product

    from sklearn.svm import SVC

    pts = np.array([[0.0, 0.0], [1.0, 0.0], [0.4, 0.9]])
    fig = plt.figure(figsize=(11, 4.4))
    grille = fig.add_gridspec(2, 6, width_ratios=[1, 1, 1, 1, 0.25, 2.2])
    for k, etiq in enumerate(product([0, 1], repeat=3)):
        ax = fig.add_subplot(grille[k // 4, k % 4])
        etiq = np.array(etiq)
        for p, e in zip(pts, etiq):
            ax.plot(*p, "o", color=AMBRE if e else BLEU, ms=8)
        if 0 < etiq.sum() < 3:
            svm = SVC(kernel="linear", C=1e6).fit(pts, etiq)
            w, b = svm.coef_[0], svm.intercept_[0]
            xs = np.linspace(-0.4, 1.4, 2)
            if abs(w[1]) > 1e-9:
                ax.plot(xs, -(w[0] * xs + b) / w[1], color=ENCRE, lw=1.3)
            else:
                ax.axvline(-b / w[0], color=ENCRE, lw=1.3)
        ax.set_xlim(-0.4, 1.4)
        ax.set_ylim(-0.4, 1.3)
        ax.set_xticks([])
        ax.set_yticks([])
        ax.set_aspect("equal")
    ax = fig.add_subplot(grille[:, 5])
    carre = np.array([[0, 0], [1, 1], [0, 1], [1, 0]])
    for p, e in zip(carre, [1, 1, 0, 0]):
        ax.plot(*p, "o", color=AMBRE if e else BLEU, ms=12)
    ax.text(0.5, -0.38, "aucune droite ne sépare\nces deux couleurs", ha="center", fontsize=10, color=ENCRE)
    ax.set_xlim(-0.4, 1.4)
    ax.set_ylim(-0.6, 1.4)
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_aspect("equal")
    fig.text(0.33, 0.97, "3 points : les 8 étiquetages sont réalisables", ha="center", fontsize=11, color=ENCRE)
    fig.text(0.82, 0.97, "4 points : impossible", ha="center", fontsize=11, color=ENCRE)
    fig.tight_layout(rect=(0, 0, 1, 0.94))
    enregistrer(fig, S15, "dimension-vc.svg")


def ridge_noyau():
    """Semaine 18, cours 5 : régression ridge à noyau selon lambda et gamma, et décomposition en bosses."""
    from sklearn.kernel_ridge import KernelRidge
    from sklearn.model_selection import train_test_split

    rng = np.random.default_rng(0)
    x = np.sort(rng.uniform(0, 6, 300))
    y = np.sin(x) + 0.3 * rng.normal(size=300)
    X_tr, _, y_tr, _ = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)
    grille = np.linspace(0, 6, 400).reshape(-1, 1)
    fig, (g, d) = plt.subplots(1, 2, figsize=(10.5, 4.2))
    g.plot(X_tr[:, 0], y_tr, "o", color=DOUX, ms=3, mew=0, alpha=0.6)
    for (lam, gm), c, nom in [((10, 1), AMBRE, "λ = 10 : trop régularisé"), ((0.1, 1), BLEU, "λ = 0,1, γ = 1"),
                              ((1e-4, 30), ROUGE, "λ = 0,0001, γ = 30 : suit le bruit")]:
        m = KernelRidge(kernel="rbf", gamma=gm, alpha=lam).fit(X_tr, y_tr)
        g.plot(grille[:, 0], m.predict(grille), color=c, lw=2 if c != ROUGE else 1.2, label=nom)
    g.set_xlabel("x")
    g.set_ylabel("y")
    g.set_ylim(-2.2, 2.2)
    g.legend(frameon=False, fontsize=9, loc="lower left")
    g.grid(True, color=GRILLE, lw=0.8)
    ordre = np.argsort(X_tr[:, 0])
    petit = ordre[::18]                                   # 12 exemples, pour voir chaque bosse
    m = KernelRidge(kernel="rbf", gamma=1, alpha=0.1).fit(X_tr[petit], y_tr[petit])
    alpha = m.dual_coef_.ravel()
    for a_i, x_i in zip(alpha, X_tr[petit, 0]):
        d.plot(grille[:, 0], a_i * np.exp(-((grille[:, 0] - x_i) ** 2)), color=DOUX, lw=1)
    d.plot(X_tr[petit, 0], y_tr[petit], "o", color=ENCRE, ms=4)
    d.plot(grille[:, 0], m.predict(grille), color=BLEU, lw=2.4, label="f = Σ αᵢ K(xᵢ, ·)")
    d.set_xlabel("x")
    d.legend(frameon=False, fontsize=10, loc="lower left")
    d.grid(True, color=GRILLE, lw=0.8)
    d.set_title("12 exemples : leurs bosses αᵢ K(xᵢ, ·) et leur somme", fontsize=10.5, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S18, "ridge-noyau.svg")


S20 = "bloc-2/semaine-20"


def clustering_lunes():
    """Semaine 20, cours 1 : K-means, Ward et DBSCAN sur deux lunes ; silhouette des vins."""
    from sklearn.cluster import DBSCAN, AgglomerativeClustering, KMeans
    from sklearn.datasets import load_wine, make_moons
    from sklearn.metrics import adjusted_rand_score, silhouette_score
    from sklearn.preprocessing import StandardScaler

    X, y = make_moons(300, noise=0.06, random_state=0)
    modeles = [
        ("K-means (K = 2)", KMeans(2, n_init=10, random_state=0).fit_predict(X)),
        ("hiérarchique, Ward", AgglomerativeClustering(2).fit_predict(X)),
        ("DBSCAN (ε = 0,2)", DBSCAN(eps=0.2, min_samples=5).fit_predict(X)),
    ]
    fig, axes = plt.subplots(1, 4, figsize=(14, 3.6), gridspec_kw={"width_ratios": [1, 1, 1, 1.15]})
    for ax, (nom, lab) in zip(axes[:3], modeles):
        for k, c in zip([0, 1, -1], [BLEU, AMBRE, DOUX]):
            ax.plot(X[lab == k, 0], X[lab == k, 1], "o", color=c, ms=3.5, mew=0)
        ari = adjusted_rand_score(y, lab)
        ax.set_title(f"{nom}\nRand ajusté : {ari:.2f}".replace(".", ","), fontsize=10.5, color=ENCRE)
        ax.set_xticks([])
        ax.set_yticks([])
        ax.set_aspect("equal")
    Z = StandardScaler().fit_transform(load_wine().data)
    Ks = range(2, 7)
    sil = [silhouette_score(Z, KMeans(K, n_init=10, random_state=0).fit_predict(Z)) for K in Ks]
    ine = [KMeans(K, n_init=10, random_state=0).fit(Z).inertia_ for K in Ks]
    g = axes[3]
    g.plot(list(Ks), sil, "o-", color=BLEU, lw=2)
    g.set_xlabel("nombre de groupes K")
    g.set_ylabel("silhouette moyenne", color=BLEU)
    g.set_xticks(list(Ks))
    g.annotate("maximum : K = 3", (3, sil[1]), xytext=(3.25, sil[1] - 0.002), fontsize=9.5, color=BLEU)
    d = g.twinx()
    d.plot(list(Ks), ine, "s--", color=AMBRE, lw=1.5, ms=4)
    d.set_ylabel("inertie", color=AMBRE)
    d.spines["right"].set_visible(True)
    g.set_title("vins standardisés", fontsize=10.5, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S20, "clustering-lunes.svg")


def em_melange():
    """Semaine 20, cours 2 : EM sur six points ; K-means contre mélange sur deux nuages allongés."""
    from sklearn.cluster import KMeans
    from sklearn.mixture import GaussianMixture

    def normale(x, m, s):
        return np.exp(-((x - m) ** 2) / (2 * s * s)) / (s * np.sqrt(2 * np.pi))

    xs = np.array([1, 2, 3, 7, 8, 9])
    etats = [("départ", (0.5, 2.5, 2.0), (0.5, 6.5, 2.0), ":"),
             ("itération 1", (0.471, 2.169, 1.356), (0.529, 7.525, 1.769), "--"),
             ("itération 3", (0.5, 2.0, 0.816), (0.5, 8.0, 0.817), "-")]
    fig, (g, dr) = plt.subplots(1, 2, figsize=(11, 4.2))
    t = np.linspace(-1, 11, 400)
    for nom, a, b, style in etats:
        g.plot(t, a[0] * normale(t, a[1], a[2]), style, color=BLEU, lw=1.8)
        g.plot(t, b[0] * normale(t, b[1], b[2]), style, color=AMBRE, lw=1.8, label=nom)
    g.plot(xs, np.zeros(6), "o", color=ENCRE, ms=7, zorder=3)
    g.legend(frameon=False, fontsize=9.5, title="composantes", title_fontsize=9.5)
    g.set_xlabel("x")
    g.set_ylabel("π · densité")
    g.set_title("EM sur six points", fontsize=10.5, color=ENCRE)

    rng = np.random.default_rng(0)
    rot = np.array([[np.cos(0.5), -np.sin(0.5)], [np.sin(0.5), np.cos(0.5)]])
    A = rng.normal(size=(200, 2)) * [2.5, 0.35] @ rot.T
    B = rng.normal(size=(200, 2)) * [2.5, 0.35] @ rot.T + [-1.0, 1.8]
    X = np.vstack([A, B])
    km = KMeans(2, n_init=10, random_state=0).fit_predict(X)
    gm = GaussianMixture(2, init_params="random_from_data", n_init=10, random_state=0).fit(X)
    for k, (c, m) in enumerate([(BLEU, "o"), (AMBRE, "s")]):
        dr.plot(X[km == k, 0], X[km == k, 1], m, color=c, ms=3, mew=0, alpha=0.55)
    for mu, cov in zip(gm.means_, gm.covariances_):
        val, vec = np.linalg.eigh(cov)
        ang = np.linspace(0, 2 * np.pi, 200)
        ell = (vec @ (np.sqrt(val)[:, None] * 2 * np.array([np.cos(ang), np.sin(ang)]))).T + mu
        dr.plot(ell[:, 0], ell[:, 1], color=VERT, lw=2.2)
    dr.plot([], [], color=VERT, lw=2.2, label="mélange gaussien (ellipses à 2 écarts-types)")
    dr.plot([], [], "o", color=DOUX, ms=4, label="couleurs : groupes des K-means")
    dr.legend(frameon=False, fontsize=9, loc="lower right")
    dr.set_aspect("equal")
    dr.set_xticks([])
    dr.set_yticks([])
    dr.set_title("deux nuages allongés", fontsize=10.5, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S20, "em-melange.svg")


def acp_chiffres():
    """Semaine 20, cours 3 : variance cumulée et reconstructions des chiffres."""
    from sklearn.datasets import load_digits
    from sklearn.decomposition import PCA
    from sklearn.model_selection import train_test_split

    d = load_digits()
    X_tr, X_te, y_tr, y_te = train_test_split(d.data, d.target, test_size=0.25, random_state=0, stratify=d.target)
    cumul = np.cumsum(PCA().fit(X_tr).explained_variance_ratio_)
    fig = plt.figure(figsize=(12, 4.6))
    g = fig.add_axes([0.06, 0.13, 0.36, 0.78])
    g.plot(np.arange(1, 65), cumul, color=BLEU, lw=2.2)
    for seuil in [0.8, 0.9, 0.95]:
        k = int(np.searchsorted(cumul, seuil) + 1)
        g.plot([k, k], [0, cumul[k - 1]], ":", color=AMBRE, lw=1.4)
        g.plot(k, cumul[k - 1], "o", color=AMBRE, ms=6)
        g.text(k + 1.2, cumul[k - 1] - 0.05, f"{int(seuil * 100)} % : {k}", color=AMBRE, fontsize=9.5, bbox=BOITE)
    g.set_xlim(0, 64)
    g.set_ylim(0, 1.02)
    g.set_xlabel("nombre de composantes")
    g.set_ylabel("variance expliquée cumulée")
    g.grid(color=GRILLE, lw=0.6)

    exemples = [np.where(y_te == c)[0][0] for c in [0, 2, 3, 5, 8]]
    bruit = X_te + np.random.default_rng(0).normal(0, 4, X_te.shape)
    acp13 = PCA(13).fit(X_tr)
    lignes = [("original", X_te)]
    for k in [2, 10, 40]:
        p = PCA(k).fit(X_tr)
        lignes.append((f"{k} composantes", p.inverse_transform(p.transform(X_te))))
    lignes.append(("bruité", bruit))
    lignes.append(("débruité (13)", acp13.inverse_transform(acp13.transform(bruit))))
    for r, (nom, M) in enumerate(lignes):
        for c, i in enumerate(exemples):
            ax = fig.add_axes([0.55 + c * 0.075, 0.80 - r * 0.145, 0.07, 0.13])
            ax.imshow(np.clip(M[i], 0, 16).reshape(8, 8), cmap="Greys", vmin=0, vmax=16, interpolation="nearest")
            ax.set_xticks([])
            ax.set_yticks([])
            for s in ax.spines.values():
                s.set_visible(False)
            if c == 0:
                ax.text(-1.2, 3.5, nom, ha="right", va="center", fontsize=9.5, color=ENCRE)
    enregistrer(fig, S20, "acp-chiffres.svg")


def tsne_umap():
    """Semaine 20, cours 4 : ACP, t-SNE et UMAP sur les chiffres (nécessite umap-learn)."""
    import umap
    from sklearn.datasets import load_digits
    from sklearn.decomposition import PCA
    from sklearn.manifold import TSNE

    X, y = load_digits(return_X_y=True)
    cartes = [("ACP", PCA(2).fit_transform(X)),
              ("t-SNE (perplexité 30)", TSNE(2, perplexity=30, random_state=0).fit_transform(X)),
              ("UMAP (15 voisins)", umap.UMAP(n_neighbors=15, random_state=0).fit_transform(X))]
    couleurs = plt.get_cmap("tab10").colors
    fig, axes = plt.subplots(1, 3, figsize=(13, 4.4))
    for ax, (nom, E) in zip(axes, cartes):
        for c in range(10):
            ax.scatter(E[y == c, 0], E[y == c, 1], s=4, color=couleurs[c], rasterized=True)
            m = np.median(E[y == c], axis=0)
            ax.text(m[0], m[1], str(c), fontsize=11, weight="bold", color=ENCRE, ha="center", va="center", bbox=BOITE)
        ax.set_title(nom, fontsize=11, color=ENCRE)
        ax.set_xticks([])
        ax.set_yticks([])
    fig.tight_layout()
    with plt.rc_context({"savefig.dpi": 72}):  # nuages de 1 797 points en image : fichier léger
        enregistrer(fig, S20, "tsne-umap.svg")


S21 = "bloc-2/semaine-21"


def _annonces():
    """Les 3 000 annonces de location simulées de la semaine 21 (même code que le cours 1)."""
    import pandas as pd

    rng = np.random.default_rng(21)
    n = 3000
    quartiers = [f"Q{k:02d}" for k in range(1, 41)]
    niveau = dict(zip(quartiers, rng.normal(0, 0.35, 40)))           # effet du quartier (log)
    mer = dict(zip(quartiers, rng.uniform(0.2, 12, 40)))             # distance à la mer (km)
    poids = rng.dirichlet(np.full(40, 0.8))
    q = rng.choice(quartiers, n, p=poids)
    pieces = rng.choice([1, 2, 3, 4, 5, 6], n, p=[0.15, 0.3, 0.27, 0.16, 0.08, 0.04])
    surface = np.round(pieces * rng.normal(22, 5, n) + rng.normal(10, 6, n)).clip(15, 400)
    etage = rng.choice([0, 1, 2, 3, 4, 5, 6, 7, 8], n, p=[0.25, 0.2, 0.17, 0.13, 0.1, 0.06, 0.04, 0.03, 0.02])
    ascenseur = np.where(etage >= 3, rng.random(n) < 0.6, rng.random(n) < 0.1).astype(int)
    meuble = (rng.random(n) < 0.25).astype(int)
    clim = (rng.random(n) < 0.45).astype(int)
    mois = rng.integers(1, 13, n)
    dist = np.array([mer[k] for k in q]) + rng.normal(0, 0.3, n).clip(-0.15, None)
    log_loyer = (11.7 + np.array([niveau[k] for k in q]) + 0.85 * np.log(surface / 60)
                 + 0.25 * meuble + 0.08 * clim - 0.025 * dist
                 + np.where(etage >= 4, np.where(ascenseur == 1, 0.06, -0.12), 0)
                 + 0.05 * np.cos(2 * np.pi * (mois - 1) / 12)          # annonces plus chères en janvier
                 + rng.normal(0, 0.18, n))
    annonces = pd.DataFrame({
        "quartier": q, "surface": surface, "pieces": pieces, "etage": etage, "ascenseur": ascenseur,
        "meuble": meuble, "climatisation": clim, "distance_mer": dist.round(2), "mois": mois,
        "loyer": np.round(np.exp(log_loyer), -3),
    })
    # la surface manque plus souvent dans les petites annonces bon marché
    p_manque = np.where(annonces["loyer"] < annonces["loyer"].quantile(0.3), 0.3, 0.06)
    annonces.loc[rng.random(n) < p_manque, "surface"] = np.nan
    annonces["annonceur"] = [f"A{k:04d}" for k in rng.integers(0, 1500, n)]   # identifiant de l'agence ou du particulier
    return annonces


def _boosting_annonces(**reglages):
    from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
    from sklearn.ensemble import HistGradientBoostingRegressor
    from sklearn.model_selection import KFold
    from sklearn.pipeline import Pipeline
    from sklearn.preprocessing import TargetEncoder

    num = ["surface", "pieces", "etage", "ascenseur", "meuble", "climatisation", "distance_mer", "mois"]
    p = Pipeline([
        ("prep", ColumnTransformer([("num", "passthrough", num), ("q", TargetEncoder(cv=KFold(5, shuffle=True, random_state=0)), ["quartier"])])),
        ("hgb", HistGradientBoostingRegressor(max_iter=300, random_state=0, **reglages)),
    ])
    return TransformedTargetRegressor(p, func=np.log, inverse_func=np.exp)


def preparation_gains():
    """Semaine 21, cours 1 : ce que rapporte chaque choix de préparation (valeurs calculées dans le cours)."""
    etapes = [
        ("prédire le loyer médian", 68988, DOUX),
        ("Ridge, sans le quartier", 48854, BLEU),
        ("+ quartier en one-hot", 32502, BLEU),
        ("+ indicateur de surface manquante", 32177, BLEU),
        ("+ cible en logarithme", 29792, BLEU),
        ("+ log(surface), mois cyclique", 26606, BLEU),
        ("gradient boosting (cible encodée, log)", 25999, AMBRE),
    ]
    fig, ax = plt.subplots(figsize=(9, 4.2))
    y = np.arange(len(etapes))[::-1]
    for yi, (nom, v, c) in zip(y, etapes):
        ax.barh(yi, v, color=c, height=0.62)
        ax.text(v + 800, yi, f"{v:,}".replace(",", " "), va="center", fontsize=10, color=ENCRE)
    ax.set_yticks(y)
    ax.set_yticklabels([e[0] for e in etapes], fontsize=10)
    ax.set_xlabel("erreur absolue moyenne, validation croisée à 5 plis (FCFA)")
    ax.set_xlim(0, 78000)
    ax.grid(axis="x", color=GRILLE, lw=0.6)
    fig.tight_layout()
    enregistrer(fig, S21, "preparation-gains.svg")


def recherche_hyperparametres():
    """Semaine 21, cours 2 : grille contre hasard ; meilleur score selon le nombre d'essais (nécessite optuna)."""
    import optuna
    from scipy.stats import loguniform, randint
    from sklearn.model_selection import KFold, RandomizedSearchCV, cross_val_score, train_test_split

    optuna.logging.set_verbosity(optuna.logging.WARNING)
    fig, (g, d) = plt.subplots(1, 2, figsize=(12, 4.6), gridspec_kw={"width_ratios": [1, 1.25]})
    grille = [(x, y) for x in (0.17, 0.5, 0.83) for y in (0.17, 0.5, 0.83)]
    hasard = np.random.default_rng(1).uniform(0.05, 0.95, (9, 2))
    f = lambda x: np.exp(-((x - 0.62) ** 2) / 0.01)  # noqa: E731
    xs = np.linspace(0, 1, 200)
    for decal, pts, coul, nom in [(0, grille, AMBRE, "grille : 3 valeurs"), (1.25, hasard, BLEU, "hasard : 9 valeurs")]:
        for x, y in pts:
            g.plot(decal + x, y, "o", color=coul, ms=7)
            g.plot([decal + x, decal + x], [-0.12, -0.04], color=coul, lw=2.5)
        g.add_patch(plt.Rectangle((decal, 0), 1, 1, fill=False, ec=DOUX))
        g.plot(decal + xs, -0.45 + 0.3 * f(xs), color=VERT, lw=1.6)
        g.text(decal + 0.5, 1.07, nom, ha="center", color=coul, fontsize=11)
    g.text(1.125, -0.6, "hyperparamètre important →   (en vert : l'effet sur le score)", ha="center", fontsize=9.5, color=ENCRE)
    g.text(-0.08, 0.5, "hyperparamètre\nsans effet", ha="right", va="center", fontsize=9.5, color=ENCRE)
    g.set_xlim(-0.45, 2.35)
    g.set_ylim(-0.7, 1.2)
    g.axis("off")

    a = _annonces()
    X = a.drop(columns=["loyer", "annonceur"])
    X_tr, X_te, y_tr, y_te = train_test_split(X, a["loyer"], test_size=0.25, random_state=0)
    cv = KFold(5, shuffle=True, random_state=0)
    P = "regressor__hgb__"
    lois = {P + "learning_rate": loguniform(0.01, 0.5), P + "max_leaf_nodes": randint(4, 128),
            P + "min_samples_leaf": randint(2, 150), P + "l2_regularization": loguniform(1e-4, 10)}
    r = RandomizedSearchCV(_boosting_annonces(), lois, n_iter=60, cv=cv, scoring="neg_mean_absolute_error",
                           random_state=0, n_jobs=2).fit(X_tr, y_tr)
    alea = -r.cv_results_["mean_test_score"]

    def objectif(essai):
        m = _boosting_annonces(
            learning_rate=essai.suggest_float("lr", 0.01, 0.5, log=True), max_leaf_nodes=essai.suggest_int("f", 4, 128),
            min_samples_leaf=essai.suggest_int("m", 2, 150), l2_regularization=essai.suggest_float("l2", 1e-4, 10, log=True))
        return -cross_val_score(m, X_tr, y_tr, cv=cv, scoring="neg_mean_absolute_error").mean()

    etude = optuna.create_study(direction="minimize", sampler=optuna.samplers.TPESampler(seed=0))
    etude.optimize(objectif, n_trials=60)
    tpe = np.array([t.value for t in etude.trials])
    k = np.arange(1, 61)
    d.plot(k, np.minimum.accumulate(alea), color=BLEU, lw=2.2, label="recherche aléatoire")
    d.plot(k, np.minimum.accumulate(tpe), color=VERT, lw=2.2, label="Optuna (TPE)")
    d.axhline(27736, color=DOUX, ls=":", lw=1.5)
    d.text(60, 27736 + 120, "réglages par défaut", ha="right", fontsize=9.5, color=ENCRE)
    d.axhline(25384, color=AMBRE, ls="--", lw=1.5)
    d.text(60, 25384 + 120, "meilleure grille (27 essais)", ha="right", fontsize=9.5, color=AMBRE)
    d.set_xlabel("nombre d'essais")
    d.set_ylabel("meilleure erreur de validation croisée (FCFA)")
    d.set_ylim(25000, 30500)
    d.legend(frameon=False, loc="upper right", bbox_to_anchor=(1, 0.9))
    d.grid(color=GRILLE, lw=0.6)
    fig.tight_layout()
    enregistrer(fig, S21, "recherche-hyperparametres.svg")


def dependance_partielle():
    """Semaine 21, cours 3 : dépendance partielle (surface avec courbes ICE, mois, distance à la mer)."""
    from sklearn.inspection import partial_dependence
    from sklearn.model_selection import train_test_split

    a = _annonces()
    X = a.drop(columns=["loyer", "annonceur"]).astype({"mois": float})
    X_tr, X_te, y_tr, y_te = train_test_split(X, a["loyer"], test_size=0.25, random_state=0)
    m = _boosting_annonces(learning_rate=0.165, max_leaf_nodes=4, min_samples_leaf=40, l2_regularization=0.0005).fit(X_tr, y_tr)
    fig, axes = plt.subplots(1, 3, figsize=(13, 4))
    surf = np.linspace(25, 160, 28)
    res = partial_dependence(m, X_tr, ["surface"], custom_values={"surface": surf}, kind="both")
    ice = res["individual"][0][np.random.default_rng(0).choice(len(X_tr), 60, replace=False)]
    for c in ice:
        axes[0].plot(surf, c / 1000, color=BLEU, alpha=0.12, lw=0.8)
    axes[0].plot(surf, res["average"][0] / 1000, color=BLEU, lw=2.6)
    axes[0].set_xlabel("surface (m²)")
    axes[0].set_ylim(0, 600)
    mois = np.arange(1, 13, dtype=float)
    pm = partial_dependence(m, X_tr, ["mois"], custom_values={"mois": mois}, kind="average")["average"][0]
    axes[1].plot(mois, pm / 1000, "o-", color=VERT, lw=2.2)
    axes[1].set_xticks(range(1, 13))
    axes[1].set_xlabel("mois de l'annonce")
    dist = np.linspace(0.5, 12, 24)
    pdist = partial_dependence(m, X_tr, ["distance_mer"], custom_values={"distance_mer": dist}, kind="average")["average"][0]
    axes[2].plot(dist, pdist / 1000, color=AMBRE, lw=2.4, label="dépendance partielle du modèle")
    vrai = pdist[0] * np.exp(-0.025 * (dist - dist[0]))
    axes[2].plot(dist, vrai / 1000, ":", color=ENCRE, lw=2, label="vraie relation simulée (−2,5 % par km)")
    axes[2].legend(frameon=False, fontsize=9, loc="lower left")
    axes[2].set_xlabel("distance à la mer (km)")
    axes[2].set_ylim(100, 180)
    for ax in axes:
        ax.set_ylabel("loyer prédit moyen (milliers de FCFA)")
        ax.grid(color=GRILLE, lw=0.6)
    fig.tight_layout()
    enregistrer(fig, S21, "dependance-partielle.svg")


def graines_appariees():
    """Semaine 21, cours 4 : erreurs de test de deux modèles sur 10 graines de découpage."""
    from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
    from sklearn.impute import SimpleImputer
    from sklearn.linear_model import RidgeCV
    from sklearn.metrics import mean_absolute_error
    from sklearn.model_selection import train_test_split
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import OneHotEncoder, StandardScaler

    a = _annonces()
    X = a.drop(columns=["loyer", "annonceur"])
    X["log_surface"] = np.log(X["surface"])
    X["mois_cos"] = np.cos(2 * np.pi * (X["mois"] - 1) / 12)
    X["mois_sin"] = np.sin(2 * np.pi * (X["mois"] - 1) / 12)
    cols = ["log_surface", "pieces", "etage", "ascenseur", "meuble", "climatisation", "distance_mer", "mois_cos", "mois_sin"]

    def ridge():
        prep = ColumnTransformer([
            ("num", make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), cols),
            ("q", OneHotEncoder(handle_unknown="ignore"), ["quartier"]),
        ])
        return TransformedTargetRegressor(make_pipeline(prep, RidgeCV(alphas=np.logspace(-3, 3, 13))), func=np.log, inverse_func=np.exp)

    res = []
    for s in range(10):
        X_tr, X_te, y_tr, y_te = train_test_split(X, a["loyer"], test_size=0.25, random_state=s)
        b = _boosting_annonces(learning_rate=0.165, max_leaf_nodes=4, min_samples_leaf=40, l2_regularization=0.0005)
        res.append((mean_absolute_error(y_te, b.fit(X_tr, y_tr).predict(X_te)),
                    mean_absolute_error(y_te, ridge().fit(X_tr, y_tr).predict(X_te))))
    res = np.array(res) / 1000
    fig, ax = plt.subplots(figsize=(6.5, 4.6))
    for u, v in res:
        ax.plot([0, 1], [u, v], color=BLEU, lw=1.6, alpha=0.8)
        ax.plot(0, u, "o", color=VERT, ms=7)
        ax.plot(1, v, "o", color=AMBRE, ms=7)
    ax.set_xticks([0, 1])
    ax.set_xticklabels(["gradient boosting", "Ridge"], fontsize=11)
    ax.set_xlim(-0.3, 1.3)
    ax.set_ylabel("erreur de test (milliers de FCFA)")
    d = res[:, 1] - res[:, 0]
    ax.set_title(f"10 graines : la Ridge perd {int((d > 0).sum())} fois sur 10, de {d.mean():.1f} millier de FCFA en moyenne".replace(".", ","),
                 fontsize=10.5, color=ENCRE)
    ax.grid(axis="y", color=GRILLE, lw=0.6)
    fig.tight_layout()
    enregistrer(fig, S21, "graines-appariees.svg")

import os  # noqa: E402
import pandas as pd  # noqa: E402


S22 = "bloc-2/semaine-22"
WPDX_CSV = os.environ.get("WPDX_CSV", "wpdx_enhanced.csv")  # fichier HDX « Water Point Data Exchange (SLE) », non versionné


def _points_eau_2016():
    """Inventaire 2016 préparé comme au cours 2 de la semaine 22 (nécessite le fichier HDX)."""
    import pandas as pd

    brut = pd.read_csv(WPDX_CSV, skiprows=[1], low_memory=False)
    points = brut[(brut["dataset_title"] == "Ministry of Water Resources_Sierra Leone_2016")
                  & brut["status_id"].isin(["Yes", "No"])].copy()
    points["en_panne"] = (points["status_id"] == "No").astype(int)
    points.loc[(points["install_year"] < 1950) | (points["install_year"] > 2016), "install_year"] = np.nan
    return points.reset_index(drop=True)


def _modeles_points_eau():
    from sklearn.compose import ColumnTransformer
    from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
    from sklearn.impute import SimpleImputer
    from sklearn.linear_model import LogisticRegression
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder, StandardScaler

    num = ["lat_deg", "lon_deg", "install_year", "local_population", "assigned_population",
           "distance_to_primary", "distance_to_secondary", "distance_to_tertiary", "distance_to_city", "distance_to_town"]
    cat = ["water_source_clean", "water_tech_clean", "management_clean", "installer",
           "clean_adm1", "clean_adm2", "clean_adm3", "is_urban"]
    logistique = make_pipeline(
        ColumnTransformer([
            ("num", make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), num),
            ("cat", OneHotEncoder(handle_unknown="infrequent_if_exist", min_frequency=20), cat),
        ]),
        LogisticRegression(max_iter=3000),
    )
    ordinal = ColumnTransformer([("num", "passthrough", num),
                                 ("cat", OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1), cat)])
    foret = make_pipeline(ordinal, SimpleImputer(strategy="median"),
                          RandomForestClassifier(n_estimators=300, min_samples_leaf=5, n_jobs=-1, random_state=0))
    idx = list(range(len(num), len(num) + len(cat)))
    boosting = make_pipeline(ordinal, HistGradientBoostingClassifier(categorical_features=idx, random_state=0))
    return num, cat, {"logistique": logistique, "forêt": foret, "boosting": boosting}


def gain_visites():
    """Semaine 22, cours 1 : part des pannes trouvées selon la part de points visités."""
    from sklearn.model_selection import StratifiedGroupKFold, cross_val_predict

    p = _points_eau_2016()
    num, cat, modeles = _modeles_points_eau()
    X = p[num + cat].copy()
    X[cat] = X[cat].astype(str)
    y = p["en_panne"].to_numpy()
    cv = StratifiedGroupKFold(5, shuffle=True, random_state=0)
    score = cross_val_predict(modeles["logistique"], X, y, cv=cv, groups=p["clean_adm3"], method="predict_proba")[:, 1]
    district = np.zeros(len(y))
    for tr, te in cv.split(X, y, p["clean_adm3"]):
        taux = pd.Series(y[tr]).groupby(p["clean_adm2"].to_numpy()[tr]).mean()
        district[te] = p["clean_adm2"].iloc[te].map(taux).fillna(y[tr].mean()).to_numpy()
    fig, ax = plt.subplots(figsize=(7.5, 4.8))
    parts = np.arange(1, len(y) + 1) / len(y)
    for s, nom, c in [(score, "régression logistique", BLEU), (district, "taux du district", AMBRE)]:
        ordre = np.argsort(-s, kind="stable")
        ax.plot(parts, np.cumsum(y[ordre]) / y.sum(), color=c, lw=2.2, label=nom)
    ax.plot([0, 1], [0, 1], ":", color=DOUX, lw=1.8, label="hasard")
    k = int(round(0.2 * len(y)))
    r = y[np.argsort(-score, kind="stable")[:k]].sum() / y.sum()
    ax.axvline(0.2, color=ENCRE, lw=1, ls="--")
    ax.plot(0.2, r, "o", color=BLEU, ms=7)
    ax.text(0.23, r - 0.13, f"20 % des points visités :\n{r * 100:.0f} % des pannes trouvées", fontsize=10, color=BLEU, bbox=BOITE)
    ax.set_xlabel("part des points visités (du plus au moins risqué)")
    ax.set_ylabel("part des pannes trouvées")
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.legend(frameon=False, loc="lower right")
    ax.grid(color=GRILLE, lw=0.6)
    ax.set_title("Inventaire 2016, validation par chefferie", fontsize=10.5, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S22, "gain-visites.svg")


def pannes_exploration():
    """Semaine 22, cours 2 : part de points en panne par district, gestionnaire, technologie et âge."""
    p = _points_eau_2016()
    moyenne = p["en_panne"].mean()
    p["age"] = pd.cut(2016 - p["install_year"], [-1, 2, 5, 10, 20, 100],
                      labels=["0-2 ans", "3-5 ans", "6-10 ans", "11-20 ans", "plus de 20 ans"])
    noms_gestion = {"Community Management": "communautaire", "Private Operator/Delegated Management": "opérateur privé",
                    "School Management": "école", "No Management": "aucun", "Direct Government Operation": "État",
                    "Health Care Facility": "centre de santé", "Other Institutional Management": "autre institution"}
    p["gestion"] = p["management_clean"].map(noms_gestion)
    noms_tech = {"Hand Pump - India Mark": "pompe India Mark", "Public Tapstand": "borne-fontaine",
                 "Hand Pump - Kardia": "pompe Kardia", "Hand Pump": "pompe (non précisée)", "Hydram Pump": "bélier hydraulique",
                 "Hand Pump - PB Mark II": "pompe PB Mark II", "Hand Pump - Rope": "pompe à corde"}
    p["tech"] = p["water_tech_clean"].map(noms_tech)
    fig, axes = plt.subplots(1, 4, figsize=(16, 5.2), gridspec_kw={"width_ratios": [1.15, 1, 1, 0.8]})
    for ax, col, titre in zip(axes, ["clean_adm2", "gestion", "tech", "age"], ["district", "gestionnaire", "technologie", "âge du point"]):
        t = p.groupby(col, observed=True)["en_panne"].agg(["mean", "size"])
        t = t[t["size"] >= 100]
        if col != "age":
            t = t.sort_values("mean")
        ax.barh(range(len(t)), t["mean"] * 100, color=BLEU, height=0.65)
        ax.set_yticks(range(len(t)))
        ax.set_yticklabels(t.index, fontsize=9.5)
        if col == "age":
            ax.invert_yaxis()
        ax.axvline(moyenne * 100, color=AMBRE, lw=1.6, ls="--")
        ax.set_title(titre, fontsize=11, color=ENCRE)
        ax.set_xlabel("% en panne")
        ax.set_xlim(0, 55)
        ax.grid(axis="x", color=GRILLE, lw=0.6)
    axes[0].text(moyenne * 100 + 0.8, -0.9, "moyenne 27 %", color=AMBRE, fontsize=9)
    fig.tight_layout()
    enregistrer(fig, S22, "pannes-exploration.svg")


def comparaison_schemas():
    """Semaine 22, cours 3 : PR-AUC moyenne des références et des modèles selon le schéma de validation."""
    from sklearn.metrics import average_precision_score
    from sklearn.model_selection import StratifiedGroupKFold, StratifiedKFold

    p = _points_eau_2016()
    num, cat, modeles = _modeles_points_eau()
    X = p[num + cat].copy()
    X[cat] = X[cat].astype(str)
    y = p["en_panne"].to_numpy()
    resultats = {}
    for schema, cv, groupes in [("validation aléatoire", StratifiedKFold(5, shuffle=True, random_state=0), None),
                                ("validation par chefferie", StratifiedGroupKFold(5, shuffle=True, random_state=0), p["clean_adm3"])]:
        sc = {k: [] for k in ["hasard", "taux du district", "logistique", "forêt", "boosting"]}
        for pli, (tr, te) in enumerate(cv.split(X, y, groupes)):
            taux = pd.Series(y[tr]).groupby(p["clean_adm2"].to_numpy()[tr]).mean()
            sc["hasard"].append(average_precision_score(y[te], np.random.default_rng(pli).random(len(te))))
            sc["taux du district"].append(average_precision_score(y[te], p["clean_adm2"].iloc[te].map(taux).fillna(y[tr].mean())))
            for nom, m in modeles.items():
                sc[nom].append(average_precision_score(y[te], m.fit(X.iloc[tr], y[tr]).predict_proba(X.iloc[te])[:, 1]))
        resultats[schema] = {k: (np.mean(v), np.std(v)) for k, v in sc.items()}
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.6), sharey=True)
    couleurs = [DOUX, AMBRE, BLEU, VERT, VERT]
    for ax, (schema, r) in zip(axes, resultats.items()):
        noms = list(r)
        ax.bar(range(5), [r[n][0] for n in noms], yerr=[r[n][1] for n in noms], color=couleurs, capsize=4, width=0.65)
        for i, n in enumerate(noms):
            ax.text(i, r[n][0] + r[n][1] + 0.012, f"{r[n][0]:.2f}".replace(".", ","), ha="center", fontsize=10, color=ENCRE)
        ax.axhline(y.mean(), color=ENCRE, ls=":", lw=1.4)
        ax.set_xticks(range(5))
        ax.set_xticklabels(noms, fontsize=10)
        ax.set_title(schema, fontsize=11.5, color=ENCRE)
        ax.set_ylim(0, 0.72)
        ax.grid(axis="y", color=GRILLE, lw=0.6)
    axes[0].set_ylabel("PR-AUC moyenne (5 plis, ± écart-type)")
    axes[0].text(-0.45, y.mean() + 0.012, "proportion de pannes", ha="left", fontsize=9, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S22, "comparaison-schemas.svg")


S23 = "bloc-2/semaine-23"


def _scores_sans_position():
    """Semaine 23 : prédictions hors pli (par chefferie) de la logistique sans latitude, longitude ni chefferie."""
    from sklearn.model_selection import StratifiedGroupKFold, cross_val_predict
    from sklearn.base import clone

    p = _points_eau_2016()
    num, cat, modeles = _modeles_points_eau()
    num = [c for c in num if c not in ("lat_deg", "lon_deg")]
    cat = [c for c in cat if c != "clean_adm3"]
    modele = clone(modeles["logistique"]).set_params(columntransformer__transformers=[
        ("num", modeles["logistique"][0].transformers[0][1], num),
        ("cat", modeles["logistique"][0].transformers[1][1], cat)])
    X = p[num + cat].copy()
    X[cat] = X[cat].astype(str)
    cv = StratifiedGroupKFold(5, shuffle=True, random_state=0)
    p["score"] = cross_val_predict(modele, X, p["en_panne"], cv=cv, groups=p["clean_adm3"], method="predict_proba")[:, 1]
    return p


def equite_districts():
    """Semaine 23, cours 1 : visites et pannes trouvées par district, selon la règle de répartition."""
    p = _scores_sans_position()
    k = int(round(0.2 * len(p)))
    p["national"] = False
    p.loc[p["score"].rank(ascending=False, method="first") <= k, "national"] = True
    p["district"] = False
    for _, idx in p.groupby("clean_adm2").groups.items():
        sous = p.loc[idx]
        kk = int(round(0.2 * len(sous)))
        p.loc[sous["score"].rank(ascending=False, method="first").loc[lambda r: r <= kk].index, "district"] = True
    t = p.groupby("clean_adm2").apply(lambda d: pd.Series({
        "part": d["national"].mean() * 100,
        "national": d.loc[d["national"], "en_panne"].sum() / d["en_panne"].sum() * 100,
        "par_district": d.loc[d["district"], "en_panne"].sum() / d["en_panne"].sum() * 100,
    })).sort_values("part")
    fig, (g, d) = plt.subplots(1, 2, figsize=(13, 5.6), sharey=True)
    y = np.arange(len(t))
    g.barh(y, t["part"], color=BLEU, height=0.65)
    g.axvline(20, color=AMBRE, lw=1.6, ls="--")
    g.text(20.8, len(t) - 0.6, "20 % en moyenne", color=AMBRE, fontsize=9.5)
    g.set_yticks(y)
    g.set_yticklabels(t.index, fontsize=10)
    g.set_xlabel("% des points du district visités")
    g.set_title("règle nationale : où vont les visites", fontsize=11.5, color=ENCRE)
    g.grid(axis="x", color=GRILLE, lw=0.6)
    h = 0.38
    d.barh(y + h / 2, t["national"], height=h, color=BLEU, label="règle nationale (34 % au total)")
    d.barh(y - h / 2, t["par_district"], height=h, color=VERT, label="20 % par district (31 % au total)")
    d.set_xlabel("% des pannes du district trouvées")
    d.set_title("pannes trouvées dans chaque district", fontsize=11.5, color=ENCRE)
    d.set_xlim(0, 75)
    d.grid(axis="x", color=GRILLE, lw=0.6)
    d.legend(loc="lower right", fontsize=9.5, frameon=False)
    fig.tight_layout()
    enregistrer(fig, S23, "equite-districts.svg")


def plan_rapport():
    """Semaine 23, cours 2 : le plan d'un rapport technique en pyramide inversée, et ses lecteurs."""
    from matplotlib.patches import FancyBboxPatch

    sections = ["résumé pour décideur", "question et contexte", "données, provenance et licence", "méthode",
                "résultats avec incertitude", "limites et risques", "recommandations", "annexes et reproductibilité"]
    lecteurs = [("décideur", 0, 1, AMBRE), ("technicien", 2, 6, BLEU), ("vous dans six mois", 7, 7, VERT)]
    fig, ax = plt.subplots(figsize=(11, 6.2))
    n = len(sections)
    for i, s in enumerate(sections):
        largeur = 7.6 - 0.62 * i
        y = n - 1 - i
        couleur = AMBRE if i <= 1 or i == 6 else (VERT if i == 7 else BLEU)
        ax.add_patch(FancyBboxPatch((-largeur / 2, y - 0.38), largeur, 0.76, boxstyle="round,pad=0.02,rounding_size=0.12",
                                    fc="white", ec=couleur, lw=1.8))
        ax.text(0, y, f"{i + 1}. {s}", ha="center", va="center", fontsize=12, color=ENCRE)
    for nom, debut, fin, couleur in lecteurs:
        y1, y2 = n - 1 - debut + 0.35, n - 1 - fin - 0.35
        ax.plot([4.6, 4.6], [y2, y1], color=couleur, lw=3, solid_capstyle="round")
        ax.text(4.85, (y1 + y2) / 2, nom, va="center", fontsize=12, color=couleur)
    ax.text(4.85, n - 1 - 6, "(et décideur)", va="center", fontsize=10, color=AMBRE)
    ax.annotate("", xy=(-4.6, -0.4), xytext=(-4.6, n - 0.6),
                arrowprops={"arrowstyle": "-|>", "color": DOUX, "lw": 1.6})
    ax.text(-4.85, (n - 1) / 2, "du plus lu au plus détaillé", rotation=90, va="center", ha="center", fontsize=11, color=DOUX)
    ax.set_xlim(-5.3, 7.4)
    ax.set_ylim(-0.7, n - 0.3)
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S23, "plan-rapport.svg")


def fil_rouge_bloc2():
    """Semaine 23, cours 3 : la chaîne d'un projet d'apprentissage, semaine par semaine."""
    from matplotlib.patches import FancyBboxPatch

    etapes = [("cadrer la décision", "22"), ("découper sans fuite", "15"), ("choisir la métrique", "17"),
              ("comparer\ndes modèles\nrégularisés", "16, 18, 19"), ("régler dans\nun pipeline", "21"),
              ("interpréter sans\nconfondre causes", "21"), ("rapporter avec\nl'incertitude", "23")]
    fig, ax = plt.subplots(figsize=(13, 4.4))
    xs = np.arange(len(etapes)) * 1.85
    for i, ((nom, sem), x) in enumerate(zip(etapes, xs)):
        couleur = AMBRE if i in (0, 6) else BLEU
        ax.add_patch(FancyBboxPatch((x - 0.8, 0.55), 1.6, 1.2, boxstyle="round,pad=0.02,rounding_size=0.12",
                                    fc="white", ec=couleur, lw=1.8))
        ax.text(x, 1.25, nom, ha="center", va="center", fontsize=10, color=ENCRE)
        ax.text(x, 0.75, f"semaine {sem}" if "," not in sem else f"semaines {sem}", ha="center", va="center", fontsize=9, color=DOUX)
        if i < len(etapes) - 1:
            ax.annotate("", xy=(x + 1.03, 1.15), xytext=(x + 0.82, 1.15),
                        arrowprops={"arrowstyle": "-|>", "color": DOUX, "lw": 1.4})
    xe = xs[1]
    ax.add_patch(FancyBboxPatch((xe - 0.8, -0.85), 1.6, 0.9, boxstyle="round,pad=0.02,rounding_size=0.12",
                                fc="white", ec=VERT, lw=1.8))
    ax.text(xe, -0.22, "explorer\nsans étiquettes", ha="center", va="center", fontsize=9.5, color=ENCRE)
    ax.text(xe, -0.68, "semaine 20", ha="center", va="center", fontsize=9, color=DOUX)
    ax.annotate("", xy=(xe, 0.53), xytext=(xe, 0.07), arrowprops={"arrowstyle": "-|>", "color": VERT, "lw": 1.4})
    ax.text(xs[-1], 2.05, "un modèle ne vaut que par son évaluation honnête pour l'usage prévu",
            ha="right", fontsize=11, color=AMBRE, style="italic")
    ax.set_xlim(xs[0] - 1, xs[-1] + 1)
    ax.set_ylim(-1, 2.35)
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S23, "fil-rouge-bloc2.svg")


S24 = "bloc-3/semaine-24"


def _chiffres():
    """Semaine 24 : chiffres manuscrits, pixels entre 0 et 1, 30 % pour le test."""
    from sklearn.datasets import load_digits
    from sklearn.model_selection import train_test_split

    X, y = load_digits(return_X_y=True)
    return train_test_split(X / 16.0, y, test_size=0.3, stratify=y, random_state=0)


def _softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)


def _mlp_numpy(activation="relu", eta=0.1, epoques=30, graine=0):
    """Le réseau 64 → 32 → 10 du cours, entraîné en NumPy ; renvoie l'historique par époque."""
    Xtr, Xte, ytr, yte = _chiffres()
    fonctions = {"relu": (lambda z: np.maximum(z, 0), lambda z, h: (z > 0).astype(float)),
                 "tanh": (np.tanh, lambda z, h: 1 - h ** 2),
                 "sigmoide": (lambda z: 1 / (1 + np.exp(-z)), lambda z, h: h * (1 - h))}
    f, df = fonctions[activation]
    rng = np.random.default_rng(graine)
    p = {"W1": rng.normal(0, np.sqrt((2 if activation == "relu" else 1) / 64), (64, 32)), "b1": np.zeros(32),
         "W2": rng.normal(0, np.sqrt(1 / 32), (32, 10)), "b2": np.zeros(10)}

    def avant(X):
        z1 = X @ p["W1"] + p["b1"]
        h = f(z1)
        return z1, h, _softmax(h @ p["W2"] + p["b2"])

    def perte(P, y):
        return -np.log(P[np.arange(len(y)), y]).mean()

    historique = []
    for _ in range(epoques):
        ordre = rng.permutation(len(Xtr))
        for i in range(0, len(ordre), 32):
            j = ordre[i:i + 32]
            z1, h, P = avant(Xtr[j])
            d2 = P.copy()
            d2[np.arange(len(j)), ytr[j]] -= 1
            d2 /= len(j)
            d1 = (d2 @ p["W2"].T) * df(z1, h)
            p["W2"] -= eta * h.T @ d2
            p["b2"] -= eta * d2.sum(0)
            p["W1"] -= eta * Xtr[j].T @ d1
            p["b1"] -= eta * d1.sum(0)
        Ptr, Pte = avant(Xtr)[2], avant(Xte)[2]
        historique.append((perte(Ptr, ytr), (Ptr.argmax(1) == ytr).mean(), perte(Pte, yte), (Pte.argmax(1) == yte).mean()))
    return np.array(historique)


def xor_couche_cachee():
    """Semaine 24, cours 1 : le XOR dans le plan d'entrée, puis après la couche cachée ReLU."""
    X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
    y = np.array([0, 1, 1, 0])
    H = np.maximum(X @ np.array([[1, 1], [1, 1.0]]) + np.array([0, -1.0]), 0)
    fig, (g, d) = plt.subplots(1, 2, figsize=(10, 4.6))
    for ax, pts, titre, noms in [(g, X, "plan d'entrée $(x_1, x_2)$", ("$x_1$", "$x_2$")),
                                  (d, H, "après la couche cachée $(h_1, h_2)$", ("$h_1$", "$h_2$"))]:
        for classe, couleur, marque in [(0, BLEU, "o"), (1, AMBRE, "s")]:
            sel = y == classe
            ax.scatter(pts[sel, 0], pts[sel, 1], s=180, color=couleur, marker=marque, zorder=3,
                       label=f"XOR = {classe}", edgecolor="white", linewidth=1.5)
        ax.set_title(titre, fontsize=12, color=ENCRE)
        ax.set_xlabel(noms[0])
        ax.set_ylabel(noms[1])
        ax.grid(color=GRILLE, lw=0.6)
        ax.set_aspect("equal")
    g.set_xlim(-0.4, 1.4)
    g.set_ylim(-0.4, 1.4)
    for (a, b), t in zip(X, ["(0, 0)", "(0, 1)", "(1, 0)", "(1, 1)"]):
        g.annotate(t, (a, b), xytext=(10, 10), textcoords="offset points", fontsize=10, color=DOUX)
    g.text(0.5, -0.32, "aucune droite ne sépare les deux classes", ha="center", fontsize=10, color=DOUX)
    d.set_xlim(-0.4, 2.5)
    d.set_ylim(-0.4, 1.5)
    xs = np.linspace(-0.4, 2.5, 10)
    d.plot(xs, (xs - 0.5) / 2, color=VERT, lw=2, ls="--")
    d.annotate("(0, 1) et (1, 0)\nconfondus en (1, 0)", (1.03, -0.03), xytext=(1.35, -0.3), fontsize=9.5, color=DOUX,
               arrowprops={"arrowstyle": "->", "color": DOUX})
    d.text(0.9, 1.3, "droite séparatrice : $h_1 - 2h_2 = 0{,}5$", ha="center", fontsize=9.5, color=VERT)
    d.legend(loc="upper left", fontsize=9.5, frameon=False, bbox_to_anchor=(0, 0.88))
    fig.tight_layout()
    enregistrer(fig, S24, "xor-couche-cachee.svg")


def activations():
    """Semaine 24, cours 2 : activations, dérivées, et exactitude de test selon l'activation."""
    z = np.linspace(-4, 4, 400)
    s = 1 / (1 + np.exp(-z))
    fig, axes = plt.subplots(1, 3, figsize=(15, 4.6))
    courbes = [("sigmoïde", s, s * (1 - s), AMBRE), ("tanh", np.tanh(z), 1 - np.tanh(z) ** 2, VERT),
               ("ReLU", np.maximum(z, 0), (z > 0).astype(float), BLEU)]
    for nom, f, df, c in courbes:
        axes[0].plot(z, f, color=c, lw=2.2, label=nom)
        axes[1].plot(z, df, color=c, lw=2.2, label=nom)
    axes[0].set_ylim(-1.2, 3)
    axes[0].set_title("activations", fontsize=12, color=ENCRE)
    axes[1].set_title("dérivées", fontsize=12, color=ENCRE)
    axes[1].axhline(0.25, color=AMBRE, lw=1, ls=":")
    axes[1].text(-3.9, 0.29, "0,25 : maximum de la sigmoïde", fontsize=9.5, color=AMBRE)
    for ax in axes[:2]:
        ax.set_xlabel("$z$")
        ax.grid(color=GRILLE, lw=0.6)
        ax.legend(fontsize=9.5, frameon=False, loc="upper left")
    for nom, act, c in [("ReLU", "relu", BLEU), ("tanh", "tanh", VERT), ("sigmoïde", "sigmoide", AMBRE)]:
        h = _mlp_numpy(act)
        axes[2].plot(np.arange(1, 31), h[:, 3] * 100, color=c, lw=2.2, label=nom)
    axes[2].set_title("exactitude de test, même réseau", fontsize=12, color=ENCRE)
    axes[2].set_xlabel("époque")
    axes[2].set_ylabel("%")
    axes[2].set_ylim(20, 100)
    axes[2].grid(color=GRILLE, lw=0.6)
    axes[2].legend(fontsize=9.5, frameon=False, loc="lower right")
    fig.tight_layout()
    enregistrer(fig, S24, "activations.svg")


def _boite(ax, x, y, l, h, texte_, couleur, taille=11):
    from matplotlib.patches import FancyBboxPatch

    ax.add_patch(FancyBboxPatch((x - l / 2, y - h / 2), l, h, boxstyle="round,pad=0.02,rounding_size=0.1",
                                fc="white", ec=couleur, lw=1.8))
    ax.text(x, y, texte_, ha="center", va="center", fontsize=taille, color=ENCRE)


def propagation_avant():
    """Semaine 24, cours 3 : schéma de la propagation avant d'un lot, avec les formes."""
    fig, ax = plt.subplots(figsize=(13, 3.6))
    etapes = [("image 8 × 8\naplatie", "(32, 64)", DOUX), ("64 → 32\nlinéaire + ReLU", "(32, 32)", BLEU),
              ("32 → 10\nlinéaire", "(32, 10)", BLEU), ("softmax\nligne par ligne", "(32, 10)", VERT),
              ("perte\nmoyenne", "un nombre", AMBRE)]
    xs = np.arange(len(etapes)) * 2.6
    for (t, forme, c), x in zip(etapes, xs):
        _boite(ax, x, 1, 2.0, 1.1, t, c)
        ax.text(x, 0.15, forme, ha="center", fontsize=11, color=c)
    for x in xs[:-1]:
        ax.annotate("", xy=(x + 1.55, 1), xytext=(x + 1.05, 1), arrowprops={"arrowstyle": "-|>", "color": DOUX, "lw": 1.5})
    ax.text(xs[0] - 1, 1.75, "sous chaque étape : la forme du tableau pour un lot de 32 images", fontsize=10.5, color=DOUX)
    ax.set_xlim(xs[0] - 1.2, xs[-1] + 1.2)
    ax.set_ylim(-0.1, 1.95)
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S24, "propagation-avant.svg")


def retropropagation():
    """Semaine 24, cours 4 : la propagation avant et la rétropropagation, avec les valeurs réutilisées."""
    fig, ax = plt.subplots(figsize=(13, 4.8))
    avant = ["$X$", "$Z_1 = XW_1 + b_1$", "$H = \\mathrm{ReLU}(Z_1)$", "$Z_2 = HW_2 + b_2$", "$P = \\mathrm{softmax}(Z_2)$", "$L$"]
    arriere = ["$\\delta_{W_1} = X^\\top\\delta_{Z_1}$", "$\\delta_{Z_1} = \\delta_H \\odot \\mathbf{1}[Z_1 > 0]$",
               "$\\delta_H = \\delta_{Z_2}W_2^\\top$", "$\\delta_{W_2} = H^\\top\\delta_{Z_2}$", "$\\delta_{Z_2} = (P - Y)/n$"]
    xs = np.arange(6) * 2.25
    for x, t in zip(xs, avant):
        _boite(ax, x, 2.2, 1.8, 0.8, t, BLEU, 10.5)
    for x in xs[:-1]:
        ax.annotate("", xy=(x + 1.33, 2.2), xytext=(x + 0.92, 2.2), arrowprops={"arrowstyle": "-|>", "color": BLEU, "lw": 1.5})
    xa = xs[:5] + 1.125
    for x, t in zip(xa, arriere):
        _boite(ax, x, 0.4, 1.95, 0.8, t, AMBRE, 9.5)
    for x in xa[1:]:
        ax.annotate("", xy=(x - 1.28, 0.4), xytext=(x - 0.98, 0.4), arrowprops={"arrowstyle": "-|>", "color": AMBRE, "lw": 1.5})
    ax.annotate("", xy=(xa[-1] + 0.6, 0.82), xytext=(xs[-1], 1.78), arrowprops={"arrowstyle": "-|>", "color": AMBRE, "lw": 1.5})
    for xsrc, xdst in [(xs[0], xa[0]), (xs[1], xa[1]), (xs[2], xa[3])]:
        ax.annotate("", xy=(xdst, 0.82), xytext=(xsrc, 1.78),
                    arrowprops={"arrowstyle": "->", "color": DOUX, "lw": 1, "ls": ":"})
    ax.text(xs[0] - 1, 2.95, "propagation avant : on garde X, Z₁, H", fontsize=11, color=BLEU)
    ax.text(xs[0] - 1, -0.45, "rétropropagation : de la perte vers l'entrée, en réutilisant les valeurs gardées (pointillés)",
            fontsize=11, color=AMBRE)
    ax.set_xlim(xs[0] - 1.2, xs[-1] + 1.2)
    ax.set_ylim(-0.7, 3.2)
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S24, "retropropagation.svg")


def courbes_apprentissage():
    """Semaine 24, cours 4 : pertes et exactitude du réseau NumPy, comparées à la régression logistique."""
    from sklearn.linear_model import LogisticRegression

    Xtr, Xte, ytr, yte = _chiffres()
    reference = LogisticRegression(max_iter=5000).fit(Xtr, ytr).score(Xte, yte)
    h = _mlp_numpy_cours()
    e = np.arange(1, len(h) + 1)
    fig, (g, d) = plt.subplots(1, 2, figsize=(12, 4.6))
    g.plot(e, h[:, 0], color=BLEU, lw=2.2, label="entraînement")
    g.plot(e, h[:, 2], color=AMBRE, lw=2.2, label="test")
    g.set_title("perte (entropie croisée)", fontsize=12, color=ENCRE)
    d.plot(e, h[:, 3] * 100, color=AMBRE, lw=2.2, label="réseau, test")
    d.axhline(reference * 100, color=VERT, lw=1.6, ls="--")
    d.text(30, reference * 100 + 0.6, f"régression logistique : {reference * 100:.1f} %".replace(".", ","),
           ha="right", fontsize=10, color=VERT)
    d.set_ylim(60, 100)
    d.set_title("exactitude de test (%)", fontsize=12, color=ENCRE)
    for ax in (g, d):
        ax.set_xlabel("époque")
        ax.grid(color=GRILLE, lw=0.6)
        ax.legend(fontsize=10, frameon=False, loc="center right")
    fig.tight_layout()
    enregistrer(fig, S24, "courbes-apprentissage.svg")


def _mlp_numpy_cours(eta=0.1, epoques=30, graine=0):
    """Exactement le code du cours 4 (initialiser, propagation_avant, retropropagation, entrainer)."""
    Xtr, Xte, ytr, yte = _chiffres()
    rng = np.random.default_rng(graine)
    p = {"W1": rng.normal(0, np.sqrt(2 / 64), (64, 32)), "b1": np.zeros(32),
         "W2": rng.normal(0, np.sqrt(1 / 32), (32, 10)), "b2": np.zeros(10)}

    def avant(X):
        Z1 = X @ p["W1"] + p["b1"]
        H = np.maximum(Z1, 0)
        return _softmax(H @ p["W2"] + p["b2"]), Z1, H

    def perte(P, y):
        return -np.log(P[np.arange(len(y)), y]).mean()

    rng = np.random.default_rng(graine)
    historique = []
    for _ in range(epoques):
        ordre = rng.permutation(len(Xtr))
        for i in range(0, len(ordre), 32):
            j = ordre[i:i + 32]
            P, Z1, H = avant(Xtr[j])
            d2 = P.copy()
            d2[np.arange(len(j)), ytr[j]] -= 1
            d2 /= len(j)
            d1 = (d2 @ p["W2"].T) * (Z1 > 0)
            p["W2"] -= eta * H.T @ d2
            p["b2"] -= eta * d2.sum(0)
            p["W1"] -= eta * Xtr[j].T @ d1
            p["b1"] -= eta * d1.sum(0)
        Ptr, Pte = avant(Xtr)[0], avant(Xte)[0]
        historique.append((perte(Ptr, ytr), (Ptr.argmax(1) == ytr).mean(), perte(Pte, yte), (Pte.argmax(1) == yte).mean()))
    return np.array(historique)


S25 = "bloc-3/semaine-25"


def tenseurs_dimensions():
    """Semaine 25, cours 1 : un nombre, un vecteur, une matrice, un tenseur à 4 dimensions."""
    from matplotlib.patches import Rectangle

    fig, ax = plt.subplots(figsize=(13, 3.8))

    def grille(x0, y0, nl, nc, t, couleur, decalage=(0, 0)):
        for i in range(nl):
            for j in range(nc):
                ax.add_patch(Rectangle((x0 + j * t + decalage[0], y0 - (i + 1) * t + decalage[1]), t, t,
                                       fc="white", ec=couleur, lw=1))

    ax.add_patch(Rectangle((0, 1.0), 0.4, 0.4, fc="white", ec=BLEU, lw=1.6))
    ax.text(0.2, 1.2, "7", ha="center", va="center", fontsize=12, color=ENCRE)
    grille(1.3, 1.6, 1, 8, 0.22, BLEU)
    ax.text(2.2, 1.6, "…", fontsize=12, color=DOUX)
    grille(3.6, 2.2, 6, 8, 0.22, BLEU)
    ax.text(4.5, 0.8, "⋮", fontsize=12, color=DOUX)
    for k in range(4):
        grille(6.6, 2.3, 4, 4, 0.22, [BLEU, VERT, AMBRE, DOUX][k], decalage=(k * 0.35, -k * 0.25))
    titres = [(0.2, "un nombre", "forme ()"), (2.2, "un vecteur : 64 pixels", "forme (64,)"),
              (4.5, "un lot de 32 images aplaties", "forme (32, 64)"),
              (7.5, "un lot de 32 images en couleur", "forme (32, 3, 28, 28)")]
    for x, t1, t2 in titres:
        ax.text(x, -0.2, t1, ha="center", fontsize=10.5, color=ENCRE)
        ax.text(x, -0.55, t2, ha="center", fontsize=10.5, color=BLEU, family="monospace")
    ax.text(7.5, 2.55, "lot × canaux × hauteur × largeur", ha="center", fontsize=9.5, color=DOUX)
    ax.set_xlim(-0.4, 9.3)
    ax.set_ylim(-0.8, 2.8)
    ax.set_aspect("equal")
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S25, "tenseurs-dimensions.svg")


def graphe_calcul():
    """Semaine 25, cours 2 : le graphe de calcul de L = (w·x − 2)² et la rétropropagation d'autograd."""
    fig, ax = plt.subplots(figsize=(13, 4.4))
    noeuds = [("$w = (1, -2)$\n$x = (3, 1)$", 0), ("$u = w \\cdot x$\n$= 1$", 2.6), ("$v = u - 2$\n$= -1$", 5.2),
              ("$L = v^2$\n$= 1$", 7.8)]
    for t, x in noeuds:
        _boite(ax, x, 2.2, 2.0, 1.0, t, BLEU, 11)
    for x in [0, 2.6, 5.2]:
        ax.annotate("", xy=(x + 1.55, 2.2), xytext=(x + 1.05, 2.2), arrowprops={"arrowstyle": "-|>", "color": BLEU, "lw": 1.5})
    grads = [("$\\nabla_w L = \\frac{\\partial L}{\\partial u}\\, x$\n$= (-6, -2)$", 0),
             ("$\\frac{\\partial L}{\\partial u} = \\frac{\\partial L}{\\partial v} \\times 1$\n$= -2$", 2.6),
             ("$\\frac{\\partial L}{\\partial v} = 2v$\n$= -2$", 5.2), ("$\\frac{\\partial L}{\\partial L} = 1$", 7.8)]
    for t, x in grads:
        _boite(ax, x, 0.4, 2.2, 1.1, t, AMBRE, 11)
    for x in [2.6, 5.2, 7.8]:
        ax.annotate("", xy=(x - 1.65, 0.4), xytext=(x - 1.15, 0.4), arrowprops={"arrowstyle": "-|>", "color": AMBRE, "lw": 1.5})
    ax.text(-1, 3.05, "propagation avant : PyTorch enregistre chaque opération (grad_fn)", fontsize=11, color=BLEU)
    ax.text(-1, -0.55, "L.backward() : règle de la chaîne de droite à gauche ; le résultat va dans w.grad", fontsize=11, color=AMBRE)
    ax.set_xlim(-1.2, 9)
    ax.set_ylim(-0.8, 3.3)
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S25, "graphe-calcul.svg")


def _donnees_torch():
    import torch

    Xtr, Xte, ytr, yte = _chiffres()
    return (torch.tensor(Xtr, dtype=torch.float32), torch.tensor(Xte, dtype=torch.float32),
            torch.tensor(ytr), torch.tensor(yte))


def optimiseurs():
    """Semaine 25, cours 3 : exactitude de test du même réseau avec quatre réglages d'optimisation."""
    import torch
    from torch import nn
    from torch.utils.data import DataLoader, TensorDataset

    Xtr, Xte, ytr, yte = _donnees_torch()
    reglages = [("SGD, η = 0,1", lambda p: torch.optim.SGD(p, lr=0.1), BLEU),
                ("SGD + momentum 0,9, η = 0,01", lambda p: torch.optim.SGD(p, lr=0.01, momentum=0.9), VERT),
                ("Adam, η = 0,001", lambda p: torch.optim.Adam(p, lr=1e-3), DOUX),
                ("Adam, η = 0,01", lambda p: torch.optim.Adam(p, lr=1e-2), AMBRE)]
    fig, ax = plt.subplots(figsize=(9, 5))
    for nom, fabrique, couleur in reglages:
        torch.manual_seed(0)
        modele = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
        opt = fabrique(modele.parameters())
        chargeur = DataLoader(TensorDataset(Xtr, ytr), batch_size=32, shuffle=True,
                              generator=torch.Generator().manual_seed(0))
        perte_fn = nn.CrossEntropyLoss()
        exactitudes = []
        for _ in range(30):
            for xb, yb in chargeur:
                opt.zero_grad()
                perte_fn(modele(xb), yb).backward()
                opt.step()
            with torch.no_grad():
                exactitudes.append((modele(Xte).argmax(1) == yte).float().mean().item() * 100)
        ax.plot(np.arange(1, 31), exactitudes, color=couleur, lw=2.2, label=nom)
    ax.set_xlabel("époque")
    ax.set_ylabel("exactitude de test (%)")
    ax.set_ylim(30, 100)
    ax.grid(color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="lower right")
    fig.tight_layout()
    enregistrer(fig, S25, "optimiseurs.svg")


def boucle_validation():
    """Semaine 25, cours 4 : pertes d'entraînement et de validation, et la meilleure époque."""
    import torch
    from torch import nn
    from torch.utils.data import DataLoader, TensorDataset, random_split

    Xtr, _, ytr, _ = _donnees_torch()
    entr, val = random_split(TensorDataset(Xtr, ytr), [1005, 252], generator=torch.Generator().manual_seed(0))
    torch.manual_seed(0)
    modele = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
    opt = torch.optim.Adam(modele.parameters(), lr=1e-2)
    perte_fn = nn.CrossEntropyLoss()
    charge_entr = DataLoader(entr, batch_size=32, shuffle=True, generator=torch.Generator().manual_seed(0))
    charge_val = DataLoader(val, batch_size=256)
    pertes_e, pertes_v = [], []
    for _ in range(50):
        modele.train()
        total, n = 0.0, 0
        for xb, yb in charge_entr:
            opt.zero_grad()
            perte = perte_fn(modele(xb), yb)
            perte.backward()
            opt.step()
            total += perte.item() * len(yb)
            n += len(yb)
        modele.eval()
        with torch.no_grad():
            pv = sum(perte_fn(modele(xb), yb).item() * len(yb) for xb, yb in charge_val) / 252
        pertes_e.append(total / n)
        pertes_v.append(pv)
    e = np.arange(1, 51)
    meilleure = int(np.argmin(pertes_v)) + 1
    fig, ax = plt.subplots(figsize=(9, 5))
    ax.plot(e, pertes_e, color=BLEU, lw=2.2, label="entraînement")
    ax.plot(e, pertes_v, color=AMBRE, lw=2.2, label="validation")
    ax.axvspan(meilleure, 50, color=GRILLE, alpha=0.5)
    ax.scatter([meilleure], [min(pertes_v)], color=AMBRE, s=70, zorder=3)
    ax.annotate(f"minimum : époque {meilleure}", (meilleure, min(pertes_v)), xytext=(meilleure + 2, 0.45),
                fontsize=10, color=AMBRE, arrowprops={"arrowstyle": "->", "color": AMBRE})
    ax.text(48, 0.55, "surapprentissage", ha="right", fontsize=10, color=DOUX)
    ax.set_ylim(0, 0.9)
    ax.set_xlabel("époque")
    ax.set_ylabel("perte (entropie croisée)")
    ax.grid(color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="upper right")
    fig.tight_layout()
    enregistrer(fig, S25, "boucle-validation.svg")


S26 = "bloc-3/semaine-26"


def _s26_outils():
    """Semaine 26 : données (pixels entre 0 et 1), réseau profond paramétrable et boucle d'entraînement."""
    import torch
    from torch import nn

    torch.set_num_threads(2)
    Xtr, Xte, ytr, yte = _chiffres()
    T = lambda a: torch.tensor(a, dtype=torch.float32)
    Xtr_t, Xte_t, ytr_t, yte_t = T(Xtr), T(Xte), torch.tensor(ytr), torch.tensor(yte)

    def profond(prof=10, larg=64, act=nn.ReLU, init=None, bn=False, dropout=0.0):
        couches, d = [], 64
        for _ in range(prof):
            couches.append(nn.Linear(d, larg))
            if bn:
                couches.append(nn.BatchNorm1d(larg))
            couches.append(act())
            if dropout:
                couches.append(nn.Dropout(dropout))
            d = larg
        couches.append(nn.Linear(d, 10))
        m = nn.Sequential(*couches)
        if init is not None:
            for c in m:
                if isinstance(c, nn.Linear):
                    init(c.weight)
                    nn.init.zeros_(c.bias)
        return m

    def entrainer(m, Xa, ya, ep=20, opt=None, sched=None, graine=0, par_pas=False):
        g = torch.Generator().manual_seed(graine)
        f = nn.CrossEntropyLoss()
        hist = []
        for _ in range(ep):
            m.train()
            perm = torch.randperm(len(Xa), generator=g)
            for i in range(0, len(perm), 32):
                j = perm[i:i + 32]
                opt.zero_grad()
                f(m(Xa[j]), ya[j]).backward()
                opt.step()
                if sched is not None and par_pas:
                    sched.step()
            if sched is not None and not par_pas:
                sched.step()
            m.eval()
            with torch.no_grad():
                hist.append((f(m(Xa), ya).item(), (m(Xa).argmax(1) == ya).float().mean().item(),
                             f(m(Xte_t), yte_t).item(), (m(Xte_t).argmax(1) == yte_t).float().mean().item()))
        return np.array(hist)

    he = lambda w: nn.init.kaiming_normal_(w, nonlinearity="relu")
    return torch, nn, Xtr_t, ytr_t, profond, entrainer, he


def initialisation_profondeur():
    """Semaine 26, cours 1 : écart-type des activations par couche et exactitude, selon l'initialisation."""
    torch, nn, Xtr_t, ytr_t, profond, entrainer, he = _s26_outils()
    variantes = [("N(0 ; 0,01²)", lambda w: nn.init.normal_(w, 0, 0.01), DOUX),
                 ("défaut de PyTorch", None, AMBRE), ("He", he, BLEU),
                 ("N(0 ; 1)", lambda w: nn.init.normal_(w, 0, 1), "#b23a48")]
    fig, (g, d) = plt.subplots(1, 2, figsize=(13, 4.8))
    for nom, init, couleur in variantes:
        torch.manual_seed(0)
        m = profond(init=init)
        ecarts, h = [], Xtr_t
        with torch.no_grad():
            for c in m:
                h = c(h)
                if isinstance(c, nn.ReLU):
                    ecarts.append(h.std().item())
        g.semilogy(np.arange(1, 11), ecarts, "o-", color=couleur, lw=2, label=nom)
        hist = entrainer(m, Xtr_t, ytr_t, opt=torch.optim.SGD(m.parameters(), lr=0.05))
        d.plot(np.arange(1, 21), hist[:, 3] * 100, color=couleur, lw=2.2, label=nom)
    g.set_xlabel("couche cachée")
    g.set_ylabel("écart-type des activations")
    g.set_title("à l'initialisation, 10 couches ReLU", fontsize=12, color=ENCRE)
    d.set_xlabel("époque")
    d.set_ylabel("exactitude de test (%)")
    d.set_ylim(0, 100)
    d.set_title("après entraînement (SGD, η = 0,05)", fontsize=12, color=ENCRE)
    for ax in (g, d):
        ax.grid(color=GRILLE, lw=0.6)
    g.legend(fontsize=9.5, frameon=False, loc="lower left")
    d.legend(fontsize=9.5, frameon=False, loc="center right")
    fig.tight_layout()
    enregistrer(fig, S26, "initialisation-profondeur.svg")


def test_plage_taux():
    """Semaine 26, cours 2 : test de plage du taux d'apprentissage (6 couches, He, SGD avec momentum)."""
    torch, nn, Xtr_t, ytr_t, profond, entrainer, he = _s26_outils()
    torch.manual_seed(0)
    m = profond(prof=6, init=he)
    opt = torch.optim.SGD(m.parameters(), lr=1e-4, momentum=0.9)
    f = nn.CrossEntropyLoss()
    g = torch.Generator().manual_seed(0)
    taux = np.geomspace(1e-4, 10, 200)
    pertes = []
    for lr in taux:
        for pg in opt.param_groups:
            pg["lr"] = lr
        j = torch.randint(0, len(Xtr_t), (32,), generator=g)
        opt.zero_grad()
        perte = f(m(Xtr_t[j]), ytr_t[j])
        perte.backward()
        opt.step()
        pertes.append(perte.item())
    pertes = np.array(pertes)
    lisse = np.convolve(np.nan_to_num(pertes, nan=50), np.ones(10) / 10, mode="valid")
    fig, ax = plt.subplots(figsize=(9, 4.8))
    ax.semilogx(taux, np.clip(pertes, None, 6), color=DOUX, lw=1, alpha=0.6, label="perte du lot")
    ax.semilogx(taux[9:], np.clip(lisse, None, 6), color=BLEU, lw=2.2, label="perte lissée (10 lots)")
    ax.axvspan(0.01, 0.03, color=VERT, alpha=0.15)
    ax.text(0.017, 5.3, "taux\nrecommandés", ha="center", fontsize=9.5, color=VERT)
    ax.axvline(taux[9:][np.argmin(lisse)], color=BLEU, lw=1, ls=":")
    ax.set_ylim(0, 6)
    ax.set_xlabel("taux d'apprentissage η (échelle logarithmique)")
    ax.set_ylabel("perte d'entraînement")
    ax.grid(color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="upper left")
    fig.tight_layout()
    enregistrer(fig, S26, "test-plage-taux.svg")


def planifications():
    """Semaine 26, cours 2 : exactitude de test et taux d'apprentissage pour quatre planifications."""
    torch, nn, Xtr_t, ytr_t, profond, entrainer, he = _s26_outils()
    E, pas = 40, int(np.ceil(len(Xtr_t) / 32))
    noms = [("constant", BLEU), ("paliers", AMBRE), ("cosinus", VERT), ("échauffement + cosinus", "#b23a48")]
    fig, (h_ax, b_ax) = plt.subplots(2, 1, figsize=(9, 7), gridspec_kw={"height_ratios": [1.4, 1]}, sharex=True)
    for nom, couleur in noms:
        torch.manual_seed(0)
        m = profond(prof=6, init=he)
        opt = torch.optim.SGD(m.parameters(), lr=0.02, momentum=0.9)
        sched, par_pas = None, False
        if nom == "paliers":
            sched = torch.optim.lr_scheduler.StepLR(opt, step_size=15, gamma=0.1)
        elif nom == "cosinus":
            sched, par_pas = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=E * pas), True
        elif nom != "constant":
            w = 2 * pas
            sched = torch.optim.lr_scheduler.SequentialLR(
                opt, [torch.optim.lr_scheduler.LinearLR(opt, start_factor=0.01, total_iters=w),
                      torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=E * pas - w)], milestones=[w])
            par_pas = True
        hist = entrainer(m, Xtr_t, ytr_t, ep=E, opt=opt, sched=sched, graine=0, par_pas=par_pas)
        h_ax.plot(np.arange(1, E + 1), hist[:, 3] * 100, color=couleur, lw=2, label=nom)
        t = np.arange(E * pas) / pas
        if nom == "constant":
            lr = np.full_like(t, 0.02)
        elif nom == "paliers":
            lr = 0.02 * 0.1 ** np.floor(t / 15)
        elif nom == "cosinus":
            lr = 0.01 * (1 + np.cos(np.pi * np.arange(E * pas) / (E * pas)))
        else:
            k = np.arange(E * pas)
            w = 2 * pas
            lr = np.where(k < w, 0.02 * (0.01 + 0.99 * k / w), 0.01 * (1 + np.cos(np.pi * (k - w) / (E * pas - w))))
        b_ax.plot(t, lr, color=couleur, lw=2)
    h_ax.set_ylim(90, 100)
    h_ax.set_ylabel("exactitude de test (%)")
    h_ax.legend(fontsize=9.5, frameon=False, loc="lower right")
    b_ax.set_ylabel("taux η")
    b_ax.set_yticks([0, 0.005, 0.01, 0.015, 0.02])
    b_ax.set_yticklabels(["0", "0,005", "0,01", "0,015", "0,02"])
    b_ax.set_xlabel("époque")
    for ax in (h_ax, b_ax):
        ax.grid(color=GRILLE, lw=0.6)
    fig.tight_layout()
    enregistrer(fig, S26, "planifications.svg")


def _s26_regularisations(graines=(0,)):
    """Semaine 26, cours 3 : 200 images, réseau 64 → 256 → 256 → 10, Adam, 300 époques."""
    torch, nn, Xtr_t, ytr_t, profond, entrainer, he = _s26_outils()
    idx = np.sort(np.random.default_rng(0).choice(len(Xtr_t), 200, replace=False))
    Xs, ys = Xtr_t[idx], ytr_t[idx]
    variantes = {"aucune": dict(), "dropout 0,5": dict(dropout=0.5), "weight decay 0,1": dict(wd=0.1),
                 "normalisation par lots": dict(bn=True), "dropout + weight decay": dict(dropout=0.5, wd=0.1)}
    resultats = {}
    for nom, r in variantes.items():
        resultats[nom] = []
        for gr in graines:
            torch.manual_seed(gr)
            m = profond(prof=2, larg=256, init=he, bn=r.get("bn", False), dropout=r.get("dropout", 0.0))
            opt = (torch.optim.AdamW(m.parameters(), lr=1e-3, weight_decay=r["wd"]) if "wd" in r
                   else torch.optim.Adam(m.parameters(), lr=1e-3))
            resultats[nom].append(entrainer(m, Xs, ys, ep=300, opt=opt, graine=gr))
    return resultats


def regularisation():
    """Semaine 26, cours 3 : pertes d'entraînement et de test sur 200 images, selon la régularisation."""
    resultats = _s26_regularisations()
    couleurs = [DOUX, BLEU, AMBRE, VERT, "#b23a48"]
    fig, (g, d) = plt.subplots(1, 2, figsize=(13, 4.8))
    for (nom, hist), c in zip(resultats.items(), couleurs):
        h = hist[0]
        e = np.arange(1, len(h) + 1)
        g.semilogy(e, h[:, 0], color=c, lw=1.8, label=nom)
        d.plot(e, h[:, 2], color=c, lw=1.8, label=nom)
    g.set_title("perte d'entraînement (échelle logarithmique)", fontsize=12, color=ENCRE)
    d.set_title("perte de test", fontsize=12, color=ENCRE)
    d.set_ylim(0.15, 0.6)
    for ax in (g, d):
        ax.set_xlabel("époque")
        ax.grid(color=GRILLE, lw=0.6)
    d.legend(fontsize=9.5, frameon=False, loc="upper right")
    fig.tight_layout()
    enregistrer(fig, S26, "regularisation.svg")


def variabilite_graines():
    """Semaine 26, cours 4 : dix graines du même réseau, et régularisations sur cinq graines."""
    torch, nn, Xtr_t, ytr_t, profond, entrainer, he = _s26_outils()
    exactitudes = []
    for gr in range(10):
        torch.manual_seed(gr)
        m = profond(prof=2, larg=256, init=he)
        exactitudes.append(entrainer(m, Xtr_t, ytr_t, ep=50, opt=torch.optim.Adam(m.parameters(), lr=1e-3), graine=gr)[-1, 3] * 100)
    exactitudes = np.array(exactitudes)
    regs = _s26_regularisations(graines=range(5))
    fig, (g, d) = plt.subplots(1, 2, figsize=(13, 4.6), gridspec_kw={"width_ratios": [1, 1.4]})
    moy, et = exactitudes.mean(), exactitudes.std(ddof=1)
    g.axvspan(moy - et, moy + et, color=GRILLE, alpha=0.7)
    g.axvline(moy, color=BLEU, lw=1.5)
    g.scatter(exactitudes, np.zeros(10) + np.linspace(-0.15, 0.15, 10), color=BLEU, s=60, zorder=3)
    for x, k in zip(exactitudes, range(10)):
        g.annotate(str(k), (x, np.linspace(-0.15, 0.15, 10)[k]), xytext=(4, 2), textcoords="offset points", fontsize=8, color=DOUX)
    g.text(moy, 0.33, f"moyenne {moy:.2f} %".replace(".", ","), ha="center", fontsize=10, color=BLEU)
    g.set_ylim(-0.4, 0.45)
    g.set_yticks([])
    g.set_xlabel("exactitude de test (%)")
    g.set_title("même réseau, 10 graines", fontsize=12, color=ENCRE)
    noms = list(regs)
    for i, nom in enumerate(noms):
        acc = np.array([h[-1, 3] * 100 for h in regs[nom]])
        d.scatter(acc, np.full(5, i), color=AMBRE, s=45, zorder=3)
        d.scatter([acc.mean()], [i], marker="|", s=500, color=ENCRE, zorder=4)
    d.set_yticks(range(len(noms)))
    d.set_yticklabels(noms)
    d.invert_yaxis()
    d.set_xlabel("exactitude de test (%), 200 images d'entraînement")
    d.set_title("régularisations, 5 graines (trait : moyenne)", fontsize=12, color=ENCRE)
    for ax in (g, d):
        ax.grid(axis="x", color=GRILLE, lw=0.6)
    fig.tight_layout()
    enregistrer(fig, S26, "variabilite-graines.svg")


S27 = "bloc-3/semaine-27"


def _s27_outils():
    """Semaine 27 : 5 000 images MNIST fournies avec mlxtend, modèles et boucle d'entraînement du cours."""
    import runpy

    return runpy.run_path(str(Path(__file__).resolve().parent / "s27_outils.py"))


def convolution_filtres():
    """Semaine 27, cours 1 : un chiffre et ses cartes de caractéristiques pour deux filtres de bords."""
    import torch
    import torch.nn.functional as F

    o = _s27_outils()
    Xte_t, yte_t = o["Xte_t"], o["yte_t"]
    image = Xte_t[int((yte_t == 7).nonzero()[0])]
    verticaux = torch.tensor([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], dtype=torch.float32)
    filtres = torch.stack([verticaux, verticaux.T]).unsqueeze(1)
    cartes = F.conv2d(image.unsqueeze(0), filtres, padding=1)[0]
    fig, axes = plt.subplots(1, 3, figsize=(11, 3.9))
    axes[0].imshow(image[0], cmap="gray")
    axes[0].set_title("image (28 × 28)", fontsize=11, color=ENCRE)
    for ax, carte, titre in zip(axes[1:], cartes, ["filtre de bords verticaux", "filtre de bords horizontaux"]):
        m = float(carte.abs().max())
        ax.imshow(carte, cmap="RdBu_r", vmin=-m, vmax=m)
        ax.set_title(titre, fontsize=11, color=ENCRE)
    for ax in axes:
        ax.axis("off")
    fig.text(0.5, 0.02, "rouge : l'intensité augmente (de gauche à droite, ou de haut en bas) · bleu : elle diminue",
             ha="center", fontsize=9.5, color=DOUX)
    fig.tight_layout(rect=(0, 0.05, 1, 1))
    enregistrer(fig, S27, "convolution-filtres.svg")


def architecture_cnn():
    """Semaine 27, cours 2 : le CNN du cours, bloc par bloc, avec les formes."""
    from matplotlib.patches import FancyBboxPatch

    fig, ax = plt.subplots(figsize=(13, 4.4))
    blocs = [("image", "1 × 28 × 28", 0.25, 2.8, DOUX), ("conv 3 × 3\n+ ReLU", "16 × 28 × 28", 0.6, 2.8, BLEU),
             ("max pooling", "16 × 14 × 14", 0.6, 1.4, BLEU), ("conv 3 × 3\n+ ReLU", "32 × 14 × 14", 1.0, 1.4, BLEU),
             ("max pooling", "32 × 7 × 7", 1.0, 0.7, BLEU), ("aplatir", "1 568", 0.2, 3.0, DOUX),
             ("dense\n+ ReLU", "64", 0.2, 1.2, AMBRE), ("dense", "10", 0.2, 0.6, VERT)]
    x = 0
    for nom, forme, largeur, hauteur, couleur in blocs:
        ax.add_patch(FancyBboxPatch((x, 1.6 - hauteur / 2), largeur, hauteur, boxstyle="round,pad=0.02,rounding_size=0.04",
                                    fc="white", ec=couleur, lw=1.8))
        ax.text(x + largeur / 2, 3.25, nom, ha="center", va="bottom", fontsize=10, color=ENCRE)
        ax.text(x + largeur / 2, -0.15, forme, ha="center", va="top", fontsize=10, color=couleur)
        x += largeur + 0.75
    ax.text(0, -0.7, "forme de sortie de chaque étape (canaux × hauteur × largeur) ; 105 866 paramètres, dont 100 416 dans la première couche dense",
            fontsize=10, color=DOUX)
    ax.set_xlim(-0.2, x)
    ax.set_ylim(-0.9, 3.9)
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S27, "architecture-cnn.svg")


def degradation_resnet():
    """Semaine 27, cours 3 : perte d'entraînement de réseaux simples et résiduels de 5 et 31 couches."""
    import torch

    o = _s27_outils()
    rs = np.random.default_rng(0)
    ytr = o["ytr_t"].numpy()
    idx = np.sort(np.concatenate([rs.choice(np.where(ytr == c)[0], 100, replace=False) for c in range(10)]))
    X1, y1 = o["Xtr_t"][idx], o["ytr_t"][idx]
    fig, ax = plt.subplots(figsize=(9, 4.8))
    for (nb, res), couleur, style in [((2, False), DOUX, "--"), ((2, True), VERT, "--"), ((15, False), AMBRE, "-"), ((15, True), BLEU, "-")]:
        torch.manual_seed(0)
        h = o["entrainer"](o["resnet_jouet"](nb, res), X1, y1, ep=15, graine=0)
        ax.plot(np.arange(1, 16), h[:, 0], style, color=couleur, lw=2.2,
                label=f"{1 + 2 * nb} couches, {'résiduel' if res else 'simple'}")
    ax.set_xlabel("époque")
    ax.set_ylabel("perte d'entraînement")
    ax.set_ylim(0, 2.4)
    ax.grid(color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="upper right")
    fig.tight_layout()
    enregistrer(fig, S27, "degradation-resnet.svg")


def augmentation():
    """Semaine 27, cours 4 : images augmentées, et exactitude en fonction du décalage du test."""
    import torch

    o = _s27_outils()
    Xtr_t, ytr_t, Xte_t, yte_t = o["Xtr_t"], o["ytr_t"], o["Xte_t"], o["yte_t"]
    fig = plt.figure(figsize=(13, 4.6))
    grille = fig.add_gridspec(3, 8, width_ratios=[1] * 5 + [0.3, 2.2, 2.2])
    g = torch.Generator().manual_seed(3)
    for col in range(5):
        image = Xtr_t[col:col + 1]
        variantes = [image, o["augmenter"](image, g), o["augmenter"](image, g)]
        for ligne, v in enumerate(variantes):
            ax = fig.add_subplot(grille[ligne, col])
            ax.imshow(v[0, 0], cmap="gray_r")
            ax.set_xticks([])
            ax.set_yticks([])
            if col == 0:
                ax.set_ylabel(["original", "variante", "variante"][ligne], fontsize=9, color=DOUX)
    rs = np.random.default_rng(1)
    ytr = ytr_t.numpy()
    idx = np.sort(np.concatenate([rs.choice(np.where(ytr == c)[0], 50, replace=False) for c in range(10)]))
    ax = fig.add_subplot(grille[:, 6:])
    decalages = [0, 1, 2, 3, 4]
    for nom, transformation, couleur in [("sans augmentation", None, AMBRE), ("avec augmentation", o["augmenter"], BLEU)]:
        torch.manual_seed(0)
        m = o["cnn"]()
        o["entrainer"](m, Xtr_t[idx], ytr_t[idx], ep=30, graine=0, transform=transformation)
        m.eval()
        with torch.no_grad():
            acc = [(m(o["decaler"](Xte_t, d, 0)).argmax(1) == yte_t).float().mean().item() * 100 for d in decalages]
        ax.plot(decalages, acc, "o-", color=couleur, lw=2.2, label=nom)
    ax.set_xlabel("décalage des images de test (pixels)")
    ax.set_ylabel("exactitude de test (%)")
    ax.set_ylim(30, 100)
    ax.set_xticks(decalages)
    ax.grid(color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="lower left")
    ax.set_title("CNN entraîné sur 500 images", fontsize=11, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S27, "augmentation.svg")


S28 = "bloc-3/semaine-28"


def _s28_outils():
    """Semaine 28 : source MNIST, cible « chiffres 8 × 8 de scikit-learn », méthodes de transfert des cours."""
    import runpy

    return runpy.run_path(str(Path(__file__).resolve().parent / "s28_outils.py"))


def principe_transfert():
    """Semaine 28, cours 1 : le corps est recopié de la source vers la cible ; la tête est remplacée."""
    o = _s28_outils()
    fig, ax = plt.subplots(figsize=(12.5, 5.4))
    for ligne, (y, titre, donnees, tete, couleur_tete, X) in enumerate([
            (3.2, "tâche source", "3 500 chiffres MNIST", "tête source\n10 classes", DOUX, o["Xtr_t"]),
            (0.8, "tâche cible", "quelques chiffres 8 × 8\n(scikit-learn)", "nouvelle tête\n10 classes", AMBRE, o["Xc_pool"])]):
        ax.text(-0.4, y + 1.05, titre, fontsize=12, color=ENCRE, fontweight="bold")
        for k in range(3):
            ax.imshow(X[k, 0].numpy(), cmap="gray_r", extent=(k * 0.75, k * 0.75 + 0.65, y - 0.33, y + 0.32))
        ax.text(1.05, y - 0.62, donnees, ha="center", va="top", fontsize=10, color=DOUX)
        _boite(ax, 4.6, y, 2.4, 1.0, "corps\n(convolutions)" + ("\ngelé ou ajusté" if ligne else ""), BLEU, 10.5)
        _boite(ax, 7.6, y, 2.0, 1.0, tete, couleur_tete, 10.5)
        for x0, x1 in [(2.3, 3.35), (5.85, 6.55)]:
            ax.annotate("", xy=(x1, y), xytext=(x0, y), arrowprops={"arrowstyle": "-|>", "color": DOUX, "lw": 1.5})
    ax.annotate("", xy=(4.6, 1.35), xytext=(4.6, 2.65),
                arrowprops={"arrowstyle": "-|>", "color": BLEU, "lw": 2, "linestyle": "--"})
    ax.text(4.75, 2.0, "poids recopiés", fontsize=10.5, color=BLEU, va="center")
    ax.text(8.75, 0.8, "remplacée,\nentraînée sur la cible", fontsize=10, color=AMBRE, va="center")
    ax.set_xlim(-0.5, 10.6)
    ax.set_ylim(-0.3, 4.5)
    ax.set_aspect("equal")
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S28, "principe-transfert.svg")


def extraction_courbe():
    """Semaine 28, cours 2 : exactitude de test selon le nombre d'images par chiffre (5 tirages)."""
    o = _s28_outils()
    tailles = [2, 5, 10, 25, 100]
    fig, ax = plt.subplots(figsize=(9, 5))
    for nom, etiquette, couleur, marque in [("de zéro", "réseau entraîné de zéro", DOUX, "o--"),
                                            ("extraction", "corps gelé, nouvelle tête", BLEU, "s-"),
                                            ("logistique", "corps gelé, régression logistique", VERT, "^-")]:
        r = np.array([[o["methode"](nom, n, g, 1000 if n == 100 else 300) for g in range(5)] for n in tailles]) * 100
        ax.errorbar(tailles, r.mean(1), yerr=r.std(1, ddof=1), fmt=marque, color=couleur, lw=2, capsize=3, label=etiquette)
    ax.set_xscale("log")
    ax.set_xticks(tailles)
    ax.set_xticklabels([str(n) for n in tailles])
    ax.set_xlabel("images étiquetées par chiffre (échelle logarithmique)")
    ax.set_ylabel("exactitude de test (%)")
    ax.set_ylim(60, 100)
    ax.grid(color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="lower right")
    ax.set_title("moyenne et écart-type sur 5 tirages ; 300 pas (1 000 pour 100 images)", fontsize=10, color=DOUX)
    fig.tight_layout()
    enregistrer(fig, S28, "extraction-courbe.svg")


def fine_tuning_comparaison():
    """Semaine 28, cours 3 : cinq méthodes, avec 10 et 100 images par chiffre (5 tirages)."""
    o = _s28_outils()
    methodes = [("de zéro", "de zéro", DOUX), ("extraction", "extraction", BLEU), ("tout à 1e-3", "tout à 1e-3", ROUGE),
                ("discriminatif", "corps 1e-4\ntête 1e-3", VERT), ("progressif", "dégel\nprogressif", AMBRE)]
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.8))
    for ax, n, pas, bas in [(axes[0], 10, 300, 80), (axes[1], 100, 1000, 94)]:
        for i, (nom, etiquette, couleur) in enumerate(methodes):
            r = np.array([o["methode"](nom, n, g, pas) for g in range(5)]) * 100
            ax.errorbar(i, r.mean(), yerr=r.std(ddof=1), fmt="o", color=couleur, ms=9, capsize=5, lw=2)
            ax.text(i + 0.12, r.mean(), f"{r.mean():.1f}".replace(".", ","), va="center", fontsize=10, color=couleur)
        ax.set_xticks(range(len(methodes)))
        ax.set_xticklabels([m[1] for m in methodes], fontsize=9.5)
        ax.set_ylim(bas, 100)
        ax.set_ylabel("exactitude de test (%)")
        ax.set_title(f"{n} images par chiffre ({pas:,} pas)".replace(",", " "), fontsize=11, color=ENCRE)
        ax.set_xlim(-0.5, len(methodes) - 0.3)
        ax.grid(axis="y", color=GRILLE, lw=0.6)
    fig.text(0.5, 0.01, "point : moyenne sur 5 tirages des images d'entraînement ; barre : écart-type", ha="center", fontsize=9.5, color=DOUX)
    fig.tight_layout(rect=(0, 0.04, 1, 1))
    enregistrer(fig, S28, "fine-tuning-comparaison.svg")


S29 = "bloc-3/semaine-29"
WFP_CSV = os.environ.get("WFP_CSV", "wfp_food_prices_sen.csv")  # fichier HDX « Senegal - Food Prices » (PAM), non versionné


def _mil_kaolack():
    """Prix mensuel du mil au détail à Kaolack, préparé comme au cours 1 de la semaine 29 (nécessite le fichier HDX)."""
    prix = pd.read_csv(WFP_CSV, skiprows=[1])
    prix["date"] = pd.to_datetime(prix["date"])
    mil = (prix[(prix["commodity"] == "Millet") & (prix["market"] == "Kaolack")]
           .groupby("date")["price"].mean())
    mil.index = mil.index.to_period("M")
    return mil.reindex(pd.period_range(mil.index.min(), mil.index.max(), freq="M")).interpolate()


def serie_mil_kaolack():
    """Semaine 29, cours 1 : la série, avec la période de test (36 derniers mois)."""
    serie = _mil_kaolack()
    dates = serie.index.to_timestamp()
    fig, ax = plt.subplots(figsize=(12, 4.6))
    ax.axvspan(dates[-36], dates[-1], color=GRILLE, alpha=0.8, lw=0)
    ax.text(dates[-18], 490, "test : 36 derniers mois", ha="center", fontsize=10, color=DOUX)
    ax.plot(dates, serie.values, color=BLEU, lw=1.8)
    sommet = serie.idxmax()
    ax.annotate(f"{serie.max():.0f} FCFA ({sommet.strftime('%m/%Y')})", xy=(sommet.to_timestamp(), serie.max()),
                xytext=(dates[120], 440), fontsize=10, color=ENCRE, arrowprops={"arrowstyle": "->", "color": DOUX})
    ax.set_ylabel("prix du mil (FCFA/kg)")
    ax.set_ylim(100, 520)
    ax.grid(color=GRILLE, lw=0.6)
    ax.set_title("mil au détail, marché de Kaolack, chaque mois (PAM, HDX)", fontsize=11, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S29, "serie-mil-kaolack.svg")


def validation_temporelle():
    """Semaine 29, cours 1 : validation croisée aléatoire contre validation en avançant (5 plis)."""
    from sklearn.model_selection import KFold, TimeSeriesSplit

    n = 60
    fig, axes = plt.subplots(2, 1, figsize=(11, 5.4))
    for ax, titre, plis in [(axes[0], "validation croisée aléatoire (KFold mélangé)", KFold(5, shuffle=True, random_state=0).split(np.arange(n))),
                            (axes[1], "validation en avançant (TimeSeriesSplit)", TimeSeriesSplit(5).split(np.arange(n)))]:
        for k, (entr, val) in enumerate(plis):
            role = np.full(n, -1)
            role[entr], role[val] = 0, 1
            debuts = np.flatnonzero(np.diff(np.r_[-2, role]) != 0)
            for d, f in zip(debuts, np.r_[debuts[1:], n]):
                if role[d] >= 0:
                    ax.broken_barh([(d, f - d)], (k - 0.3, 0.6), color=AMBRE if role[d] else BLEU, alpha=1 if role[d] else 0.75, lw=0)
        ax.set_yticks(range(5))
        ax.set_yticklabels([f"pli {k + 1}" for k in range(5)], fontsize=9.5)
        ax.invert_yaxis()
        ax.set_xlim(0, n)
        ax.set_xticks([])
        ax.set_title(titre, fontsize=11, color=ENCRE, loc="left")
        ax.spines["left"].set_visible(False)
    axes[1].set_xlabel("temps (mois) →")
    axes[0].bar([0], [0], color=BLEU, alpha=0.75, label="entraînement")
    axes[0].bar([0], [0], color=AMBRE, label="validation")
    axes[0].legend(fontsize=10, frameon=False, loc="upper right", bbox_to_anchor=(1, 1.32), ncol=2)
    fig.tight_layout()
    enregistrer(fig, S29, "validation-temporelle.svg")


def acf_pacf():
    """Semaine 29, cours 2 : ACF et PACF des prix et de leurs variations, sur les 202 mois d'entraînement."""
    from statsmodels.tsa.stattools import acf, pacf

    y = _mil_kaolack().to_numpy()[:-36]
    retards = np.arange(1, 25)
    fig, axes = plt.subplots(2, 2, figsize=(12, 6.2), sharex=True)
    for ligne, (serie, nom) in enumerate([(y, "prix"), (np.diff(y), "variations mensuelles")]):
        borne = 1.96 / np.sqrt(len(serie))
        for col, (valeurs, titre) in enumerate([(acf(serie, nlags=24)[1:], "ACF"), (pacf(serie, nlags=24)[1:], "PACF")]):
            ax = axes[ligne, col]
            ax.axhspan(-borne, borne, color=GRILLE, alpha=0.9, lw=0)
            ax.vlines(retards, 0, valeurs, color=BLEU if ligne == 0 else AMBRE, lw=2.2)
            ax.plot(retards, valeurs, "o", color=BLEU if ligne == 0 else AMBRE, ms=4)
            ax.axhline(0, color=DOUX, lw=0.8)
            ax.set_ylim(-0.4, 1.05)
            ax.set_title(f"{titre} des {nom}", fontsize=11, color=ENCRE)
            ax.set_xticks([1, 6, 12, 18, 24])
    for ax in axes[1]:
        ax.set_xlabel("retard (mois)")
    fig.text(0.5, 0.005, "bande grise : ± 1,96 / √n, zone où une autocorrélation n'est pas significative au seuil de 5 %",
             ha="center", fontsize=9.5, color=DOUX)
    fig.tight_layout(rect=(0, 0.03, 1, 1))
    enregistrer(fig, S29, "acf-pacf.svg")


def _corpus_cours():
    """Phrases des cours des semaines 1 à 27 (fichiers .md), nettoyées comme au cours 3 de la semaine 29."""
    import re
    chemins = sorted(p for p in RACINE.glob("bloc-*/semaine-*/cours/*.md")
                     if int(re.search(r"semaine-(\d+)", str(p)).group(1)) <= 27)
    mot = re.compile(r"[a-zàâäçéèêëîïôöùûüÿœæ]+(?:-[a-zàâäçéèêëîïôöùûüÿœæ]+)*")
    for p in chemins:
        t = p.read_text(encoding="utf-8")
        t = re.sub(r"```.*?```", " ", t, flags=re.S)
        t = re.sub(r"\$\$.*?\$\$", " ", t, flags=re.S)
        t = re.sub(r"\$[^$\n]*\$", " ", t)
        t = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", t)
        t = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", t)
        t = re.sub(r"`[^`]*`", " ", t).replace("’", "'").lower()
        for ligne in re.split(r"[.!?;:\n]+", t):
            mots = mot.findall(ligne)
            if len(mots) >= 3:
                yield mots


def embeddings_carte():
    """Semaine 29, cours 3 : 40 mots du vocabulaire, projetés par ACP de leurs embeddings word2vec."""
    from gensim.models import Word2Vec
    from sklearn.decomposition import PCA

    phrases = list(_corpus_cours())
    modele = Word2Vec(phrases, vector_size=100, window=5, min_count=5, sg=1, epochs=20, seed=0, workers=1)
    themes = [("optimisation", BLEU, THEMES_S29[0]), ("algèbre linéaire", VERT, THEMES_S29[1]),
              ("probabilités et estimation", AMBRE, THEMES_S29[2]), ("vision", ROUGE, THEMES_S29[3])]
    mots = [m for _, _, liste in themes for m in liste if m in modele.wv]
    xy = PCA(2, random_state=0).fit_transform(np.array([modele.wv[m] for m in mots]))
    position = dict(zip(mots, xy))
    fig, ax = plt.subplots(figsize=(10, 7))
    for nom, couleur, liste in themes:
        pts = np.array([position[m] for m in liste if m in position])
        ax.scatter(pts[:, 0], pts[:, 1], color=couleur, s=28, label=nom)
        for m in liste:
            if m in position:
                decalage = (-6, 3) if m in ("adam", "valeurs") else (4, 3)
                ax.annotate(m, position[m], xytext=decalage, textcoords="offset points", fontsize=9.5, color=couleur,
                            ha="right" if decalage[0] < 0 else "left")
    ax.set_xlabel("première composante principale")
    ax.set_ylabel("deuxième composante principale")
    ax.grid(color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="best")
    ax.set_title(f"word2vec (skip-gram, dimension 100) entraîné sur les cours des semaines 1 à 27 ; {len(mots)} mots",
                 fontsize=10, color=DOUX)
    fig.tight_layout()
    enregistrer(fig, S29, "embeddings-carte.svg")


THEMES_S29 = [
    ["gradient", "descente", "stochastique", "taux", "momentum", "adam", "pas", "convergence", "minimum", "optimiseur"],
    ["matrice", "vecteur", "valeurs", "propres", "colonnes", "lignes", "déterminant", "base", "rang", "orthogonale"],
    ["probabilité", "vraisemblance", "estimateur", "loi", "variance", "espérance", "bayes", "intervalle", "hypothèse", "aléatoire"],
    ["convolution", "pooling", "canaux", "filtre", "filtres", "pixels", "image", "images", "cnn", "resnet"],
]


def rnn_deplie():
    """Semaine 29, cours 4 : une cellule récurrente, puis la même dépliée sur quatre pas."""
    fig, ax = plt.subplots(figsize=(13, 4.6))
    _boite(ax, 0.8, 1.6, 1.3, 0.9, "cellule\nRNN", BLEU)
    ax.annotate("", xy=(0.55, 2.08), xytext=(1.05, 2.08),
                arrowprops={"arrowstyle": "-|>", "color": BLEU, "lw": 1.6, "connectionstyle": "arc3,rad=1.6"})
    ax.text(0.8, 2.75, "état h", ha="center", fontsize=10, color=BLEU)
    ax.annotate("", xy=(0.8, 1.13), xytext=(0.8, 0.45), arrowprops={"arrowstyle": "-|>", "color": DOUX, "lw": 1.5})
    ax.text(0.8, 0.25, "x_t", ha="center", fontsize=11, color=ENCRE)
    ax.text(2.25, 1.6, "=", fontsize=26, color=DOUX, va="center", ha="center")
    xs = 3.6 + np.arange(4) * 2.3
    for k, x in enumerate(xs):
        _boite(ax, x, 1.6, 1.3, 0.9, "cellule", BLEU)
        ax.annotate("", xy=(x, 1.13), xytext=(x, 0.45), arrowprops={"arrowstyle": "-|>", "color": DOUX, "lw": 1.5})
        ax.text(x, 0.25, f"x{k + 1}", ha="center", fontsize=11, color=ENCRE)
        depart = x - 2.3 + 0.67 if k else x - 1.0
        ax.annotate("", xy=(x - 0.67, 1.6), xytext=(depart, 1.6), arrowprops={"arrowstyle": "-|>", "color": BLEU, "lw": 1.6})
        ax.text(x - 0.95 if k else x - 0.83, 1.72, f"h{k}", ha="center", fontsize=10, color=BLEU)
    ax.annotate("", xy=(xs[-1] + 1.35, 1.6), xytext=(xs[-1] + 0.67, 1.6),
                arrowprops={"arrowstyle": "-|>", "color": BLEU, "lw": 1.6})
    ax.text(xs[-1] + 1.45, 1.6, "h4 → prédiction", fontsize=10.5, color=VERT, va="center")
    ax.text(xs[0] - 0.7, 2.75, "mêmes poids W_x, W_h, b à chaque pas", fontsize=10.5, color=DOUX)
    ax.set_xlim(0, xs[-1] + 3.3)
    ax.set_ylim(0, 3.1)
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S29, "rnn-deplie.svg")


S30 = "bloc-3/semaine-30"


def _s30_outils():
    """Semaine 30 : tâche de mémoire et mini-GPT des cours."""
    import runpy

    return runpy.run_path(str(Path(__file__).resolve().parent / "s30_outils.py"))


def attention_rappel():
    """Semaine 30, cours 1 : GRU seul contre GRU avec attention (3 graines), et les poids d'une séquence."""
    import torch

    o = _s30_outils()
    tailles = [5, 10, 20]
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(13, 4.8), gridspec_kw={"width_ratios": [1, 1.5]})
    for attention, nom, couleur, marque in [(False, "GRU seul", DOUX, "o--"), (True, "GRU avec attention", BLEU, "s-")]:
        r = np.array([[o["rappel"](K, attention, g)[0] for g in range(3)] for K in tailles]) * 100
        ax.plot(tailles, r.mean(1), marque, color=couleur, lw=2, ms=7, label=nom)
        for K, v in zip(tailles, r.mean(1)):
            ax.annotate(f"{v:.1f} %".replace(".", ","), (K, v), xytext=(6, 6), textcoords="offset points", fontsize=9.5, color=couleur)
    ax.axhline(10, color=AMBRE, lw=1.2, ls=":")
    ax.text(20, 12, "hasard : 10 %", ha="right", fontsize=9.5, color=AMBRE)
    ax.set_xticks(tailles)
    ax.set_xlabel("nombre de paires (lettre, chiffre) dans la séquence")
    ax.set_ylabel("exactitude de test (%)")
    ax.set_ylim(0, 108)
    ax.grid(color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="center right")
    ax.set_title("3 000 pas, moyenne sur 3 graines", fontsize=10, color=DOUX)
    _, m = o["rappel"](10, True, 0)
    x, y = o["lot_rappel"](1, 10, torch.Generator().manual_seed(7))
    with torch.no_grad():
        sortie, a = m(x, poids=True)
    lettres = "abcdefghijklmnopqrst"
    noms = [lettres[int(t)] if t < 20 else str(int(t) - 20) for t in x[0, :-1]]
    ax2.bar(range(20), a[0].numpy(), color=[BLEU if i % 2 else DOUX for i in range(20)])
    ax2.set_xticks(range(20))
    ax2.set_xticklabels(noms, fontsize=10)
    ax2.set_ylabel("poids d'attention")
    ax2.set_ylim(0, 1.05)
    ax2.grid(axis="y", color=GRILLE, lw=0.6)
    question = lettres[int(x[0, -1])]
    ax2.set_title(f"10 paires, question « {question} ? » : réponse {int(y[0])}, prédiction {int(sortie.argmax())}",
                  fontsize=10.5, color=ENCRE)
    ax2.set_xlabel("la séquence lue (lettre, chiffre, lettre, chiffre…)")
    fig.tight_layout()
    enregistrer(fig, S30, "attention-rappel.svg")


def self_attention_matrice():
    """Semaine 30, cours 2 : les poids de self-attention de l'exemple à trois mots, sans et avec masque causal."""
    X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
    scores = X @ X.T / np.sqrt(2)
    fig, axes = plt.subplots(1, 2, figsize=(10, 4.4))
    for ax, causal, titre in [(axes[0], False, "sans masque"), (axes[1], True, "avec le masque causal")]:
        s = np.where(np.triu(np.ones((3, 3)), 1).astype(bool), -np.inf, scores) if causal else scores
        poids = np.exp(s - s.max(1, keepdims=True))
        poids /= poids.sum(1, keepdims=True)
        ax.imshow(poids, cmap="Blues", vmin=0, vmax=1)
        for i in range(3):
            for j in range(3):
                ax.text(j, i, f"{poids[i, j]:.2f}".replace(".", ","), ha="center", va="center", fontsize=12,
                        color="white" if poids[i, j] > 0.55 else ENCRE)
        ax.set_xticks(range(3))
        ax.set_xticklabels(["mot 1", "mot 2", "mot 3"])
        ax.set_yticks(range(3))
        ax.set_yticklabels(["mot 1", "mot 2", "mot 3"])
        ax.set_xlabel("position regardée (clé)")
        ax.set_ylabel("position qui regarde (requête)")
        ax.set_title(titre, fontsize=11, color=ENCRE)
    fig.tight_layout()
    enregistrer(fig, S30, "self-attention-matrice.svg")


def bloc_transformer():
    """Semaine 30, cours 3 : un bloc Transformer (normalisation avant chaque sous-couche)."""
    fig, ax = plt.subplots(figsize=(7.5, 8.4))
    etages = [(0.6, "entrée x (une ligne par position)", DOUX), (2.0, "normalisation (LayerNorm)", VERT),
              (3.2, "attention multi-têtes", BLEU), (5.0, "normalisation (LayerNorm)", VERT),
              (6.2, "réseau dense par position\nd → 4d → d", AMBRE), (7.9, "sortie : même forme que l'entrée", DOUX)]
    for y, texte, couleur in etages:
        _boite(ax, 3.0, y, 3.6, 0.75, texte, couleur, 10.5)
    plus = [4.1, 7.0]
    fleches = [(0.98, 1.62), (2.38, 2.82), (3.58, plus[0] - 0.2), (plus[0] + 0.2, 4.62), (5.38, 5.82),
               (6.58, plus[1] - 0.2), (plus[1] + 0.2, 7.52)]
    for y0, y1 in fleches:
        ax.annotate("", xy=(3.0, y1), xytext=(3.0, y0), arrowprops={"arrowstyle": "-|>", "color": DOUX, "lw": 1.5})
    for depart, y_plus in [(1.3, plus[0]), (4.4, plus[1])]:
        ax.plot([3.0, 5.4, 5.4], [depart, depart, y_plus], color=ROUGE, lw=1.6)
        ax.annotate("", xy=(3.2, y_plus), xytext=(5.4, y_plus), arrowprops={"arrowstyle": "-|>", "color": ROUGE, "lw": 1.6})
        ax.add_patch(plt.Circle((3.0, y_plus), 0.2, fill=False, color=ROUGE, lw=1.6))
        ax.text(3.0, y_plus, "+", ha="center", va="center", fontsize=14, color=ROUGE)
        ax.text(5.55, (depart + y_plus) / 2, "connexion\nrésiduelle", fontsize=9.5, color=ROUGE, va="center")
    ax.text(0.35, 4.3, "× N blocs", fontsize=13, color=ENCRE, rotation=90, va="center")
    ax.plot([0.75, 0.75], [1.5, 7.2], color=DOUX, lw=1)
    ax.set_xlim(0, 7)
    ax.set_ylim(0, 8.5)
    ax.axis("off")
    fig.tight_layout()
    enregistrer(fig, S30, "bloc-transformer.svg")


def minigpt_courbe():
    """Semaine 30, cours 4 : pertes du mini-GPT (entraînement, validation) et références unigramme, bigramme."""
    o = _s30_outils()
    _, hist = o["minigpt_entraine"]()
    uni, bi = o["references"]()
    pas, entr, val = (np.array(c) for c in zip(*hist))
    fig, ax = plt.subplots(figsize=(10, 5))
    ax.plot(pas, entr, "o-", color=BLEU, lw=2, ms=4, label="mini-GPT, entraînement (semaines 1 à 27)")
    ax.plot(pas, val, "s-", color=AMBRE, lw=2, ms=4, label="mini-GPT, validation (semaines 28 et 29)")
    for niveau, nom in [(uni, "unigramme"), (bi, "bigramme")]:
        ax.axhline(niveau, color=DOUX, lw=1.2, ls="--")
        ax.text(pas[-1], niveau + 0.05, f"{nom} : {niveau:.2f}".replace(".", ","), ha="right", fontsize=10, color=DOUX)
    ax.annotate(f"{val[-1]:.2f}".replace(".", ","), (pas[-1], val[-1]), xytext=(0, 8), textcoords="offset points",
                ha="center", fontsize=10, color=AMBRE)
    ax.annotate(f"{entr[-1]:.2f}".replace(".", ","), (pas[-1], entr[-1]), xytext=(0, -16), textcoords="offset points",
                ha="center", fontsize=10, color=BLEU)
    ax.set_xlabel("pas d'entraînement")
    ax.set_ylabel("entropie croisée par caractère (nats)")
    ax.set_ylim(0.5, 3.6)
    ax.grid(color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="upper right", bbox_to_anchor=(1, 0.86))
    fig.tight_layout()
    enregistrer(fig, S30, "minigpt-courbe.svg")


S31 = "bloc-3/semaine-31"


def softmax_saturation():
    """Semaine 31, cours 2 : gradient de la sortie d'attention par rapport au score, selon l'écart entre deux scores."""
    v1, v2 = 4.0, 2.0
    ecarts = np.linspace(-8, 8, 400)
    a1 = 1 / (1 + np.exp(-ecarts))
    c = a1 * v1 + (1 - a1) * v2
    grad = a1 * (v1 - c)
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(12, 4.4))
    ax.plot(ecarts, a1, color=BLEU, lw=2, label="poids α₁")
    ax.plot(ecarts, 1 - a1, color=AMBRE, lw=2, label="poids α₂")
    ax.set_xlabel("écart des scores s₁ − s₂")
    ax.set_ylabel("poids d'attention")
    ax.legend(fontsize=10, frameon=False)
    ax.grid(color=GRILLE, lw=0.6)
    ax2.plot(ecarts, grad, color=VERT, lw=2)
    for e, nom in [(1, "s = (1 ; 0)"), (5, "s = (5 ; 0)")]:
        g = 1 / (1 + np.exp(-e))
        y = g * (v1 - (g * v1 + (1 - g) * v2))
        ax2.plot([e], [y], "o", color=ENCRE, ms=6)
        ax2.annotate(f"{nom} : {y:.3f}".replace(".", ","), (e, y), xytext=(8, 6), textcoords="offset points", fontsize=10)
    ax2.set_xlabel("écart des scores s₁ − s₂")
    ax2.set_ylabel("∂c / ∂s₁")
    ax2.set_title("valeurs v = (4 ; 2) : le gradient s'éteint quand la softmax sature", fontsize=10, color=DOUX)
    ax2.grid(color=GRILLE, lw=0.6)
    fig.tight_layout()
    enregistrer(fig, S31, "softmax-saturation.svg")


def projet_resultats():
    """Semaine 31, cours 1 : F1 macro de quatre modèles sur WolBanking77 (découpage 5K), en wolof et en français."""
    import runpy

    o = runpy.run_path(str(Path(__file__).resolve().parent / "s31_outils.py"))
    modeles = ["TF-IDF\ncaractères", "TF-IDF\nmots", "sac\nd'embeddings", "petit Transformer\nde zéro"]
    fig, ax = plt.subplots(figsize=(11, 5))
    for k, (col, nom, couleur) in enumerate([("input_wo", "wolof", BLEU), ("input_fr", "français", AMBRE)]):
        valeurs = [[o["tfidf"](col)[1]], [o["tfidf"](col, "mots")[1]],
                   [o["entrainer"](col, g, classe=o["Sac"])[0]["f1"] for g in range(3)],
                   [o["entrainer"](col, g)[0]["f1"] for g in range(3)]]
        for i, v in enumerate(valeurs):
            x = i + (k - 0.5) * 0.36
            v = np.array(v) * 100
            ax.bar(x, v.mean(), width=0.34, color=couleur, alpha=0.85, label=nom if i == 0 else None)
            if len(v) > 1:
                ax.plot([x] * len(v), v, "o", color=ENCRE, ms=3.5)
            ax.text(x, v.mean() + 1.2, f"{v.mean():.1f}".replace(".", ","), ha="center", fontsize=9.5, color=ENCRE)
    ax.set_xticks(range(len(modeles)))
    ax.set_xticklabels(modeles, fontsize=10)
    ax.set_ylabel("F1 macro sur le test (%)")
    ax.set_ylim(0, 100)
    ax.grid(axis="y", color=GRILLE, lw=0.6)
    ax.legend(fontsize=10, frameon=False, loc="upper right")
    ax.set_title("WolBanking77, 4 000 phrases d'entraînement, 1 000 de test, 77 intentions ; points : 3 graines",
                 fontsize=10, color=DOUX)
    fig.tight_layout()
    enregistrer(fig, S31, "projet-resultats.svg")


if __name__ == "__main__":
    for figure in [tangente, aire, produit_matriciel, lignes_de_niveau, conditionnelle, moyenne_mediane,
                   axes_numpy, broadcasting, operations_vecteurs, espace_engendre, changement_de_base, sous_espaces,
                   matrice_colonnes, transformations, composition, trois_cas, determinant, noyau_image,
                   produit_scalaire, normes, gram_schmidt, projection, moindres_carres,
                   vecteurs_propres, chaine_markov, forme_quadratique, svd, compression,
                   taylor, coupes, gradient_lignes_niveau, zigzag, points_critiques, col_et_minimum, erreur_pas,
                   jacobienne_polaire, graphe_retropropagation, formes_gradients, newton_gradient, graphe_autodiff,
                   frequences_bayes, loi_deux_des, trois_lois, meme_esperance, convergence_pi,
                   densite_aire, trois_densites, correlations, normale_bivariee, loi_grands_nombres, tcl_exponentielle,
                   cibles_biais_variance, vraisemblance_clics, pertes, l1_l2,
                   ic_simulation, p_valeur, ab_test, bootstrap_medianes, beta_posterior,
                   convexe_non_convexe, taux_apprentissage, sgd_trajectoires, momentum, lagrange,
                   entropie, perte_entropie_croisee, kl_deux_sens, information_mutuelle,
                   supervise_non_supervise, sur_sous_apprentissage, biais_variance, decoupage_temporel, validation_croisee,
                   regression_lineaire_residus, regression_polynomiale, chemin_ridge, lasso,
                   frontiere_logistique, softmax_chiffres, matrices_confusion, roc_precision_rappel, desequilibre,
                   knn_frontieres, naif_gaussien, marge_maximale, svm_c, plongement_cercles, svm_rbf_gamma,
                   arbre_decoupage, foret_frontieres, boosting_etapes, xgb_arret_importance,
                   acp_vins,
                   concentration,
                   dualite,
                   dimension_vc,
                   ridge_noyau,
                   clustering_lunes, em_melange, acp_chiffres, tsne_umap,
                   preparation_gains, recherche_hyperparametres, dependance_partielle, graines_appariees,
                   gain_visites, pannes_exploration, comparaison_schemas,
                   equite_districts,
                   plan_rapport,
                   fil_rouge_bloc2,
                   xor_couche_cachee, activations, propagation_avant, retropropagation, courbes_apprentissage,
                   tenseurs_dimensions, graphe_calcul, optimiseurs, boucle_validation,
                   initialisation_profondeur, test_plage_taux, planifications, regularisation, variabilite_graines,
                   convolution_filtres, architecture_cnn, degradation_resnet, augmentation,
                   principe_transfert, extraction_courbe, fine_tuning_comparaison,
                   serie_mil_kaolack, validation_temporelle, acf_pacf, embeddings_carte, rnn_deplie,
                   attention_rappel, self_attention_matrice, bloc_transformer, minigpt_courbe,
                   softmax_saturation, projet_resultats]:
        figure()
