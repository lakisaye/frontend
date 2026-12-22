/**
 * Mise en forme des textes de partage (cartes de lien et feuille de partage native).
 * Sans dépendance au navigateur ni au serveur : utilisable des deux côtés.
 */

/** Nom affiché sur les cartes de lien (og:site_name). */
export const SITE_NAME = "Sangisa";

/** Supprime le Markdown léger et les espaces superflus : une carte de lien n'affiche que du texte brut. */
export function plainText(value: string | null | undefined): string {
    return (value ?? "")
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/[*_`>#~]+/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

/** Extrait d'au plus `max` caractères, coupé sur un mot, terminé par « … » s'il est tronqué. */
export function excerpt(value: string | null | undefined, max = 160): string {
    const text = plainText(value);
    if (text.length <= max) return text;
    const cut = text.slice(0, max - 1);
    const space = cut.lastIndexOf(" ");
    return `${(space > max * 0.4 ? cut.slice(0, space) : cut).replace(/[\s,;:.!?-]+$/, "")}…`;
}

/** Valeurs non vides jointes par « · » (ex. « CDI · Goma · Hybride »). */
export function joinParts(...parts: (string | null | undefined | false)[]): string {
    return parts.map((p) => (p || "").trim()).filter(Boolean).join(" · ");
}
