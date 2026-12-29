import type { Channel, ChannelLayout, CollectiveChannels } from "./types";

/** Liste à plat de l'organisation : un salon appartient au titre de catégorie qui le précède. */
export type LayoutItem =
    | { id: string; kind: "channel"; name: string; announcement: boolean }
    | { id: string; kind: "category"; name: string; isNew?: boolean };

export interface Section { id: string | null; name: string; channels: Channel[] }

/** Salons ouverts : sans catégorie d'abord, puis chaque catégorie avec les siens. Les salons archivés sont montrés à part. */
export function sectionsOf({ categories, channels }: Pick<CollectiveChannels, "categories" | "channels">): Section[] {
    return [{ id: null, name: "Salons" }, ...categories].map(({ id, name }) => ({ id, name, channels: channels.filter((channel) => !channel.is_archived && channel.category === id) }));
}

export function toItems(entry: Pick<CollectiveChannels, "categories" | "channels">): LayoutItem[] {
    return sectionsOf(entry).flatMap(({ id, name, channels }) => [
        ...(id ? [{ id, kind: "category" as const, name }] : []),
        ...channels.map((channel) => ({ id: channel.id, kind: "channel" as const, name: channel.name, announcement: channel.is_announcement })),
    ]);
}

/** Découpe à chaque titre ; le premier bloc, peut-être vide, est celui des salons sans catégorie. */
function blocksOf(items: LayoutItem[]): LayoutItem[][] {
    const blocks: LayoutItem[][] = [[]];
    for (const item of items) {
        if (item.kind === "category") blocks.push([item]);
        else blocks[blocks.length - 1].push(item);
    }
    return blocks;
}

/** Monte (-1) ou descend (1) d'un cran : un salon change de place, une catégorie emmène ses salons. `null` : impossible. */
export function moveItem(items: LayoutItem[], id: string, step: 1 | -1): LayoutItem[] | null {
    const swap = <T,>(list: T[], from: number, first: number) => {
        const to = from + step;
        if (to < first || to >= list.length) return null;
        const next = [...list];
        [next[from], next[to]] = [next[to], next[from]];
        return next;
    };
    const index = items.findIndex((item) => item.id === id);
    if (items[index]?.kind === "channel") return swap(items, index, 0);
    const blocks = blocksOf(items);
    return swap(blocks, blocks.findIndex((block) => block[0]?.id === id), 1)?.flat() ?? null;
}

/** Retire une catégorie ; ses salons rejoignent la fin de ceux du haut, sans catégorie. */
export function removeCategory(items: LayoutItem[], id: string): LayoutItem[] {
    const [top, ...blocks] = blocksOf(items);
    const removed = blocks.find((block) => block[0].id === id);
    return [...top, ...(removed?.slice(1) ?? []), ...blocks.filter((block) => block !== removed).flat()];
}

export function toLayout(items: LayoutItem[]): ChannelLayout {
    const [top, ...blocks] = blocksOf(items);
    return {
        channels: top.map((item) => item.id),
        categories: blocks.map(([title, ...channels]) => ({
            id: title.kind === "category" && title.isNew ? null : title.id, name: title.name.trim(), channels: channels.map((item) => item.id),
        })),
    };
}

/** Ce qui empêche d'enregistrer, ou `null`. */
export function layoutProblem(items: LayoutItem[]): string | null {
    const names = items.filter((item) => item.kind === "category").map((item) => item.name.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr"));
    if (names.includes("")) return "Donnez un nom à chaque catégorie.";
    return new Set(names).size < names.length ? "Deux catégories portent le même nom." : null;
}
