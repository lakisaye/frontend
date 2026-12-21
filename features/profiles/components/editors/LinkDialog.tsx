"use client";

import { Link2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { guessLinkKind, LINK_KINDS } from "../../constants";
import type { LinkKind, ProfileLink } from "../../types";
import { DeleteButton } from "./DeleteButton";
import { ErrorBanner, FormActions, Input, Select } from "@/components/forms/fields";
import { Drawer } from "@/components/forms/Drawer";
import { useSectionMutation } from "./useSectionMutation";

const schema = z.object({
    kind: z.enum(["github", "gitlab", "linkedin", "stackoverflow", "x", "website", "blog", "other"]),
    url: z.url({ protocol: /^https?$/, error: "Adresse invalide (https://…)" }).max(300),
    label: z.string().trim().max(60),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["kind", "url", "label"] as const;

export function LinkDialog({ item, open, onClose, onSaved, onDeleted }: {
    item: ProfileLink | null;
    open: boolean;
    onClose: () => void;
    onSaved: (item: ProfileLink) => void;
    onDeleted: (id: string) => void;
}) {
    return (
        <Drawer open={open} onClose={onClose} description="GitHub, portfolio, réseaux : où vous retrouver." icon={Link2} title={item ? "Modifier le lien" : "Ajouter un lien"}>
            {open && <LinkForm item={item} onClose={onClose} onSaved={onSaved} onDeleted={onDeleted} />}
        </Drawer>
    );
}

function LinkForm({ item, onClose, onSaved, onDeleted }: {
    item: ProfileLink | null;
    onClose: () => void;
    onSaved: (item: ProfileLink) => void;
    onDeleted: (id: string) => void;
}) {
    const { save, remove, serverError, deleting } = useSectionMutation<ProfileLink>("links", FIELDS);
    const { register, handleSubmit, setValue, watch, setError, formState: { errors, isSubmitting } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: { kind: item?.kind ?? "website", url: item?.url ?? "", label: item?.label ?? "" },
    });
    const kind = watch("kind");
    const placeholder = LINK_KINDS.find((k) => k.value === kind)?.placeholder;

    const onSubmit = async (values: Values) => {
        const result = await save(item?.id, values, setError as never);
        if (result) {
            onSaved(result);
            onClose();
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && <ErrorBanner>{serverError}</ErrorBanner>}
            <Input id="link-url" label="Adresse" placeholder={placeholder} error={errors.url?.message}
                {...register("url", {
                    onChange: (e) => {
                        const guessed = guessLinkKind(e.target.value);
                        if (guessed) setValue("kind", guessed as LinkKind);
                    },
                })} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select id="link-kind" label="Type" error={errors.kind?.message} value={watch("kind") ?? ""} onValueChange={(v) => setValue("kind", v as Values["kind"], { shouldDirty: true, shouldValidate: true })}>
                    {LINK_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
                </Select>
                <Input id="link-label" label="Libellé (facultatif)" placeholder="Ex. Mon portfolio" error={errors.label?.message} {...register("label")} />
            </div>
            <FormActions pending={isSubmitting} onCancel={onClose}
                extra={item && <DeleteButton pending={deleting} onConfirm={async () => {
                    if (await remove(item.id)) { onDeleted(item.id); onClose(); }
                }} />} />
        </form>
    );
}
