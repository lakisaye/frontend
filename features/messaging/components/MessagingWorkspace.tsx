"use client";

import { useState, useSyncExternalStore } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { useConfirm } from "@/components/shared/ConfirmDialog";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { collectiveChannelsQuery, conversationQuery, messagingKeys } from "../queries";
import { deleteChannel, hideConversation, pinConversation, setChannelArchived } from "../services/messaging-service";
import type { CollectiveChannels, Conversation, ConversationDetail } from "../types";
import { ChannelDrawer } from "./ChannelDrawer";
import { ChannelList } from "./ChannelList";
import { CollectiveRail } from "./CollectiveRail";
import { ConversationList } from "./ConversationList";
import { CreateGroupDrawer } from "./GroupDialogs";
import { NewConversationDialog } from "./NewConversationDialog";
import { OrganizeDrawer } from "./OrganizeDrawer";
import { Thread, ThreadHeader, ThreadSkeleton } from "./Thread";

/**
 * Échanges (/echanges) : messages privés, petits groupes et salons de mes collectifs. L'adresse porte la
 * conversation ouverte (?c=<id>) ou le collectif choisi (?k=<slug>). Petit écran : la conversation en entier,
 * la barre et la liste dans un tiroir ouvert par le menu ; sans conversation ouverte, le tiroir s'affiche d'emblée.
 */
const NARROW = "(width < 64rem)"; // sous `lg`

function useNarrow() {
    return useSyncExternalStore((notify) => {
        const query = window.matchMedia(NARROW);
        query.addEventListener("change", notify);
        return () => query.removeEventListener("change", notify);
    }, () => window.matchMedia(NARROW).matches, () => false);
}

