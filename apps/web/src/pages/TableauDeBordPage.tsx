import { useCurrentUser } from '../features/auth/use-auth';

/** Tableau de bord provisoire : il sera complété avec le module de progression (itération 2). */
export function TableauDeBordPage() {
  const { data: user } = useCurrentUser();
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
      <div>
        <p className="text-sm text-muted">Bonjour, {user?.name}</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Votre parcours</h1>
      </div>
      <section className="rounded-2xl bg-ink p-6 text-paper md:p-7">
        <p className="text-xs tracking-wide text-[#b9bcc6]">BLOC 0 · DIAGNOSTIC ET PYTHON</p>
        <h2 className="mt-2 font-display text-2xl font-semibold">
          Première étape : le test de diagnostic
        </h2>
        <p className="mt-2 max-w-xl text-[15px] text-[#d6d8de]">
          Le contenu du parcours arrive avec la prochaine itération. Votre compte est prêt.
        </p>
      </section>
    </main>
  );
}
