import type { Message } from "./types";

const time = (message: Message) => Date.parse(message.created_at);

/**
 * Intègre à un fil (du plus récent au plus ancien) les messages reçus par l'actualisation :
 * remplace ceux déjà affichés, ajoute les nouveaux. Un message plus ancien que la partie
 * chargée est ignoré tant qu'il reste des pages (`hasOlder`) : il viendra avec elles.
 */
export function mergeMessages(thread: Message[], incoming: readonly Message[], hasOlder: boolean): Message[] {
    if (incoming.length === 0) return thread;
    const updates = new Map(incoming.map((message) => [message.id, message]));
    const known = new Set(thread.map((message) => message.id));
    const merged = thread.map((message) => withQuote(updates.get(message.id) ?? message, updates));
    const oldest = thread.at(-1);
    const added = incoming.filter((message) => !known.has(message.id) && (!hasOlder || !oldest || time(message) >= time(oldest)));
    return added.length === 0 ? merged : [...added.reverse(), ...merged].sort((a, b) => time(b) - time(a));
}

/** Même aperçu que le serveur : une ligne, 160 caractères ; rien si le message n'est plus lisible. */
function excerptOf(message: Message): string {
    if (message.status !== "active") return "";
    const files = message.attachments;
    if (!message.content && files.length > 0) return files.length > 1 ? `${files.length} fichiers joints` : `Fichier joint : ${files[0].name}`;
    const text = message.content.split(/\s+/).filter(Boolean).join(" ");
    return text.length <= 160 ? text : `${text.slice(0, 159).trimEnd()}…`;
}

/** La citation suit le message cité : corrigée s'il est modifié, vidée s'il est supprimé. */
function withQuote(message: Message, updates: ReadonlyMap<string, Message>): Message {
    const quoted = message.reply_to;
    const source = quoted && updates.get(quoted.id);
    if (!source) return message;
    return { ...message, reply_to: { ...quoted, status: source.status, excerpt: excerptOf(source) } };
}

const GROUP_WINDOW = 5 * 60_000;

/** Même auteur à moins de 5 minutes, même jour : on ne répète ni la photo ni le nom. */
export function followsPrevious(message: Message, previous: Message | undefined): boolean {
    return Boolean(previous) && message.kind === "text" && previous!.kind === "text" && previous!.author.id === message.author.id && !message.reply_to
        && time(message) - time(previous!) < GROUP_WINDOW && sameDay(message.created_at, previous!.created_at);
}

export function sameDay(a: string | Date, b: string | Date): boolean {
    return new Date(a).toDateString() === new Date(b).toDateString();
}

/** « Aujourd'hui », « Hier », sinon la date. */
export function dayLabel(iso: string, now: Date = new Date()): string {
    const date = new Date(iso);
    if (sameDay(date, now)) return "Aujourd'hui";
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (sameDay(date, yesterday)) return "Hier";
    return date.toLocaleDateString("fr-FR", {
        weekday: "long", day: "numeric", month: "long", year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
    });
}

export function clock(iso: string): string {
    return new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

/** Repère court dans la liste : l'heure aujourd'hui, « Hier », sinon le jour et le mois. */
export function shortDate(iso: string, now: Date = new Date()): string {
    const label = dayLabel(iso, now);
    if (label === "Aujourd'hui") return clock(iso);
    if (label === "Hier") return label;
    return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

/** Mention en cours de saisie juste avant le curseur : « @ » suivi d'au moins une lettre. */
export function mentionAt(text: string, caret: number): { start: number; search: string } | null {
    const search = text.slice(0, caret).match(/(?<![\p{L}\d_@.])@([\p{L}\d_.-]{1,30})$/u)?.[1];
    return search ? { start: caret - search.length - 1, search } : null;
}

/** Repère les @membres réellement mentionnés (`names`, confirmés par le serveur). */
export function splitMentions(text: string, names: readonly string[]): { text: string; username?: string }[] {
    const known = new Map(names.map((name) => [name.toLowerCase(), name]));
    const parts: { text: string; username?: string }[] = [];
    let from = 0;
    for (const match of known.size ? text.matchAll(/(?<![\w@.])@([A-Za-z0-9_][\w.-]*)/g) : []) {
        const name = match[1].replace(/[.-]+$/, "");
        const username = known.get(name.toLowerCase());
        if (!username) continue;
        if (match.index > from) parts.push({ text: text.slice(from, match.index) });
        from = match.index + 1 + name.length;
        parts.push({ text: text.slice(match.index, from), username });
    }
    return from < text.length ? [...parts, { text: text.slice(from) }] : parts;
}

/** Découpe un texte en morceaux simples et en liens http(s), sans avaler la ponctuation finale. */
export function splitLinks(text: string): { text: string; href?: string }[] {
    return text.split(/(https?:\/\/[^\s<>"]+)/g).flatMap((part, i) => {
        if (i % 2 === 0) return part ? [{ text: part }] : [];
        const tail = part.match(/[.,;:!?)\]}'»]+$/)?.[0] ?? "";
        const href = part.slice(0, part.length - tail.length);
        return URL.canParse(href) ? [{ text: href, href }, ...(tail ? [{ text: tail }] : [])] : [{ text: part }];
    });
}
