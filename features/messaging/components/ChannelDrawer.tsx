"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { MessagesSquare } from "lucide-react";

import { Drawer } from "@/components/forms/Drawer";
import { ErrorBanner, FormActions, Input, Select } from "@/components/forms/fields";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { messagingKeys } from "../queries";
import { createChannel, updateChannel } from "../services/messaging-service";
import type { ChannelInput, CollectiveChannels, ConversationDetail } from "../types";
import { ChannelIcon } from "./ChannelIcon";

const NONE = "none";
const TYPES = [
    { announcement: false, label: "Discussion", hint: "Tous les membres écrivent." },
    { announcement: true, label: "Annonces", hint: "Seule l'équipe du collectif publie ; les membres sont prévenus." },
];

interface Props {
    slug: string;
    categories: CollectiveChannels["categories"];
    /** Catégorie proposée pour une création. */
    category?: string | null;
    /** Salon à modifier ; absent pour une création. */
    channel?: ConversationDetail;
    onClose: () => void;
    onSaved: (id: string) => void;
}

/** Création ou réglages d'un salon, dans le tiroir gauche commun aux formulaires du site. */
export function ChannelDrawer({ open, ...props }: Props & { open: boolean }) {
    return (
        <Drawer open={open} onClose={props.onClose} side="left" icon={MessagesSquare} title={props.channel ? "Modifier le salon" : "Créer un salon"}
            description="Les salons sont ouverts à tous les membres du collectif.">
            <ChannelForm {...props} />
        </Drawer>
    );
}

function ChannelForm({ slug, categories, category = null, channel, onClose, onSaved }: Props) {
    const queryClient = useQueryClient();
    const [value, setValue] = useState<ChannelInput>({
        name: channel?.name ?? "", topic: channel?.channel?.topic ?? "", is_announcement: channel?.channel?.is_announcement ?? false,
        category: channel?.channel ? channel.channel.category : category,
    });
    const [error, setError] = useState<unknown>(null);
    const [busy, setBusy] = useState(false);
    const fields = getFieldErrors(error);
    const submit = async () => {
        setBusy(true);
        setError(null);
        const input = { ...value, name: value.name.trim(), topic: value.topic.trim() };
        try {
            const saved = await (channel ? updateChannel(channel.id, input) : createChannel(slug, input));
            queryClient.setQueryData(messagingKeys.detail(saved.id), saved);
            await queryClient.invalidateQueries({ queryKey: messagingKeys.lists() });
            onSaved(saved.id);
        } catch (problem) {
            setError(problem);
            setBusy(false);
        }
    };
    return (
        <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="space-y-5">
            <Input id="channel-name" label="Nom du salon" value={value.name} onChange={(e) => setValue({ ...value, name: e.target.value })} maxLength={60} required
                placeholder="Ex. : Entraide" error={fields.name} />
            <Input id="channel-topic" label="Sujet (facultatif)" value={value.topic} onChange={(e) => setValue({ ...value, topic: e.target.value })} maxLength={160}
                placeholder="De quoi parle-t-on ici ?" error={fields.topic} />
            {categories.length > 0 && (
                <Select id="channel-category" label="Catégorie" value={value.category ?? NONE} onValueChange={(id) => setValue({ ...value, category: id === NONE ? null : id })} error={fields.category}>
                    <option value={NONE}>Sans catégorie</option>
                    {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </Select>
            )}
            {!channel?.channel?.is_default && (
                <fieldset>
                    <legend className="text-sm font-medium text-slate-800">Type de salon</legend>
                    <div className="mt-1.5 space-y-2">
                        {TYPES.map((type) => (
                            <label key={type.label} className="relative flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50 has-checked:border-blue-600 has-checked:bg-blue-50 has-focus-visible:outline-2 has-focus-visible:outline-blue-700">
                                <input type="radio" name="channel-type" className="sr-only" checked={value.is_announcement === type.announcement}
                                    onChange={() => setValue({ ...value, is_announcement: type.announcement })} />
                                <ChannelIcon announcement={type.announcement} className="size-5 shrink-0 text-blue-700" />
                                <span><span className="block text-sm font-semibold text-slate-900">{type.label}</span><span className="block text-xs text-slate-500">{type.hint}</span></span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            )}
            {error !== null && Object.keys(fields).length === 0 && <ErrorBanner>{getErrorMessage(error)}</ErrorBanner>}
            <FormActions onCancel={onClose} pending={busy} submitLabel={channel ? "Enregistrer" : "Créer le salon"} />
        </form>
    );
}
