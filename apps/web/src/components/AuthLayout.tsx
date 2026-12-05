import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './ui';

/** Mise en page des écrans de compte : pleine largeur sur téléphone, carte centrée sur ordinateur. */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" className="inline-flex min-h-11 items-center text-ink no-underline">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-start justify-center px-5 pb-10 sm:items-center sm:px-8">
        <div className="w-full max-w-md sm:rounded-2xl sm:border sm:border-line sm:bg-surface sm:p-8">
          <h1 className="font-display text-[28px] font-semibold leading-tight">{title}</h1>
          {subtitle ? <p className="mt-2 text-[15px] text-muted">{subtitle}</p> : null}
          <div className="mt-6">{children}</div>
          {footer ? <div className="mt-6 text-sm text-muted">{footer}</div> : null}
        </div>
      </main>
    </div>
  );
}
