"""Style commun des vidéos des cours : couleurs, plan, titre et écran « À retenir »."""

from __future__ import annotations

from manim import (
    DOWN,
    LEFT,
    ORIGIN,
    UL,
    UP,
    BackgroundRectangle,
    FadeIn,
    FadeOut,
    Line,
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
