import type { ComponentType } from "react";
import { Ban, FileText, Flag, Link2, Lock, MonitorSmartphone, ShieldCheck, Trash2, UserRound } from "lucide-react";

/** Une entrée des paramètres : barre latérale, recherche et page d'accueil /settings. */
export interface SettingsItem {
    id: string;
    label: string;
    description: string;
    href: string;
    icon: ComponentType<{ className?: string }>;
    /** Mots que l'on peut taper pour la retrouver (sans accents ni majuscules). */
    keywords: string[];
}

export interface SettingsGroup {
    title: string;
    description: string;
    items: SettingsItem[];
}

export const SETTINGS_GROUPS: SettingsGroup[] = [
    {
        title: "Votre compte",
        description: "Vos informations personnelles et votre adresse e-mail.",
        items: [
            {
                id: "account", label: "Informations personnelles", href: "/settings/account", icon: UserRound,
                description: "Nom, prénom, nom d'utilisateur, adresse e-mail et déconnexion.",
                keywords: ["nom", "prenom", "email", "e-mail", "mail", "adresse", "identifiant", "pseudo", "deconnexion", "session"],
            },
            {
                id: "delete", label: "Supprimer mon compte", href: "/settings/delete", icon: Trash2,
                description: "Fermez votre compte et effacez vos données.",
                keywords: ["supprimer", "suppression", "effacer", "fermer", "desactiver", "quitter", "donnees"],
            },
        ],
    },
    {
        title: "Sécurité et connexion",
        description: "Protégez votre compte et choisissez comment vous connecter.",
        items: [
            {
                id: "security", label: "Mot de passe et sécurité", href: "/settings/security", icon: ShieldCheck,
                description: "Changez votre mot de passe et activez la double authentification.",
                keywords: ["mot de passe", "password", "2fa", "mfa", "double authentification", "code", "secours", "totp", "authenticator"],
            },
            {
                id: "connections", label: "Comptes liés", href: "/settings/connections", icon: Link2,
                description: "Connectez-vous avec Google ou GitHub.",
                keywords: ["google", "github", "oauth", "social", "lier", "connexion"],
            },
            {
                id: "devices", label: "Appareils enregistrés", href: "/settings/devices", icon: MonitorSmartphone,
                description: "Les appareils où votre compte s'ouvre en un clic.",
                keywords: ["appareil", "navigateur", "ordinateur", "telephone", "connexion rapide", "un clic"],
            },
        ],
    },
    {
        title: "Tranquillité et modération",
        description: "Choisissez qui vous voyez et suivez vos signalements.",
        items: [
            {
                id: "blocking", label: "Blocages", href: "/settings/blocking", icon: Ban,
                description: "Les membres que vous avez bloqués ou masqués.",
                keywords: ["bloquer", "debloquer", "masquer", "harcelement", "ignorer"],
            },
            {
                id: "moderation", label: "Signalements et décisions", href: "/settings/moderation", icon: Flag,
                description: "La suite de vos signalements et les décisions sur vos contenus.",
                keywords: ["signaler", "moderation", "contester", "avertissement", "abus"],
            },
        ],
    },
    {
        title: "Informations légales",
        description: "Les règles de Lakisaye et l'usage de vos données.",
        items: [
            {
                id: "terms", label: "Conditions d'utilisation", href: "/terms", icon: FileText,
                description: "Les règles qui s'appliquent à tous les membres.",
                keywords: ["conditions", "cgu", "regles", "legal"],
            },
            {
                id: "privacy", label: "Politique de confidentialité", href: "/privacy", icon: Lock,
                description: "Les données que nous gardons et vos droits.",
                keywords: ["confidentialite", "donnees", "rgpd", "vie privee", "legal"],
            },
        ],
    },
];

export const SETTINGS_ITEMS = SETTINGS_GROUPS.flatMap((group) => group.items);

/** Les raccourcis mis en avant sur /settings. */
export const MOST_USED_SETTINGS = ["security", "connections", "devices"];

const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Recherche tolérante (accents, majuscules) dans le libellé, la description et les mots-clés. */
export function searchSettings(query: string): SettingsItem[] {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    if (words.length === 0) return SETTINGS_ITEMS;
    return SETTINGS_ITEMS.filter((item) => {
        const haystack = normalize([item.label, item.description, ...item.keywords].join(" "));
        return words.every((word) => haystack.includes(word));
    });
}
