import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { updateCachedLists } from "./query-cache";

type Item = { id: string; score: number };

/** Serveur factice : le score courant, et des réponses retenues jusqu'à `release`. */
function fakeServer() {
    let score = 0;
    const held: Array<() => void> = [];
    return {
        vote: () => { score += 1; return score; },
        list: () => {
            const snapshot = score; // la lecture voit l'état du serveur au moment où elle part
            return new Promise<Item[]>((resolve) => held.push(() => resolve([{ id: "q", score: snapshot }])));
        },
        release: async () => { while (held.length) held.shift()!(); await new Promise((r) => setTimeout(r, 0)); },
    };
}

describe("updateCachedLists", () => {
    it("met à jour toutes les listes de la famille, pas les autres", () => {
        const client = new QueryClient();
        client.setQueryData<Item[]>(["qa", "questions", { search: "" }], [{ id: "q", score: 0 }]);
        client.setQueryData<Item[]>(["qa", "questions", { search: "drf" }], [{ id: "q", score: 0 }]);
        client.setQueryData<Item[]>(["qa", "stats"], [{ id: "q", score: 0 }]);

        updateCachedLists<Item[]>(client, ["qa", "questions"], (list) => list.map((i) => ({ ...i, score: 1 })));

        expect(client.getQueryData<Item[]>(["qa", "questions", { search: "" }])?.[0].score).toBe(1);
        expect(client.getQueryData<Item[]>(["qa", "questions", { search: "drf" }])?.[0].score).toBe(1);
        expect(client.getQueryData<Item[]>(["qa", "stats"])?.[0].score).toBe(0);
    });

    it("une lecture partie avant le vote ne réaffiche pas l'ancien score", async () => {
        const client = new QueryClient();
        const server = fakeServer();
        const key = ["qa", "questions", { search: "drf" }];
        // La recherche est affichée (observateur actif) et sa lecture part avant le vote.
        const observer = new QueryObserver<Item[]>(client, { queryKey: key, queryFn: server.list });
        const unsubscribe = observer.subscribe(() => {});

        const score = server.vote();
        updateCachedLists<Item[]>(client, ["qa", "questions"], (list) => list.map((i) => ({ ...i, score })));
        await server.release();
        await server.release();

        expect(client.getQueryData<Item[]>(key)?.[0].score).toBe(1);
        unsubscribe();
    });
});
