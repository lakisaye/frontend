"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, FolderPlus, ListTree, Trash2 } from "lucide-react";

import { Drawer } from "@/components/forms/Drawer";
import { ErrorBanner, FormActions } from "@/components/forms/fields";
import { toast } from "@/components/ui/toast";
import { SortableList } from "@/features/profiles/components/editors/SortableList";
import { getErrorMessage } from "@/lib/api/errors";

import { layoutProblem, moveItem, removeCategory, toItems, toLayout, type LayoutItem } from "../organize";
import { messagingKeys } from "../queries";
import { organizeChannels } from "../services/messaging-service";
import type { CollectiveChannels } from "../types";
import { ChannelIcon } from "./ChannelIcon";

const MAX_CATEGORIES = 10;

/** Ordre et catégories des salons d'un collectif, enregistrés en une fois pour tous ses membres. */
export function OrganizeDrawer({ entry, open, onClose }: { entry: CollectiveChannels; open: boolean; onClose: () => void }) {
    return (
        <Drawer open={open} onClose={onClose} side="left" icon={ListTree} title="Organiser les salons"
            description="L'ordre et les catégories sont les mêmes pour tous les membres.">
            <OrganizeForm entry={entry} onClose={onClose} />
        </Drawer>
    );
}

function OrganizeForm({ entry, onClose }: { entry: CollectiveChannels; onClose: () => void }) {
    const queryClient = useQueryClient();
    const [items, setItems] = useState(() => toItems(entry));
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [added, setAdded] = useState<string | null>(null);

    const change = (next: LayoutItem[]) => { setItems(next); setError(null); };
    const add = () => {
        const id = crypto.randomUUID();
        change([...items, { id, kind: "category", name: "", isNew: true }]);
        setAdded(id);
    };
    const save = async () => {
        const problem = layoutProblem(items);
        if (problem) { setError(problem); return; }
        setBusy(true);
        try {
            await organizeChannels(entry.collective.slug, toLayout(items));
            await queryClient.invalidateQueries({ queryKey: messagingKeys.lists() });
            void queryClient.invalidateQueries({ queryKey: [...messagingKeys.all, "detail"] });
            toast.add({ title: "Salons organisés", type: "success" });
            onClose();
        } catch (problem) {
            setError(getErrorMessage(problem));
            setBusy(false);
            void queryClient.invalidateQueries({ queryKey: messagingKeys.lists() });
        }
    };

    const arrows = (item: LayoutItem) => ([[-1, "Monter", ArrowUp], [1, "Descendre", ArrowDown]] as const).map(([step, label, Icon]) => {
        const next = moveItem(items, item.id, step);
        return (
            // `aria-disabled` : au bout de la liste, le bouton garde le focus.
            <button key={label} type="button" onClick={() => { if (next) change(next); }} aria-disabled={!next} title={label} aria-label={`${label} ${item.name || "la nouvelle catégorie"}`}
                className="rounded-md p-1.5 text-slate-600 hover:bg-slate-200/70 aria-disabled:cursor-default aria-disabled:text-slate-300 aria-disabled:hover:bg-transparent pointer-coarse:p-2.5">
                <Icon className="size-4" aria-hidden="true" />
            </button>
        );
    });

    return (
        <form onSubmit={(e) => { e.preventDefault(); void save(); }} className="space-y-4">
            <SortableList items={items} enabled onReorder={change} className="space-y-1.5"
                renderItem={(item, handle) => item.kind === "category" ? (
                    <div className="flex items-center gap-1 pt-3">
                        <input value={item.name} maxLength={40} aria-label="Nom de la catégorie" placeholder="Nom de la catégorie" autoFocus={item.id === added}
                            onChange={(e) => change(items.map((other) => (other.id === item.id ? { ...other, name: e.target.value } : other)))}
                            // Entrée valide le nom, sans enregistrer toute l'organisation.
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}
                            className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-100 px-3 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-500 focus:border-blue-500 focus:outline-none max-md:text-base" />
                        {arrows(item)}
                        <button type="button" onClick={() => change(removeCategory(items, item.id))} title="Supprimer la catégorie (ses salons sont gardés)" aria-label={`Supprimer la catégorie ${item.name}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700 pointer-coarse:p-2.5">
                            <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white py-1 pr-1 pl-1.5">
                        {handle}
                        <ChannelIcon announcement={item.announcement} className="size-4 shrink-0 text-slate-500" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">{item.name}</span>
                        {arrows(item)}
                    </div>
                )} />
            {items.filter((item) => item.kind === "category").length < MAX_CATEGORIES && (
                <button type="button" onClick={add} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">
                    <FolderPlus className="size-4" aria-hidden="true" /> Ajouter une catégorie
                </button>
            )}
            <p className="text-xs text-slate-500">Un salon placé sous un titre appartient à cette catégorie. Supprimer une catégorie ne supprime pas ses salons.</p>
            {error && <ErrorBanner>{error}</ErrorBanner>}
            <FormActions onCancel={onClose} pending={busy} />
        </form>
    );
}
