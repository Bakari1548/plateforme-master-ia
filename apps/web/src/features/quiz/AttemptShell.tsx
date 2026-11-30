import type { ReactNode } from 'react';

/** Mise en page d'une évaluation : bandeau (retour, progression, minuteur) puis contenu centré. */
export function AttemptShell({
  back,
  bar,
  children,
}: {
  back: ReactNode;
  bar?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="sticky top-0 z-10 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[880px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-2 md:px-8">
          {back}
          {bar}
        </div>
      </div>
      <main className="mx-auto flex max-w-[880px] flex-col gap-5 px-5 py-7 md:px-8 md:py-10">
        {children}
      </main>
    </div>
  );
}
