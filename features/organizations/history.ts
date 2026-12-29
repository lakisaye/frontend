import type { OrganizationEvent } from "./types";

const quote = (name: string) => `« ${name} »`;

/** Une ligne de l'historique, en toutes lettres. Un compte effacé n'a plus de nom. */
export function eventText({ kind, actor_name, member_name, changes, before, after }: OrganizationEvent): string {
    const actor = actor_name || "Un compte supprimé";
    const member = member_name || "un compte supprimé";
    switch (kind) {
        case "updated": {
            const others = changes.filter((change) => change !== "nom");
            const renamed = before && after ? `a renommé ${quote(before)} en ${quote(after)}` : "";
            return `${actor} ${[renamed, others.length > 0 ? `a modifié : ${others.join(", ")}` : ""].filter(Boolean).join(" et ")}`;
        }
        case "joined":
            return `${actor} a fait entrer ${member} (${after.toLowerCase()})`;
        case "role":
            return actor_name
                ? `${actor} a changé le rôle de ${member} : ${before.toLowerCase()} → ${after.toLowerCase()}`
                : `Nouveau rôle pour ${member} : ${before.toLowerCase()} → ${after.toLowerCase()}`;
        case "removed":
            return `${actor} a retiré ${member} (${before.toLowerCase()})`;
        case "left":
            return `${member_name || "Un compte supprimé"} a quitté l'organisation (${before.toLowerCase()})`;
        case "closed":
            return actor_name ? `${actor} a fermé l'organisation` : "Organisation fermée au départ de son dernier membre";
        case "reopened":
            return `${actor} a rouvert l'organisation`;
        default:
            return "Autre changement";
    }
}
