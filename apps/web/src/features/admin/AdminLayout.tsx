import { NavLink, Outlet } from 'react-router';

const links = [
  { to: '/admin/vue-ensemble', label: 'Vue d’ensemble' },
  { to: '/admin/contenu', label: 'Contenu' },
  { to: '/admin/diagnostic', label: 'Diagnostic' },
  { to: '/admin/apprenants', label: 'Utilisateurs' },
  { to: '/admin/import', label: 'Import' },
  { to: '/admin/signalements', label: 'Signalements' },
  { to: '/admin/parametres', label: 'Paramètres' },
  { to: '/admin/journal', label: 'Journal' },
];

/** Sous-navigation de l'administration, pensée d'abord pour ordinateur (NF-04). */
export function AdminLayout() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 md:px-8 md:py-8">
      <p className="text-sm text-muted">Administration</p>
      <nav
        aria-label="Administration"
        className="mt-2 flex gap-1 overflow-x-auto border-b border-line"
      >
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex min-h-11 shrink-0 items-center border-b-[3px] px-4 text-sm font-semibold ${isActive ? 'border-accent text-accent' : 'border-transparent text-muted'}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="pt-6">
        <Outlet />
      </div>
    </div>
  );
}
