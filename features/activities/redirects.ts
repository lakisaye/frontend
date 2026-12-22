// Sans dépendance : importé par next.config.ts.

/**
 * Anciennes adresses des espaces personnels, redirigées vers le tableau de bord
 * (next.config.ts). Les paramètres de la requête d'origine sont conservés.
 */
export const LEGACY_REDIRECTS: { source: string; query?: [string, string]; destination: string }[] = [
    { source: "/explore/my-apis", destination: "/activites/api" },
    { source: "/explore/collections", destination: "/activites/collections" },
    { source: "/opportunites/profil", destination: "/activites/profil-pro" },
    { source: "/opportunites/recrutement", destination: "/activites/recrutement" },
    { source: "/opportunites/equipes", destination: "/activites/equipes" },
    { source: "/opportunites/activites", query: ["tab", "participations"], destination: "/activites/missions" },
    { source: "/opportunites/activites", query: ["tab", "candidatures"], destination: "/activites/candidatures" },
    { source: "/opportunites/activites", query: ["tab", "publications"], destination: "/activites/annonces" },
    { source: "/opportunites/activites", query: ["tab", "equipes"], destination: "/activites/equipes" },
    { source: "/opportunites/activites", query: ["tab", "favoris"], destination: "/activites/favoris" },
    { source: "/opportunites/activites", destination: "/activites/missions" },
    { source: "/opportunites/missions", query: ["vue", "enregistrees"], destination: "/activites/favoris" },
    { source: "/opportunites/missions", query: ["vue", "mes-missions"], destination: "/activites/annonces" },
];
