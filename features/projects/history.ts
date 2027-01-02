import type { Project, ProjectEvent, ProjectInput } from "./types";

const quote = (name = "") => `« ${name} »`;

/** Seulement ce qui change : le travail d'un co-équipier sur un autre champ n'est pas écrasé. */
export function changesOf(project: Project, input: ProjectInput): Partial<ProjectInput> {
    const same = (key: string, value: unknown) => {
        const before = key === "technologies" ? project.technologies.map((t) => t.id).sort() : project[key as keyof Project];
        const after = key === "technologies" ? [...(value as string[])].sort() : value;
        return JSON.stringify(before) === JSON.stringify(after);
    };
    return Object.fromEntries(Object.entries(input).filter(([key, value]) => !same(key, value)));
}

/** Une ligne de l'historique, en toutes lettres. Un compte effacé n'a plus de nom. */
export function eventText({ kind, actor_name, member_name, changes, before, after }: ProjectEvent): string {
    const actor = actor_name || "Un compte supprimé";
    const member = member_name || "un compte supprimé";
    switch (kind) {
        case "updated": {
            const others = changes.filter((change) => change !== "nom");
            const renamed = before && after ? `a renommé ${quote(before)} en ${quote(after)}` : "";
            return `${actor} ${[renamed, others.length > 0 ? `a modifié : ${others.join(", ")}` : ""].filter(Boolean).join(" et ")}`;
        }
        case "joined":
            return `${actor} a rejoint l'équipe`;
        case "removed":
            return `${actor} a retiré ${member} de l'équipe`;
        case "left":
            return `${actor} a quitté l'équipe`;
        case "link_added":
            return `${actor} a ajouté le lien de test ${quote(after)}`;
        case "link_removed":
            return `${actor} a retiré le lien de test ${quote(after)}`;
        case "shot_added":
            return `${actor} a ajouté l'aperçu ${quote(after)}`;
        case "shot_removed":
            return `${actor} a retiré l'aperçu ${quote(after)}`;
        case "api_linked":
            return `${actor} a associé ${after ? `l'API ${quote(after)}` : "une API privée"}`;
        case "api_unlinked":
            return `${actor} a retiré ${after ? `l'API ${quote(after)}` : "une API privée"}`;
        case "offered":
            return `${actor} a proposé le projet à ${member}`;
        case "withdrawn":
            return `${actor} a repris sa proposition à ${member}`;
        case "declined":
            return `${actor} n'a pas repris le projet`;
        case "transferred":
            return actor_name ? `${actor} a transmis le projet à ${member}` : `Projet transmis à ${member} : le compte de son auteur est supprimé`;
        case "archived":
            return `${actor} a archivé le projet`;
        case "reopened":
            return `${actor} a rouvert le projet`;
        default:
            return "Autre changement";
    }
}
