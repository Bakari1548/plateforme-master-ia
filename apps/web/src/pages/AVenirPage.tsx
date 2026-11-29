/** Page provisoire pour les sections développées dans les prochaines itérations. */
export function AVenirPage({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8 md:px-8">
      <h1 className="font-display text-3xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted">Cette section arrive dans une prochaine itération.</p>
    </main>
  );
}

export function PageIntrouvable() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-16 text-center md:px-8">
      <h1 className="font-display text-3xl font-semibold">Page introuvable</h1>
      <a href="/" className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent">
        Retour à l’accueil
      </a>
    </main>
  );
}
