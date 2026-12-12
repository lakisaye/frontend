import { Building2, GraduationCap, HeartHandshake, Landmark, type LucideIcon, Rocket, Shapes, Users } from "lucide-react";

import type { MemberRole, OrganizationKind, OrganizationSize } from "./types";

export const ORGANIZATION_KINDS: Record<OrganizationKind, { label: string; icon: LucideIcon }> = {
    company: { label: "Entreprise", icon: Building2 },
    startup: { label: "Startup", icon: Rocket },
    community: { label: "Communauté", icon: Users },
    school: { label: "École / université", icon: GraduationCap },
    nonprofit: { label: "Association / ONG", icon: HeartHandshake },
    public: { label: "Administration publique", icon: Landmark },
    other: { label: "Autre", icon: Shapes },
};

export const ORGANIZATION_SIZES: { value: OrganizationSize; label: string }[] = [
    { value: "1-10", label: "1 à 10 personnes" },
    { value: "11-50", label: "11 à 50 personnes" },
    { value: "51-200", label: "51 à 200 personnes" },
    { value: "201-1000", label: "201 à 1 000 personnes" },
    { value: "1000+", label: "Plus de 1 000 personnes" },
];

export const ROLE_LABELS: Record<MemberRole, string> = {
    owner: "Propriétaire",
    admin: "Administrateur",
    member: "Membre",
};

export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,37}[a-z0-9]$/;

/** « Kinshasa Devs & Co » → « kinshasa-devs-co » (identifiant proposé à partir du nom). */
export function slugify(name: string): string {
    return name
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 39)
        .replace(/-+$/, "");
}

/** Monogramme du logo par défaut : « KivuTech Labs » → « KL », « acme » → « AC ». */
export function monogram(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const letters = words.length >= 2 ? words[0][0] + words[1][0] : (words[0] ?? "").slice(0, 2);
    return letters.toUpperCase();
}

export function prettyWebsite(url: string): string {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}