export function MessagingWorkspace() {
    const params = useSearchParams();
    const activeId = params.get("c");
    const confirm = useConfirm();
    const queryClient = useQueryClient();
    const [creating, setCreating] = useState<"message" | "group" | "channel" | "channel-edit" | "organize" | null>(null);
    const [category, setCategory] = useState<string | null>(null);
    // Brouillons gardés en passant d'une conversation à l'autre, jamais enregistrés sur l'appareil.
    const [drafts, setDrafts] = useState<Record<string, string>>({});
    // Tiroir du petit écran ; `null` : ouvert seulement s'il n'y a rien à lire.
    const [menu, setMenu] = useState<boolean | null>(null);
    const narrow = useNarrow();
    const detail = useQuery({ ...conversationQuery(activeId ?? ""), enabled: activeId !== null });

    const collectives = useQuery(collectiveChannelsQuery());
    const entries = collectives.data ?? [];
    const slug = activeId === null ? params.get("k")
        : entries.find((entry) => entry.channels.some((channel) => channel.id === activeId))?.collective.slug ?? detail.data?.channel?.collective.slug ?? null;
    const entry = entries.find((item) => item.collective.slug === slug);

    const go = (query: string) => window.history.pushState(null, "", `/echanges${query}`);
    const open = (id: string | null) => {
        setMenu(null);
        go(id ? `?c=${id}` : "");
    };
    const create = (what: "message" | "group" | "channel" | "organize") => {
        setMenu(false);
        setCreating(what);
    };
    const showCollective = ({ collective, channels }: CollectiveChannels) => {
        // À côté de la liste, le salon principal s'ouvre aussitôt ; dans le tiroir, on choisit d'abord un salon.
        const first = channels.find((channel) => channel.is_default) ?? channels[0];
        go(!narrow && first ? `?c=${first.id}` : `?k=${collective.slug}`);
    };
    const removeChannel = async (channel: ConversationDetail) => {
        const ok = await confirm({
            title: `Supprimer le salon « ${channel.name} » ?`, description: "Personne d'autre n'y a écrit. Le salon et vos messages seront effacés. Cette action est définitive.",
            confirmLabel: "Supprimer", destructive: true,
        });
        if (!ok || !await run(() => deleteChannel(channel.id))) return;
        toast.add({ title: "Salon supprimé", type: "success" });
        setMenu(null);
        go(slug ? `?k=${slug}` : "");
        await queryClient.invalidateQueries({ queryKey: messagingKeys.lists() });
    };

    const archiveChannel = async (channel: ConversationDetail) => {
        const archived = !channel.channel?.is_archived;
        const ok = !archived || await confirm({
            title: `Archiver le salon « ${channel.name} » ?`, description: "Plus personne n'y écrira. Ses messages restent lisibles par les membres, et vous pourrez le rouvrir.", confirmLabel: "Archiver",
        });
        if (!ok || !await run(async () => queryClient.setQueryData(messagingKeys.detail(channel.id), await setChannelArchived(channel.id, archived)))) return;
        toast.add({ title: archived ? "Salon archivé" : "Salon rouvert", type: "success" });
    };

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

    const sidebar = (
        <>
            <CollectiveRail entries={entries} activeSlug={slug} onHome={() => go("")} onSelect={showCollective} />
            <div className="flex h-full min-w-0 flex-1 flex-col lg:w-72 lg:flex-none">
                {entry ? <ChannelList entry={entry} activeId={activeId} onSelect={open} onNew={(id) => { setCategory(id); create("channel"); }} onOrganize={() => create("organize")} /> : (
                    <ConversationList activeId={activeId} onSelect={open} onNew={() => create("message")} onNewGroup={() => create("group")} onPin={(c) => void pin(c)} onHide={(c) => void hide(c)} />
                )}
            </div>
        </>
    );
    const openMenu = () => setMenu(true);

    return (
        <div className="flex h-[calc(100dvh-4rem-1px-var(--mobile-nav-h,0px))] w-full overflow-hidden bg-white text-slate-900">
            <div className="hidden h-full shrink-0 lg:flex">{sidebar}</div>
            <Sheet open={narrow && (menu ?? !activeId)} onOpenChange={(next) => setMenu(next)}>
                <SheetContent side="left" showCloseButton={false} className="flex-row gap-0 data-[side=left]:w-[min(23rem,calc(100%-3.5rem))]">
                    <SheetTitle className="sr-only">Conversations et salons</SheetTitle>
                    {sidebar}
                    <SheetClose className="sr-only">Fermer</SheetClose>
                </SheetContent>
            </Sheet>
            <main className="relative flex h-full min-w-0 flex-1">
                {!activeId ? (
                    <section className="flex min-w-0 flex-1 flex-col">
                        <div className="lg:hidden"><ThreadHeader onMenu={openMenu}><span className="truncate font-display text-sm font-bold text-slate-900">{entry?.collective.name ?? "Messages privés"}</span></ThreadHeader></div>
                        {!slug ? (
                            <Notice title="Vos messages privés" text="Choisissez une conversation, ou écrivez à un membre.">
                                <button type="button" onClick={() => create("message")} className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Nouveau message</button>
                            </Notice>
                        ) : collectives.isPending ? null
                            : entry ? <Notice title={entry.collective.name} text="Choisissez un salon pour lire et écrire." />
                            : <Notice title="Collectif indisponible" text="Il n'existe pas, ou vous n'en êtes pas membre." />}
                    </section>
                ) : detail.data && !gone ? (
                    <Thread key={activeId} conversation={detail.data} draft={drafts[activeId] ?? ""}
                        onDraft={(text) => setDrafts((all) => ({ ...all, [activeId]: text }))}
                        onMenu={openMenu} onLeave={() => open(null)} onEditChannel={() => setCreating("channel-edit")} onArchiveChannel={() => void archiveChannel(detail.data)} onDeleteChannel={() => void removeChannel(detail.data)} onPin={(c) => void pin(c)} onHide={(c) => void hide(c)} />
                ) : (
                    <section className="flex min-w-0 flex-1 flex-col">
                        <ThreadHeader onMenu={openMenu} />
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
            <ChannelDrawer slug={slug ?? ""} categories={entry?.categories ?? []} category={category} open={creating === "channel"} onClose={() => setCreating(null)} onSaved={(id) => { setCreating(null); open(id); }} />
            {detail.data?.channel && (
                <ChannelDrawer slug={detail.data.channel.collective.slug} categories={entry?.categories ?? []} channel={detail.data} open={creating === "channel-edit"} onClose={() => setCreating(null)} onSaved={() => setCreating(null)} />
            )}
            {entry?.can_manage && <OrganizeDrawer entry={entry} open={creating === "organize"} onClose={() => setCreating(null)} />}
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
