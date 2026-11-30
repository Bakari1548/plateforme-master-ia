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

  it('ouvre les liens externes dans un nouvel onglet, sans accès à la page d’origine', () => {
    render(<LessonRenderer markdown={'[Khan Academy](https://fr.khanacademy.org)'} />);
    const link = screen.getByRole('link', { name: 'Khan Academy' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
