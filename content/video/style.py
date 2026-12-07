"""Style commun des vidéos des cours : couleurs, plan, titre et écran « À retenir »."""

from __future__ import annotations

from pathlib import Path

from manim import (
    DOWN,
    LEFT,
    ORIGIN,
    RIGHT,
    UL,
    UP,
    BackgroundRectangle,
    FadeIn,
    FadeOut,
    ImageMobject,
    Line,
    Rectangle,
    SVGMobject,
    NumberPlane,
    RoundedRectangle,
    Text,
    VGroup,
    Write,
    config,
)

FOND = "#16181d"  # --color-ink de la plateforme
ENCRE = "#f6f6f2"  # --color-paper
DISCRET = "#9a9ea8"
ACCENT = "#8f9bff"  # --color-accent éclairci pour le fond sombre
VERT = "#5cc28e"  # e1
ORANGE = "#f0a24a"  # e2
ROUGE = "#e46a5a"
POLICE = "DejaVu Sans"

config.background_color = FOND


def texte(contenu: str, taille: int = 30, couleur: str = ENCRE, **kw) -> Text:
    return Text(contenu, font=POLICE, font_size=taille, color=couleur, **kw)


def plans(unite: float = 1.0) -> tuple[NumberPlane, NumberPlane]:
    """Un plan de référence immobile, très discret, et le plan qui se déforme.

    `unite` : longueur à l'écran d'une unité du plan (le cadre fait 14 × 8 unités Manim).
    """
    fond = NumberPlane(
        x_range=(-8, 8),
        y_range=(-5, 5),
        background_line_style={"stroke_color": DISCRET, "stroke_opacity": 0.18, "stroke_width": 1},
        axis_config={"stroke_opacity": 0.3, "stroke_color": DISCRET},
    )
    mobile = NumberPlane(
        x_range=(-12, 12),
        y_range=(-9, 9),
        background_line_style={"stroke_color": ACCENT, "stroke_opacity": 0.55, "stroke_width": 1.5},
        axis_config={"stroke_color": ENCRE, "stroke_width": 2},
        faded_line_ratio=1,
    )
    return fond.scale(unite, about_point=ORIGIN), mobile.scale(unite, about_point=ORIGIN)


def encadre(*objets, marge: float = 0.2) -> VGroup:
    """Groupe des objets sur un fond opaque, pour les poser lisiblement sur le plan."""
    groupe = VGroup(*objets)
    fond = BackgroundRectangle(groupe, color=FOND, fill_opacity=1, buff=marge)
    return VGroup(fond, groupe)


def coin(objet, position=UL):
    return objet.to_corner(position, buff=0.35)


def titre(scene, surtitre: str, intitule: str):
    """Écran de titre (à jouer dans le premier bloc de voix)."""
    haut = texte(surtitre, 24, DISCRET)
    grand = texte(intitule, 50)
    trait = Line(LEFT * 2.5, -LEFT * 2.5, color=ACCENT, stroke_width=4)
    groupe = VGroup(haut, grand, trait).arrange(DOWN, buff=0.35)
    scene.play(FadeIn(haut, shift=UP * 0.2), Write(grand), run_time=1.6)
    scene.play(FadeIn(trait), run_time=0.5)
    return groupe


def a_retenir(lignes: list[str]) -> VGroup:
    entete = texte("À retenir", 34, ACCENT, weight="BOLD")
    corps = VGroup(*[texte(ligne, 28) for ligne in lignes]).arrange(DOWN, aligned_edge=LEFT, buff=0.25)
    contenu = VGroup(entete, corps).arrange(DOWN, aligned_edge=LEFT, buff=0.4)
    cadre = RoundedRectangle(
        corner_radius=0.2,
        width=contenu.width + 1,
        height=contenu.height + 0.8,
        stroke_color=ACCENT,
        stroke_width=2,
        fill_color=FOND,
        fill_opacity=1,
    )
    return VGroup(cadre, contenu)


def effacer_tout(scene, run_time: float = 0.6):
    if scene.mobjects:
        scene.play(*[FadeOut(m) for m in scene.mobjects], run_time=run_time)


# --- Illustrations -----------------------------------------------------------------------
# Les images d'une vidéo sont rangées dans cours/medias/NN-nom/ ; la fiche
# cours/NN-nom.images.md décrit celles à fournir (nom, contenu, format).


def dossier_medias(scene_fichier: str) -> Path:
    fichier = Path(scene_fichier).resolve()
    return fichier.parent / "medias" / fichier.name.removesuffix(".video.py")


def illustration(chemin: Path, hauteur: float = 4.0, repli=None):
    """Image fournie (PNG, JPG ou SVG) mise à la hauteur voulue.

    Si le fichier n'est pas encore là, `repli` (une illustration dessinée avec Manim) est
    utilisé, ou à défaut un cadre qui rappelle le nom du fichier attendu : la vidéo se rend
    toujours, et sera rendue à nouveau quand l'image arrivera.
    """
    if chemin.exists():
        image = SVGMobject(str(chemin)) if chemin.suffix == ".svg" else ImageMobject(str(chemin))
        return image.set_height(hauteur)
    if repli is not None:
        return repli
    cadre = Rectangle(width=hauteur * 16 / 9, height=hauteur, stroke_color=DISCRET, stroke_width=2)
    nom = texte(f"image à fournir : {chemin.name}", 24, DISCRET).move_to(cadre)
    return VGroup(cadre, nom)


def enveloppe(couleur: str = ENCRE, largeur: float = 0.42) -> VGroup:
    """Petite icône d'e-mail : un rectangle et son rabat."""
    hauteur = largeur * 0.68
    corps = Rectangle(width=largeur, height=hauteur, stroke_color=couleur, stroke_width=2,
                      fill_color=couleur, fill_opacity=0.18)
    haut_gauche, haut_droit = corps.get_corner(UP + LEFT), corps.get_corner(UP + RIGHT)
    pointe = corps.get_center() + DOWN * hauteur * 0.08
    rabat = VGroup(Line(haut_gauche, pointe, stroke_color=couleur, stroke_width=2),
                   Line(pointe, haut_droit, stroke_color=couleur, stroke_width=2))
    return VGroup(corps, rabat)
