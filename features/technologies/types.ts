import type { Schemas } from "@/lib/api/types";

export type Technology = Schemas["Technology"];
export type TechnologyCategory = Schemas["TechnologyCategory"];
export type TechnologyKind = Schemas["TechnologyKindEnum"];
export type PaginatedTechnologies = Schemas["PaginatedTechnologyList"];

/** Libellés affichés pour chaque type (identiques à ceux du backend). */
export const TECHNOLOGY_KIND_LABELS: Record<TechnologyKind, string> = {
    language: "Langage",
    framework: "Framework",
    library: "Bibliothèque",
    database: "Base de données",
    tool: "Outil",
    platform: "Plateforme",
    practice: "Pratique / méthode",
};

export interface TechnologyFilters {
    search?: string;
    category?: string;
    kind?: TechnologyKind | "";
}
