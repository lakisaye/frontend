import type { Api, ApiEvent, ApiInput } from "./types";

const quote = (name = "") => `« ${name} »`;

/** Seulement ce qui change : la correction d'un autre gestionnaire n'est pas écrasée. */
export function changesOf(api: Api, input: ApiInput): Partial<ApiInput> {
    const same = (key: string, value: unknown) => {
        const before = key === "technologies" ? api.technologies.map((t) => t.id).sort() : api[key as keyof Api];
        const after = key === "technologies" ? [...(value as string[])].sort() : value;
        return JSON.stringify(before) === JSON.stringify(after);
    };
    return Object.fromEntries(Object.entries(input).filter(([key, value]) => !same(key, value)));
}

/** Une ligne de l'historique, en toutes lettres. Un compte effacé n'a plus de nom. */
export function eventText({ kind, actor_name, changes, before, after }: ApiEvent): string {
    const actor = actor_name || "Un compte supprimé";
    switch (kind) {
        case "published":
            return `${actor} a publié l'API`;
        case "updated": {
            const others = changes.filter((change) => change !== "nom");
            const renamed = before && after ? `a renommé ${quote(before)} en ${quote(after)}` : "";
            return `${actor} ${[renamed, others.length > 0 ? `a modifié : ${others.join(", ")}` : ""].filter(Boolean).join(" et ")}`;
        }
        case "archived":
            return `${actor} a archivé l'API`;
        case "reopened":
            return `${actor} a rouvert l'API`;
        case "doc_added":
            return `${actor} a documenté ${after}`;
        case "doc_updated":
        case "plan_updated": {
            const what = before === after ? `a modifié ${quote(after)}` : `a changé ${quote(before)} en ${quote(after)}`;
            return `${actor} ${what} : ${changes.join(", ")}`;
        }
        case "doc_removed":
            return `${actor} a retiré ${before} de la documentation`;
        case "plan_added":
            return `${actor} a ajouté l'offre ${quote(after)}`;
        case "plan_removed":
            return `${actor} a retiré l'offre ${quote(before)}`;
        case "version":
            return `${actor} a annoncé la version ${after}`;
        default:
            return "Autre changement";
    }
}

const RECENT_DAYS = 30;

/** Adresse changée il y a peu : à signaler avant d'y envoyer une clé. */
export const addressMoved = ({ address_changed_at }: Pick<Api, "address_changed_at">, now = Date.now()): string | null =>
    address_changed_at && now - new Date(address_changed_at).getTime() < RECENT_DAYS * 86_400_000
        ? new Date(address_changed_at).toLocaleDateString("fr-FR", { dateStyle: "long" }) : null;
