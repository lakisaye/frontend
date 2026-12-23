"use client";

import { useState } from "react";
import { keepPreviousData, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Check, LogOut, UserMinus, Users } from "lucide-react";
import Link from "next/link";

import { Drawer } from "@/components/forms/Drawer";
import { ErrorBanner, FormActions } from "@/components/forms/fields";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { Skeleton } from "@/components/shared/skeletons";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";

import { contactsQuery, messagingKeys } from "../queries";
import { addGroupMembers, createGroup, removeGroupMember, updateGroup } from "../services/messaging-service";
import type { ConversationDetail, GroupInput } from "../types";
import { GroupIcon, TONES, titleOf } from "./ConversationAvatar";
import { useSettled } from "./NewConversationDialog";

const MAX_MEMBERS = 20;
const PRIMARY = "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50";
const problemOf = (error: unknown) => Object.values(getFieldErrors(error))[0] ?? getErrorMessage(error);

/** Nom et couleur du groupe. */
function GroupFields({ value, onChange }: { value: GroupInput; onChange: (value: GroupInput) => void }) {
    return (
        <div className="flex items-start gap-3">
            <GroupIcon tone={value.tone} />
            <div className="min-w-0 flex-1 space-y-3">
                <label className="block text-xs font-semibold text-slate-700">Nom du groupe
                    <input value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} maxLength={60} required placeholder="Ex. : Architecture API"
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-normal placeholder:text-slate-500 focus:border-blue-500 focus:outline-none max-md:text-base" />
                </label>
                <fieldset>
                    <legend className="text-xs font-semibold text-slate-700">Couleur</legend>
                    <div className="mt-1.5 flex gap-3">
                        {TONES.map((tone) => (
                            <label key={tone.id} title={tone.label} className={`touch-target relative size-6 cursor-pointer rounded-full ${tone.className} has-checked:ring-2 has-checked:ring-blue-600 has-checked:ring-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-blue-700`}>
                                <input type="radio" name="tone" className="sr-only" checked={value.tone === tone.id} onChange={() => onChange({ ...value, tone: tone.id })} />
                                <span className="sr-only">{tone.label}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            </div>
        </div>
    );
}

/** Choix de plusieurs personnes parmi celles que je peux ajouter. */
function ContactPicker({ selected, onChange, present = [], room, tall = false }: {
    selected: string[]; onChange: (usernames: string[]) => void; present?: string[]; room: number; tall?: boolean;
}) {
    const [search, setSearch] = useState("");
    const query = useInfiniteQuery({ ...contactsQuery(useSettled(search.trim())), placeholderData: keepPreviousData });
    const contacts = flattenPages(query.data?.pages).filter((contact) => !present.includes(contact.username));
    return (
        <div>
            <p className="text-xs font-semibold text-slate-700">Personnes ({selected.length} choisie{selected.length > 1 ? "s" : ""})</p>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} maxLength={80} placeholder="Nom ou @pseudo" aria-label="Rechercher une personne"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm placeholder:text-slate-500 focus:border-blue-500 focus:outline-none max-md:text-base" />
            <div className={tall ? "mt-2 min-h-44" : "mt-2 h-44 overflow-y-auto"}>
                {query.isPending ? <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-11 rounded-lg" />)}</div>
                    : query.isError ? <p role="alert" className="py-6 text-center text-xs text-slate-600">{getErrorMessage(query.error)}</p>
                    : contacts.length === 0 ? <p className="py-6 text-center text-xs text-slate-500">Personne à ajouter ici.</p> : (
                        <ul className="space-y-1">
                            {contacts.map((contact) => {
                                const checked = selected.includes(contact.username);
                                return (
                                    <li key={contact.id}>
                                        <button type="button" role="checkbox" aria-checked={checked} disabled={!checked && selected.length >= room}
                                            onClick={() => onChange(checked ? selected.filter((name) => name !== contact.username) : [...selected, contact.username])}
                                            className={`flex w-full items-center gap-2.5 rounded-lg p-2 text-left disabled:opacity-50 ${checked ? "bg-blue-50" : "hover:bg-slate-100"}`}>
                                            <ProfileAvatar name={contact.display_name} src={contact.avatar} size="sm" />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium text-slate-900">{contact.display_name}</span>
                                                <span className="block truncate text-[11px] text-slate-500">@{contact.username}</span>
                                            </span>
                                            {checked && <Check className="size-4 shrink-0 text-blue-700" aria-hidden="true" />}
                                        </button>
                                    </li>
                                );
                            })}
                            {query.hasNextPage && (
                                <li><button type="button" onClick={() => void query.fetchNextPage()} disabled={query.isFetchingNextPage}
                                    className="w-full rounded-lg py-2 text-xs font-semibold text-blue-700 hover:bg-slate-50">Afficher plus</button></li>
                            )}
                        </ul>
                    )}
            </div>
            <p className="mt-2 text-[11px] text-slate-500">Vous pouvez ajouter les membres qui vous suivent ou qui vous ont déjà écrit. Ils verront tout l&apos;historique du groupe.</p>
        </div>
    );
}

/** Création d'un groupe, dans le tiroir gauche commun aux formulaires du site. */
export function CreateGroupDrawer({ open, onClose, onOpen }: { open: boolean; onClose: () => void; onOpen: (id: string) => void }) {
    return (
        <Drawer open={open} onClose={onClose} side="left" icon={Users} title="Créer un groupe privé"
            description={`Une conversation à plusieurs, jusqu'à ${MAX_MEMBERS} personnes.`}>
            <CreateGroupForm onClose={onClose} onOpen={onOpen} />
        </Drawer>
    );
}

/** Monté avec le tiroir : il repart vide à chaque ouverture. */
function CreateGroupForm({ onClose, onOpen }: { onClose: () => void; onOpen: (id: string) => void }) {
    const [value, setValue] = useState<GroupInput>({ name: "", tone: "blue" });
    const [usernames, setUsernames] = useState<string[]>([]);
    const [problem, setProblem] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const submit = async () => {
        if (usernames.length === 0) {
            setProblem("Choisissez au moins une personne.");
            return;
        }
        setBusy(true);
        setProblem(null);
        try {
            onOpen((await createGroup({ ...value, name: value.name.trim(), usernames })).id);
        } catch (error) {
            setProblem(problemOf(error));
            setBusy(false);
        }
    };
    return (
        <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="space-y-5">
            <GroupFields value={value} onChange={setValue} />
            <ContactPicker selected={usernames} onChange={setUsernames} room={MAX_MEMBERS - 1} tall />
            {problem && <ErrorBanner>{problem}</ErrorBanner>}
            <FormActions onCancel={onClose} pending={busy} submitLabel="Créer le groupe" />
        </form>
    );
}

/** Membres du groupe ; son responsable peut aussi le renommer, ajouter et retirer des personnes. */
export function GroupDialog({ group, onClose, onLeft }: { group: ConversationDetail; onClose: () => void; onLeft: () => void }) {
    const { user } = useSession();
    const confirm = useConfirm();
    const queryClient = useQueryClient();
    const [value, setValue] = useState<GroupInput>({ name: group.name, tone: group.tone });
    const [adding, setAdding] = useState<string[] | null>(null);
    const [busy, setBusy] = useState(false);
    const changed = value.name.trim() !== group.name || value.tone !== group.tone;

    const run = async (action: () => Promise<unknown>, done: string) => {
        setBusy(true);
        try {
            await action();
            toast.add({ title: done, type: "success" });
            return true;
        } catch (error) {
            toast.add({ title: "Action impossible", description: problemOf(error), type: "error" });
            return false;
        } finally {
            setBusy(false);
        }
    };
    const refresh = () => queryClient.invalidateQueries({ queryKey: messagingKeys.all });

    const add = async () => {
        if (adding && await run(() => addGroupMembers(group.id, adding), "Groupe mis à jour")) {
            setAdding(null);
            await refresh();
        }
    };
    const remove = async (username: string, name: string) => {
        if (await confirm({ title: `Retirer ${name} du groupe ?`, description: "Cette personne n'aura plus accès à la conversation.", confirmLabel: "Retirer", destructive: true })
            && await run(() => removeGroupMember(group.id, username), `${name} ne fait plus partie du groupe`)) await refresh();
    };
    const leave = async () => {
        const last = group.members_count === 1;
        if (!user || !await confirm({
            title: `Quitter « ${group.name} » ?`,
            description: last ? "Vous êtes la dernière personne : le groupe et ses messages seront supprimés."
                : group.is_admin ? "Vous n'aurez plus accès à la conversation. La personne la plus ancienne deviendra responsable du groupe."
                : "Vous n'aurez plus accès à la conversation.",
            confirmLabel: "Quitter", destructive: true,
        })) return;
        if (await run(() => removeGroupMember(group.id, user.username), "Vous avez quitté le groupe")) {
            onLeft();
            await queryClient.invalidateQueries({ queryKey: messagingKeys.lists() });
        }
    };

    return (
        <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
            <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{group.is_admin ? "Gérer le groupe" : titleOf(group)}</DialogTitle>
                    <DialogDescription>{group.members_count} personne{group.members_count > 1 ? "s" : ""}</DialogDescription>
                </DialogHeader>
                {group.is_admin && (
                    <form onSubmit={(e) => { e.preventDefault(); void run(() => updateGroup(group.id, { ...value, name: value.name.trim() }), "Groupe mis à jour").then((ok) => { if (ok) void refresh(); }); }}>
                        <GroupFields value={value} onChange={setValue} />
                        {changed && <div className="mt-3 flex justify-end"><button type="submit" disabled={busy || !value.name.trim()} className={PRIMARY}>Enregistrer</button></div>}
                    </form>
                )}
                {adding ? (
                    <div className="space-y-3">
                        <ContactPicker selected={adding} onChange={setAdding} present={group.members.map((m) => m.username)} room={MAX_MEMBERS - group.members_count} />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setAdding(null)} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Annuler</button>
                            <button type="button" onClick={() => void add()} disabled={busy || adding.length === 0} className={PRIMARY}>Ajouter</button>
                        </div>
                    </div>
                ) : (
                    <section aria-label="Membres du groupe">
                        <ul className="max-h-64 space-y-1 overflow-y-auto">
                            {group.members.map((member) => (
                                <li key={member.id} className="flex items-center gap-2.5 py-1.5">
                                    <ProfileAvatar name={member.display_name} src={member.avatar} size="sm" />
                                    <span className="min-w-0 flex-1">
                                        <Link href={`/profile/${member.username}`} className="block truncate text-sm font-medium text-slate-900 hover:text-blue-700">{member.display_name}</Link>
                                        <span className="block truncate text-[11px] text-slate-500">@{member.username}{member.is_admin && " · responsable"}</span>
                                    </span>
                                    {group.is_admin && member.username !== user?.username && (
                                        <button type="button" onClick={() => void remove(member.username, member.display_name)} disabled={busy} title="Retirer du groupe"
                                            aria-label={`Retirer ${member.display_name} du groupe`} className="touch-target rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700">
                                            <UserMinus className="size-4" aria-hidden="true" />
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                        {/* Les participants d'une discussion liée suivent son projet, sa mission ou sa candidature. */}
                        {group.kind === "group" && <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-3">
                            <button type="button" onClick={() => void leave()} disabled={busy}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100">
                                <LogOut className="size-3.5" aria-hidden="true" /> Quitter le groupe
                            </button>
                            {group.is_admin && group.members_count < MAX_MEMBERS && (
                                <button type="button" onClick={() => setAdding([])} className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100">Ajouter des personnes</button>
                            )}
                        </div>}
                    </section>
                )}
            </DialogContent>
        </Dialog>
    );
}
