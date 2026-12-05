import { createRequire } from 'node:module';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LessonRenderer } from './LessonRenderer';

describe('LessonRenderer', () => {
  it('affiche les formules avec KaTeX', () => {
    const { container } = render(
      <LessonRenderer markdown={'La formule $A\\mathbf{v} = \\lambda \\mathbf{v}$.'} />,
    );
    expect(container.querySelector('.katex')).not.toBeNull();
  });

  it('affiche les tableaux Markdown', () => {
    render(
      <LessonRenderer markdown={'| Domaine | Résultat |\n| --- | --- |\n| Analyse | Maîtrisé |'} />,
    );
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('Maîtrisé')).toBeInTheDocument();
  });

  it('n’interprète pas le HTML brut (pas d’injection de script)', () => {
    const { container } = render(
      <LessonRenderer markdown={'<script>alert(1)</script><img src=x onerror="alert(1)">'} />,
    );
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('affiche une illustration intégrée avec sa légende, et refuse les autres data URI', () => {
    const svg = btoa('<svg xmlns="http://www.w3.org/2000/svg"/>');
    render(
      <LessonRenderer
        markdown={`![Une tangente](data:image/svg+xml;base64,${svg} "La pente au point a")\n\n![Piège](data:text/html;base64,PHNjcmlwdD4=)`}
      />,
    );
    const img = screen.getByRole('img', { name: 'Une tangente' });
    expect(img.getAttribute('src')).toMatch(/^data:image\/svg\+xml;base64,/);
    expect(screen.getByText('La pente au point a')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Piège' })).toBeNull();
  });

  it('ouvre les liens externes dans un nouvel onglet, sans accès à la page d’origine', () => {
    render(<LessonRenderer markdown={'[Khan Academy](https://fr.khanacademy.org)'} />);
    const link = screen.getByRole('link', { name: 'Khan Academy' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

describe('Version de KaTeX', () => {
  it('la feuille de style vient de la même version que le rendu de rehype-katex', () => {
    // Deux versions différentes nomment autrement leurs classes : ≠, fractions et matrices
    // s'affichent alors mal. Le paquet katex de l'interface sert uniquement la feuille de style.
    const fromRehype = createRequire(createRequire(import.meta.url).resolve('rehype-katex'));
    const rendered = fromRehype('katex/package.json') as { version: string };
    const styles = createRequire(import.meta.url)('katex/package.json') as { version: string };
    expect(styles.version).toBe(rendered.version);
  });
});
