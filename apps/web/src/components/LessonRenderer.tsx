import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.min.css';
import Markdown, { type Components, defaultUrlTransform } from 'react-markdown';
import rehypeHighlight, { type Options as HighlightOptions } from 'rehype-highlight';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

/** Coloration sans détection automatique : le langage est celui indiqué sur le bloc de code. */
const highlightOptions: HighlightOptions = { detect: false };

/** Images intégrées au cours (data URI) : seuls les formats d'image sont acceptés. */
const DATA_IMAGE = /^data:image\/(svg\+xml|png|jpeg|webp);base64,[a-z0-9+/=]+$/i;

function urlTransform(url: string, key: string) {
  if (key === 'src' && DATA_IMAGE.test(url)) return url;
  return defaultUrlTransform(url);
}

const components: Components = {
  // Une illustration devient une figure, avec sa légende (le titre de l'image) dessous.
  // Fond blanc dans les deux thèmes : les schémas sont dessinés pour un fond clair.
  img: ({ src, alt, title }) =>
    src ? (
      <span className="not-prose my-6 block">
        <span className="block rounded-xl border border-line bg-white p-3 sm:p-4">
          <img
            src={String(src)}
            alt={alt ?? ''}
            loading="lazy"
            className="mx-auto h-auto max-h-[480px] w-auto max-w-full"
          />
        </span>
        {title ? <span className="mt-2 block text-center text-sm text-muted">{title}</span> : null}
      </span>
    ) : null,
  // Les liens externes s'ouvrent dans un nouvel onglet, sans donner accès à la page d'origine.
  a: ({ href, children }) => {
    const external = href?.startsWith('http');
    return (
      <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  },
  // Les tableaux larges défilent horizontalement sur téléphone.
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

/**
 * Affiche le contenu pédagogique (PAR-03) : Markdown, formules LaTeX ($…$ et $$…$$),
 * tableaux, illustrations et code coloré. Le HTML brut n'est pas interprété : le contenu ne peut pas injecter de script.
 * Une formule centrée trop large défile horizontalement au lieu d'élargir la page (téléphone).
 */
export function LessonRenderer({
  markdown,
  className = '',
}: {
  markdown: string;
  className?: string;
}) {
  return (
    <div
      className={`prose prose-neutral dark:prose-invert max-w-none prose-headings:font-display prose-headings:font-semibold prose-a:text-accent prose-pre:rounded-xl prose-pre:bg-code prose-code:before:content-none prose-code:after:content-none prose-blockquote:border-accent prose-blockquote:bg-accent-soft/50 prose-blockquote:py-1 prose-blockquote:pr-4 prose-blockquote:font-normal prose-blockquote:not-italic [&_blockquote_p]:before:content-none [&_blockquote_p]:after:content-none [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_.katex-display]:py-1 ${className}`}
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, [rehypeHighlight, highlightOptions]]}
        components={components}
        urlTransform={urlTransform}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
