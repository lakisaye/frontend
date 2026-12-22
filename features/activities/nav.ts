import {
    Bookmark,
    Briefcase,
    Building2,
    FileCheck2,
    FolderGit2,
    FolderHeart,
    HelpCircle,
    House,
    Kanban,
    Layers,
    LayoutDashboard,
    Megaphone,
    Rocket,
    Server,
    Star,
    UserCheck,
    Users,
    UsersRound,
    type LucideIcon,
} from "lucide-react";

/** Clés des compteurs « à traiter » affichés en pastille dans la navigation. */
export type PendingKey = "organizations" | "collectives" | "teams" | "recruitment";

export interface ActivitySection {
    id: string;
    label: string;
    href: string;
    icon: LucideIcon;
    /** Phrase courte : sous-titre de la page et tuile de l'accueil. */
    description: string;
    pending?: PendingKey;
}

export interface ActivityGroup {
    id: string;
    label: string;
    icon: LucideIcon;
    /** Une seule section : lien direct. Plusieurs : groupe dépliable (chevron). */
    sections: ActivitySection[];
}

export const ACTIVITIES_ROOT = "/activites";

export const ACTIVITY_HOME: ActivitySection = {
    id: "home", label: "Accueil", href: ACTIVITIES_ROOT, icon: House,
    description: "Vue d'ensemble de votre activité sur Sangisa.",
};

/** Barre latérale du tableau de bord « Mes activités », dans l'ordre d'affichage. */
export const ACTIVITY_GROUPS: ActivityGroup[] = [
    {
        id: "posts", label: "Publications", icon: Bookmark,
        sections: [
            { id: "publications", label: "Publications enregistrées", href: "/activites/publications", icon: Bookmark,
                description: "Les publications que vous avez enregistrées depuis le fil." },
        ],
    },
    {
        id: "projects", label: "Projets", icon: FolderGit2,
        sections: [
            { id: "projets", label: "Mes projets", href: "/activites/projets", icon: FolderGit2,
                description: "Les projets que vous présentez et ceux que vous avez étoilés." },
        ],
    },
    {
        id: "apis", label: "API", icon: Server,
        sections: [
            { id: "api", label: "Mes API et statistiques", href: "/activites/api", icon: LayoutDashboard,
                description: "Les API que vous publiez, leur audience et vos favoris." },
            { id: "collections", label: "Collections", href: "/activites/collections", icon: FolderHeart,
                description: "Les API rangées par projet ou par thème." },
        ],
    },
    {
        id: "opportunities", label: "Opportunités", icon: Briefcase,
        sections: [
            { id: "missions", label: "Participations", href: "/activites/missions", icon: Rocket,
                description: "Missions attribuées, propositions envoyées et compétitions." },
            { id: "candidatures", label: "Candidatures", href: "/activites/candidatures", icon: FileCheck2,
                description: "Le suivi de vos candidatures aux offres d'emploi." },
            { id: "annonces", label: "Mes annonces", href: "/activites/annonces", icon: Megaphone,
                description: "Les missions et offres d'emploi que vous avez publiées." },
            { id: "recrutement", label: "Recrutement", href: "/activites/recrutement", icon: Kanban, pending: "recruitment",
                description: "Les candidatures reçues sur vos offres, étape par étape." },
            { id: "equipes", label: "Équipes", href: "/activites/equipes", icon: UsersRound, pending: "teams",
                description: "Vos équipes de compétition et leurs invitations." },
            { id: "favoris", label: "Favoris", href: "/activites/favoris", icon: Star,
                description: "Missions, offres enregistrées et organisations suivies." },
            { id: "profil-pro", label: "Profil professionnel", href: "/activites/profil-pro", icon: UserCheck,
                description: "Votre dossier de candidature et vos CV enregistrés." },
        ],
    },
    {
        id: "community", label: "Communauté", icon: Users,
        sections: [
            { id: "organisations", label: "Organisations", href: "/activites/organisations", icon: Building2, pending: "organizations",
                description: "Les organisations dont vous êtes membre et vos invitations." },
            { id: "collectifs", label: "Collectifs", href: "/activites/collectifs", icon: Layers, pending: "collectives",
                description: "Vos collectifs, leurs dernières discussions et vos invitations." },
            { id: "questions", label: "Questions suivies", href: "/activites/questions", icon: HelpCircle,
                description: "Les questions publiques que vous suivez." },
        ],
    },
];

export const ACTIVITY_SECTIONS: ActivitySection[] = ACTIVITY_GROUPS.flatMap((group) => group.sections);

/** Section affichée pour un chemin (l'accueil si rien ne correspond). */
export function sectionFor(pathname: string): ActivitySection {
    return ACTIVITY_SECTIONS.find((s) => pathname === s.href || pathname.startsWith(`${s.href}/`)) ?? ACTIVITY_HOME;
}

export function sectionById(id: string): ActivitySection {
    const section = ACTIVITY_SECTIONS.find((s) => s.id === id);
    if (!section) throw new Error(`Section inconnue : ${id}`);
    return section;
}
