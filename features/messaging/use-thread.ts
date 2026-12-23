"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";

import type { QuestionInput } from "@/features/qa/types";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { editPages, flattenPages } from "@/lib/api/query-pages";

import { messagesQuery, messagingKeys, POLL } from "./queries";
import { askQuestion,
    deleteMessage, editMessage, getChanges, markConversationRead, sendMessage, setMessagePinned, toggleReaction,
} from "./services/messaging-service";
import { mergeMessages } from "./thread";
import type { ConversationDetail, Message, PendingMessage } from "./types";

const BEGINNING = "2000-01-01T00:00:00Z";
// Le curseur ne renvoie pas de total : `count` n'est là que pour réutiliser `flattenPages`.
const flatten = (pages: { results: Message[] }[] | undefined) => flattenPages(pages?.map((page) => ({ count: 0, results: page.results })));

/** Un fil de discussion : historique, actualisation, envois en attente et lecture. */
export function useThread(conversation: ConversationDetail) {
    const id = conversation.id;
    const queryClient = useQueryClient();
    const history = useInfiniteQuery(messagesQuery(id));
    const messages = useMemo(() => flatten(history.data?.pages), [history.data]);
    const [pending, setPending] = useState<PendingMessage[]>([]);

    const change = useCallback((edit: (thread: Message[], hasOlder: boolean) => Message[]) => {
        queryClient.setQueryData(messagesQuery(id).queryKey, (data) =>
            editPages<Message, NonNullable<typeof data>["pages"][number]>(
                (thread) => edit(thread, Boolean(data?.pages.at(-1)?.next)))(data));
    }, [queryClient, id]);

    const refreshAround = useCallback(() => {
        void queryClient.invalidateQueries({ queryKey: messagingKeys.lists() });
        void queryClient.invalidateQueries({ queryKey: messagingKeys.detail(id) });
    }, [queryClient, id]);

    // Repère de la dernière actualisation : toujours une heure du serveur, jamais celle de l'appareil.
    const since = useRef<string | null>(null);
    const poll = useQuery({
        queryKey: messagingKeys.changes(id),
        queryFn: async ({ signal }) => {
            const loaded = flatten(queryClient.getQueryData(messagesQuery(id).queryKey)?.pages);
            const update = await getChanges(id, since.current ?? loaded[0]?.created_at ?? BEGINNING, signal);
            since.current = update.now;
            if (update.truncated) await queryClient.invalidateQueries({ queryKey: messagingKeys.messages(id) });
            else change((thread, hasOlder) => mergeMessages(thread, update.messages, hasOlder));
            const known = new Set(loaded.map((message) => message.id));
            if (update.messages.some((message) => !message.is_mine && !known.has(message.id))) refreshAround();
            return update.now;
        },
        enabled: history.isSuccess && !history.isFetching,
        refetchInterval: (query) => (isApiError(query.state.error) && query.state.error.isNotFound ? false : POLL.thread),
        refetchOnWindowFocus: "always",
        staleTime: 0,
        gcTime: 0,
    });
    // Blocage ou conversation devenue inaccessible pendant qu'elle est ouverte.
    const lost = isApiError(poll.error) && poll.error.isNotFound;
    useEffect(() => {
        if (lost) refreshAround();
    }, [lost, refreshAround]);

    // Les envois partent l'un après l'autre : deux messages rapides arrivent dans l'ordre d'écriture.
    const queue = useRef<Promise<void>>(Promise.resolve());
    const deliver = useCallback((item: PendingMessage) => {
        queue.current = queue.current.then(async () => {
            try {
                const sent = await sendMessage(id, item.content, item.replyTo?.id ?? null, item.files);
                change((thread, hasOlder) => mergeMessages(thread, [sent], hasOlder));
                setPending((items) => items.filter((other) => other.key !== item.key));
            } catch (error) {
                setPending((items) => items.map((other) => (other.key === item.key ? { ...other, error: getErrorMessage(error) } : other)));
            }
            refreshAround();
        });
    }, [id, change, refreshAround]);

    const send = (content: string, replyTo: Message | null, files: File[]) => {
        const item: PendingMessage = { key: `${Date.now()}-${Math.random()}`, content, replyTo, files };
        setPending((items) => [...items, item]);
        deliver(item);
    };
    const retry = (item: PendingMessage) => {
        const again = { ...item, error: undefined };
        setPending((items) => items.map((other) => (other.key === item.key ? again : other)));
        deliver(again);
    };
    const discard = (key: string) => setPending((items) => items.filter((item) => item.key !== key));

    const edit = async (message: Message, content: string) => {
        const updated = await editMessage(message.id, content);
        change((thread, hasOlder) => mergeMessages(thread, [updated], hasOlder));
        refreshAround();
    };
    const remove = async (message: Message) => {
        await deleteMessage(message.id);
        change((thread, hasOlder) => mergeMessages(thread, [{ ...message, status: message.is_mine ? "deleted" : "removed", content: "", attachments: [], reactions: [], is_pinned: false }], hasOlder));
        refreshAround();
        void queryClient.invalidateQueries({ queryKey: messagingKeys.pins(id) });
    };
    const react = async (message: Message, emoji: string) => {
        const updated = await toggleReaction(message.id, emoji);
        change((thread, hasOlder) => mergeMessages(thread, [updated], hasOlder));
    };
    const ask = async (message: Message, data: QuestionInput) => {
        const updated = await askQuestion(message.id, data);
        change((thread, hasOlder) => mergeMessages(thread, [updated], hasOlder));
    };
    const pin = async (message: Message, pinned: boolean) => {
        const updated = await setMessagePinned(message.id, pinned);
        change((thread, hasOlder) => mergeMessages(thread, [updated], hasOlder));
        void queryClient.invalidateQueries({ queryKey: messagingKeys.pins(id) });
    };

    // Lu jusqu'au dernier message affiché, une seule fois par message.
    const lastRead = useRef<string | null>(null);
    const markRead = useCallback((message: Message) => {
        if (lastRead.current === message.id) return;
        lastRead.current = message.id;
        markConversationRead(id, message.id).then((unread) => {
            queryClient.setQueryData(messagingKeys.unread(), unread);
            void queryClient.invalidateQueries({ queryKey: messagingKeys.lists() });
        }, () => { lastRead.current = null; });
    }, [id, queryClient]);

    return { history, messages, pending, send, retry, discard, edit, remove, react, ask, pin, markRead };
}
