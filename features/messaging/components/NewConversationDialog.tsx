"use client";

import { useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, useComboboxAnchor } from "@/components/ui/combobox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { InputGroupAddon } from "@/components/ui/input-group";
import { toast } from "@/components/ui/toast";
import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";
import { membersQuery } from "@/features/social/queries";
import type { Member } from "@/features/social/types";
import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";

import { startConversation } from "../services/messaging-service";

/** Attend une courte pause dans la frappe avant de chercher. */
export function useSettled(value: string, delay = 300) {
    const [settled, setSettled] = useState(value);
    useEffect(() => {
        const timer = window.setTimeout(() => setSettled(value), delay);
        return () => window.clearTimeout(timer);
    }, [value, delay]);
    return settled;
}

/** Choisir un membre à qui écrire : aucune suggestion avant la saisie. */
export function NewConversationDialog({ onClose, onOpen }: { onClose: () => void; onOpen: (id: string) => void }) {
    const { user } = useSession();
    const [search, setSearch] = useState("");
    const [listOpen, setListOpen] = useState(false);
    const [opening, setOpening] = useState(false);
    const anchor = useComboboxAnchor();
    const wanted = search.trim();
    const settled = useSettled(wanted);
    const query = useInfiniteQuery({ ...membersQuery({ search: settled }), enabled: settled !== "" });
    // Pendant la frappe, pas d'anciens résultats : Entrée choisirait la mauvaise personne.
    const searching = settled !== wanted || query.isPending;
    const members: Member[] = searching || !wanted ? [] : flattenPages(query.data?.pages).filter((member) => member.username !== user?.username);
    const notice = searching ? "Recherche…" : query.isError ? getErrorMessage(query.error)
        : members.length === 0 ? "Aucun membre trouvé." : query.hasNextPage ? "Précisez la recherche pour voir d'autres membres." : null;

    const start = async (username: string) => {
        setOpening(true);
        try {
            onOpen((await startConversation(username)).id);
        } catch (error) {
            toast.add({ title: "Conversation impossible", description: getErrorMessage(error), type: "error" });
            setOpening(false);
        }
    };

    return (
        <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Nouveau message</DialogTitle>
                    <DialogDescription>Écrivez un nom, un @pseudo ou un métier pour trouver un membre.</DialogDescription>
                </DialogHeader>
                <Combobox<Member> items={members} filter={null} value={null} disabled={opening}
                    open={listOpen && wanted !== "" && !opening} onOpenChange={setListOpen} inputValue={search}
                    onInputValueChange={(value, { reason }) => { if (reason !== "item-press") setSearch(value); }}
                    onValueChange={(member) => { if (member) void start(member.username); }}
                    itemToStringLabel={(member) => member.display_name} isItemEqualToValue={(a, b) => a.id === b.id}>
                    <div ref={anchor}>
                        <ComboboxInput showTrigger={false} maxLength={80} placeholder="Nom, @pseudo ou métier" aria-label="Rechercher un membre"
                            disabled={opening} className="h-10 w-full">
                            <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
                        </ComboboxInput>
                    </div>
                    <ComboboxContent anchor={anchor}>
                        <ComboboxList>
                            {(member: Member) => (
                                <ComboboxItem key={member.id} value={member} className="gap-2.5 py-2 pr-2.5">
                                    <ProfileAvatar name={member.display_name} src={member.avatar} size="sm" />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold text-slate-900">{member.display_name}</span>
                                        <span className="block truncate text-xs text-slate-500">{member.headline || `@${member.username}`}</span>
                                    </span>
                                </ComboboxItem>
                            )}
                        </ComboboxList>
                        {notice && <p role="status" className="px-3 py-2.5 text-center text-xs text-slate-500">{notice}</p>}
                    </ComboboxContent>
                </Combobox>
                {opening && <p role="status" className="text-xs text-slate-500">Ouverture de la conversation…</p>}
            </DialogContent>
        </Dialog>
    );
}
