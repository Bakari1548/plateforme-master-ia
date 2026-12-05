/* global localStorage, window, document */
// Applique le thème avant le premier affichage, pour éviter un flash clair en thème sombre.
// Fichier séparé (et non script en ligne) : la politique de sécurité du serveur refuse les scripts en ligne.
(function () {
  var stored = null;
  try {
    stored = localStorage.getItem('mia-theme');
  } catch {
    stored = null; // stockage indisponible : on suit le réglage du système
  }
  var dark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (dark) document.documentElement.classList.add('dark');
})();
