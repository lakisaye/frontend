import type { Collective, CollectiveEvent, CollectiveInput } from "./types";

const quote = (name = "") => `« ${name} »`;

/** Seulement ce qui change : le travail d'un autre administrateur sur un autre champ n'est pas écrasé. */
export function changesOf(collective: Collective, input: CollectiveInput): Partial<CollectiveInput> {
    const same = (key: string, value: unknown) => {
        if (key !== "technologies") return JSON.stringify(collective[key as keyof Collective]) === JSON.stringify(value);
        const before = collective.technologies.map((technology) => technology.id).sort();
        return JSON.stringify(before) === JSON.stringify([...(value as string[])].sort());
    };
    return Object.fromEntries(Object.entries(input).filter(([key, value]) => !same(key, value)));
}

/** Une ligne de l'historique, en toutes lettres. Un compte effacé n'a plus de nom. */
export function eventText({ kind, actor_name, member_name, changes, before, after }: CollectiveEvent): string {
    const actor = actor_name || "Un compte supprimé";
    const member = member_name || "un compte supprimé";
    switch (kind) {
        case "updated": {
            const others = changes.filter((change) => change !== "nom");
            const renamed = before && after ? `a renommé ${quote(before)} en ${quote(after)}` : "";
            return `${actor} ${[renamed, others.length > 0 ? `a modifié : ${others.join(", ")}` : ""].filter(Boolean).join(" et ")}`;
        }
        case "access":
            return `${actor} a changé l'adhésion : ${before} → ${after}`;
        case "joined":
            return !actor_name || actor_name === member_name ? `${member_name || "Un compte supprimé"} a rejoint le collectif` : `${actor} a accepté ${member}`;
        case "removed":
            return `${actor} a retiré ${member} du collectif`;
        case "left":
            return `${actor} a quitté le collectif`;
        case "role":
            return `${actor} a changé le rôle de ${member} : ${before} → ${after}`;
        case "offered":
            return `${actor} a proposé le collectif à ${member}`;
        case "withdrawn":
            return `${actor} a repris sa proposition à ${member}`;
        case "declined":
            return `${actor} n'a pas repris le collectif`;
        case "transferred":
            return actor_name ? `${actor} a transmis le collectif à ${member}` : `Collectif transmis à ${member} : le compte qui l'avait est supprimé`;
        case "archived":
            return `${actor} a archivé le collectif`;
        case "reopened":
            return `${actor} a rouvert le collectif`;
        case "ch_created":
            return `${actor} a créé le salon ${quote(after)}`;
        case "ch_updated": {
            const others = changes.filter((change) => change !== "nom");
            const renamed = before !== after ? `a renommé le salon ${quote(before)} en ${quote(after)}` : "";
            const edited = others.length > 0 ? `a modifié ${renamed ? "" : `le salon ${quote(after)} `}: ${others.join(", ")}` : "";
            return `${actor} ${[renamed, edited].filter(Boolean).join(" et ")}`;
        }
        case "ch_archived":
            return `${actor} a archivé le salon ${quote(after)}`;
        case "ch_reopened":
            return `${actor} a rouvert le salon ${quote(after)}`;
        case "ch_deleted":
            return `${actor} a supprimé le salon ${quote(before)}`;
        case "ch_arranged":
            return `${actor} a rangé les salons`;
        default:
            return "Autre changement";
    }
}
