import { Link } from 'react-router';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './ui';

/** En-tête des pages publiques (accueil, programme). */
export function PublicHeader() {
  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-8">
      <Link to="/" className="inline-flex min-h-11 items-center text-ink no-underline">
        <Logo />
      </Link>
      <nav aria-label="Site" className="flex items-center gap-1 sm:gap-2">
        <Link
          to="/programme"
          className="hidden min-h-11 items-center px-3 text-sm font-semibold text-ink-soft hover:text-ink sm:flex"
        >
          Programme
        </Link>
        <Link
          to="/connexion"
          className="flex min-h-11 items-center px-3 text-sm font-semibold text-accent"
        >
          Se connecter
        </Link>
        <Link
          to="/inscription"
          className="hidden min-h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white sm:flex"
        >
          Créer un compte
        </Link>
        <ThemeToggle />
      </nav>
    </header>
  );
}
