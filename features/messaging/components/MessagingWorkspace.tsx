"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { toast } from "@/components/ui/toast";
import { badgeLabel } from "@/features/notifications/constants";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { conversationQuery, messagingKeys, unreadQuery } from "../queries";
import { hideConversation, pinConversation } from "../services/messaging-service";
import type { Conversation } from "../types";
import { ConversationList } from "./ConversationList";
import { CreateGroupDrawer } from "./GroupDialogs";
import { NewConversationDialog } from "./NewConversationDialog";
import { Thread, ThreadHeader, ThreadSkeleton } from "./Thread";

/**
 * Échanges (/echanges, ?c=<conversation>) : messages privés et petits groupes. Petit écran : la liste, puis la conversation.
 * Les salons des collectifs prendront place dans la barre de gauche.
 */
export function MessagingWorkspace() {
    const activeId = useSearchParams().get("c");
    const queryClient = useQueryClient();
    const [creating, setCreating] = useState<"message" | "group" | null>(null);
    // Brouillons gardés en passant d'une conversation à l'autre, jamais enregistrés sur l'appareil.
    const [drafts, setDrafts] = useState<Record<string, string>>({});
    const detail = useQuery({ ...conversationQuery(activeId ?? ""), enabled: activeId !== null });

    // L'adresse porte la conversation ouverte : lien direct et bouton « retour » du navigateur.
    const open = (id: string | null) => window.history.pushState(null, "", id ? `/echanges?c=${id}` : "/echanges");

    const run = async (action: () => Promise<unknown>) => {
        try {
            await action();
        } catch (error) {
            toast.add({ title: "Action impossible", description: getErrorMessage(error), type: "error" });
            return false;
        }
        void queryClient.invalidateQueries({ queryKey: messagingKeys.lists() });
        void queryClient.invalidateQueries({ queryKey: messagingKeys.unread() });
        return true;
    };
    const pin = async (conversation: Conversation) => {
        if (await run(() => pinConversation(conversation.id, !conversation.is_pinned)))
            void queryClient.invalidateQueries({ queryKey: messagingKeys.detail(conversation.id) });
    };
    const hide = async (conversation: Conversation) => {
        if (!await run(() => hideConversation(conversation.id))) return;
        toast.add({ title: "Conversation retirée", description: "Elle reviendra au prochain message.", type: "success" });
        if (conversation.id === activeId) open(null);
    };

    const gone = isApiError(detail.error) && detail.error.isNotFound;

    return (
        <div className="flex h-[calc(100dvh-4rem-1px-var(--mobile-nav-h,0px))] w-full overflow-hidden bg-white text-slate-900">
            <Rail onHome={() => open(null)} />
            <ConversationList activeId={activeId} onSelect={open} onNew={() => setCreating("message")} onNewGroup={() => setCreating("group")} onPin={(c) => void pin(c)} onHide={(c) => void hide(c)}
                className={`w-full md:flex md:w-72 ${activeId ? "hidden" : "flex"}`} />
            <main className={`h-full min-w-0 flex-1 md:flex ${activeId ? "flex" : "hidden"}`}>
                {!activeId ? (
                    <Notice title="Vos messages privés" text="Choisissez une conversation, ou écrivez à un membre.">
                        <button type="button" onClick={() => setCreating("message")} className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Nouveau message</button>
                    </Notice>
                ) : detail.data && !gone ? (
                    <Thread key={activeId} conversation={detail.data} draft={drafts[activeId] ?? ""}
                        onDraft={(text) => setDrafts((all) => ({ ...all, [activeId]: text }))}
                        onBack={() => open(null)} onPin={(c) => void pin(c)} onHide={(c) => void hide(c)} />
                ) : (
                    <section className="flex min-w-0 flex-1 flex-col">
                        <ThreadHeader onBack={() => open(null)} />
                        {gone ? <Notice title="Conversation indisponible" text="Elle n'existe pas, ou vous n'y avez plus accès." />
                            : detail.isError ? (
                                <Notice title="Chargement impossible" text={getErrorMessage(detail.error)}>
                                    <button type="button" onClick={() => void detail.refetch()} className="mt-3 text-sm font-semibold text-blue-700 hover:underline">Réessayer</button>
                                </Notice>
                            ) : <div className="p-4"><ThreadSkeleton /></div>}
                    </section>
                )}
            </main>
            {creating === "message" && <NewConversationDialog onClose={() => setCreating(null)} onOpen={(id) => { setCreating(null); open(id); }} />}
            <CreateGroupDrawer open={creating === "group"} onClose={() => setCreating(null)} onOpen={(id) => { setCreating(null); open(id); }} />
        </div>
    );
}

function Notice({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
    return (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><MessageCircle className="size-6" aria-hidden="true" /></span>
            <h1 className="mt-4 font-display text-lg font-bold text-slate-900">{title}</h1>
            <p className="mt-1 max-w-sm text-sm text-slate-600">{text}</p>
            {children}
        </div>
    );
}

/** Barre de gauche (grand écran) : les messages privés ; les collectifs viendront dessous. */
function Rail({ onHome }: { onHome: () => void }) {
    const unread = useQuery(unreadQuery()).data?.messages ?? 0;
    return (
        <nav aria-label="Navigation des échanges" className="hidden h-full w-[72px] shrink-0 flex-col items-center border-r border-slate-200 bg-slate-100 py-3 lg:flex">
            <button type="button" onClick={onHome} title="Messages privés" aria-label="Messages privés" aria-current="true"
                className="relative flex size-12 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                <MessageCircle className="size-5" aria-hidden="true" />
                {unread > 0 && (
                    <span className="absolute -right-1 -bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white tabular-nums ring-2 ring-slate-100">{badgeLabel(unread)}</span>
                )}
            </button>
        </nav>
    );
}
