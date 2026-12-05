import { NavLink, Outlet, useNavigate } from 'react-router';
import { useCurrentUser, useLogout } from '../features/auth/use-auth';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './ui';

const links = [
  { to: '/tableau-de-bord', label: 'Tableau de bord' },
  { to: '/parcours', label: 'Parcours' },
  { to: '/projets', label: 'Projets' },
  { to: '/historique', label: 'Historique' },
];

/**
 * Mise en page des pages connectées, adaptative comme les maquettes :
 * menu en haut sur ordinateur, barre de navigation en bas sur téléphone.
 */
export function AppLayout() {
  const { data: user } = useCurrentUser();
  const isAdmin = user?.roles.includes('ADMIN') ?? false;
  const isReviewer = isAdmin || (user?.roles.includes('REVIEWER') ?? false);
  const logout = useLogout();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout.mutateAsync();
    navigate('/connexion');
  };

  return (
    <div className="flex min-h-dvh flex-col pb-20 md:pb-0">
      <header className="border-b border-line bg-surface print:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2.5 md:gap-7 md:px-8">
          <Logo compact />
          <nav aria-label="Navigation principale" className="hidden flex-1 gap-1 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex min-h-11 items-center border-b-2 px-3 text-sm ${isActive ? 'border-accent font-semibold text-accent' : 'border-transparent text-ink-soft'}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-0.5 sm:gap-3">
            <ThemeToggle />
            {isReviewer ? (
              <NavLink
                to="/correction"
                className={({ isActive }) =>
                  `flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold sm:px-3 ${isActive ? 'bg-accent-soft text-accent-hover' : 'text-ink-soft hover:bg-paper'}`
                }
              >
                Correction
              </NavLink>
            ) : null}
            {isAdmin ? (
              <NavLink
                to="/admin"
                aria-label="Administration"
                className={({ isActive }) =>
                  `flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold sm:px-3 ${isActive ? 'bg-accent-soft text-accent-hover' : 'text-ink-soft hover:bg-paper'}`
                }
              >
                <span className="hidden sm:inline">Administration</span>
                <span className="sm:hidden">Admin</span>
              </NavLink>
            ) : null}
            <NavLink
              to="/profil"
              aria-label={`Mon compte (${user?.name ?? ''})`}
              className={({ isActive }) =>
                `flex min-h-11 items-center rounded-lg px-2 text-sm sm:px-3 ${isActive ? 'bg-accent-soft font-semibold text-accent-hover' : 'text-muted hover:bg-paper'}`
              }
            >
              <span className="hidden sm:inline">{user?.name}</span>
              <span className="sm:hidden">Mon compte</span>
            </NavLink>
            <button
              type="button"
              onClick={onLogout}
              className="hidden min-h-11 rounded-lg px-3 text-sm font-semibold text-accent hover:bg-accent-soft sm:block"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1">
        <Outlet />
      </div>

      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 grid grid-cols-4 border-t border-line bg-surface px-2 pb-3 pt-1.5 md:hidden print:hidden"
      >
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex min-h-12 items-center justify-center text-center text-[11px] ${isActive ? 'font-semibold text-accent' : 'text-muted'}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
