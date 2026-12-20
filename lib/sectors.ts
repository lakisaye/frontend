import type { Schemas } from "@/lib/api/types";

export type Sector = Schemas["SectorEnum"];

/**
 * Secteurs d'activité (organisations, projets, onboarding) : même liste et même ordre que
 * `common/sectors.py` côté serveur (alphabétique, « Autre » en dernier).
 */
export const SECTORS: { value: Sector; label: string }[] = [
    { value: "agriculture", label: "Agriculture & agroalimentaire" },
    { value: "construction", label: "BTP & immobilier" },
    { value: "commerce", label: "Commerce & distribution" },
    { value: "legal", label: "Conseil & services juridiques" },
    { value: "culture", label: "Culture, sport & loisirs" },
    { value: "education", label: "Éducation & formation" },
    { value: "energy", label: "Énergie" },
    { value: "environment", label: "Environnement & eau" },
    { value: "finance", label: "Finance & assurance" },
    { value: "industry", label: "Industrie & fabrication" },
    { value: "media", label: "Médias & communication" },
    { value: "mining", label: "Mines & industries extractives" },
    { value: "tech", label: "Numérique & services" },
    { value: "research", label: "Recherche & innovation" },
    { value: "hr", label: "Ressources humaines & emploi" },
    { value: "health", label: "Santé" },
    { value: "public", label: "Secteur public & ONG" },
    { value: "security", label: "Sécurité & défense" },
    { value: "telecom", label: "Télécommunications" },
    { value: "tourism", label: "Tourisme & hôtellerie" },
    { value: "logistics", label: "Transport & logistique" },
    { value: "other", label: "Autre" },
];
