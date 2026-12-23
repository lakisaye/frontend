import { describe, expect, it } from "vitest";

import { dayLabel, followsPrevious, mentionAt, mergeMessages, splitLinks, splitMentions } from "./thread";
import type { Message } from "./types";

const message = (id: string, minute: number, extra: Partial<Message> = {}) => ({
    id, content: id, kind: "text", status: "active", attachments: [], reactions: [], is_mine: false, edited_at: null, reply_to: null, author: { id: "ada" },
    created_at: new Date(2026, 11, 22, 10, minute).toISOString(), ...extra,
}) as Message;
const ids = (thread: Message[]) => thread.map((m) => m.id);

describe("mergeMessages", () => {
    const thread = [message("c", 3), message("b", 2)];

    it("ajoute les nouveaux en tête et remplace les modifiés, sans doublon", () => {
        const merged = mergeMessages(thread, [message("b", 2, { content: "corrigé" }), message("d", 4), message("e", 5)], true);
        expect(ids(merged)).toEqual(["e", "d", "c", "b"]);
        expect(merged[3].content).toBe("corrigé");
    });

    it("ignore un vieux message pas encore chargé, sauf si tout l'historique est là", () => {
        expect(ids(mergeMessages(thread, [message("a", 1)], true))).toEqual(["c", "b"]);
        expect(ids(mergeMessages(thread, [message("a", 1)], false))).toEqual(["c", "b", "a"]);
    });

    it("remplit un fil vide et ne change rien sans nouveauté", () => {
        expect(ids(mergeMessages([], [message("a", 1), message("b", 2)], false))).toEqual(["b", "a"]);
        expect(mergeMessages(thread, [], true)).toBe(thread);
    });
});

it("met à jour les citations d'un message modifié ou supprimé", () => {
    const quoted = { id: "a", status: "active", excerpt: "a" } as Message["reply_to"];
    const thread = [message("b", 2, { reply_to: quoted }), message("a", 1)];
    expect(mergeMessages(thread, [message("a", 1, { content: "un\n  deux" })], false)[0].reply_to).toMatchObject({ status: "active", excerpt: "un deux" });
    const [reply, original] = mergeMessages(thread, [message("a", 1, { status: "deleted", content: "" })], false);
    expect(original).toMatchObject({ status: "deleted", content: "" });
    expect(reply.reply_to).toMatchObject({ status: "deleted", excerpt: "" });
});

it("regroupe les messages rapprochés d'un même auteur", () => {
    const first = message("a", 1);
    expect(followsPrevious(message("b", 3), first)).toBe(true);
    expect(followsPrevious(message("b", 9), first)).toBe(false);
    expect(followsPrevious(message("b", 2, { author: { id: "bob" } as Message["author"] }), first)).toBe(false);
    expect(followsPrevious(first, undefined)).toBe(false);
    expect(followsPrevious(message("b", 2), message("a", 1, { kind: "event" }))).toBe(false);
});

it("nomme les jours", () => {
    const now = new Date(2026, 0, 1, 9);
    expect(dayLabel(new Date(2026, 0, 1, 1).toISOString(), now)).toBe("Aujourd'hui");
    expect(dayLabel(new Date(2025, 11, 31, 23).toISOString(), now)).toBe("Hier");
    expect(dayLabel(new Date(2025, 11, 25).toISOString(), now)).toBe("jeudi 25 décembre 2025");
});

it("repère les liens sans la ponctuation, et seulement http(s)", () => {
    expect(splitLinks("Voir https://a.dev/x?y=1. Merci")).toEqual([
        { text: "Voir " }, { text: "https://a.dev/x?y=1", href: "https://a.dev/x?y=1" }, { text: "." }, { text: " Merci" },
    ]);
    expect(splitLinks("javascript:alert(1)")).toEqual([{ text: "javascript:alert(1)" }]);
});

it("reconnaît une mention en cours de saisie", () => {
    expect(mentionAt("Salut @ad", 9)).toEqual({ start: 6, search: "ad" });
    expect(mentionAt("@Élo", 4)).toEqual({ start: 0, search: "Élo" });
    expect(mentionAt("Salut @ad et toi", 9)).toEqual({ start: 6, search: "ad" });
    for (const text of ["@", "moi@site", "a @b c", "rien"]) expect(mentionAt(text, text.length)).toBeNull();
});

it("ne relie que les membres réellement mentionnés", () => {
    expect(splitMentions("Merci @Ada. et @bob, @inconnu", ["ada", "bob"])).toEqual([
        { text: "Merci " }, { text: "@Ada", username: "ada" }, { text: ". et " }, { text: "@bob", username: "bob" }, { text: ", @inconnu" },
    ]);
    expect(splitMentions("moi@ada", ["ada"])).toEqual([{ text: "moi@ada" }]);
    expect(splitMentions("@ada", [])).toEqual([{ text: "@ada" }]);
});
