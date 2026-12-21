"use client";

import { BadgeCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { CERTIFICATION_KINDS } from "../../constants";
import type { Certification } from "../../types";
import { DeleteButton } from "./DeleteButton";
import { DateField, ErrorBanner, FormActions, Input, Select, Textarea } from "@/components/forms/fields";
import { Drawer } from "@/components/forms/Drawer";
import { useSectionMutation } from "./useSectionMutation";

const DESCRIPTION_MAX = 500;
const month = /^\d{4}-\d{2}$/;
const now = new Date();
const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

const schema = z.object({
    kind: z.enum(["certification", "course"]),
    name: z.string().trim().min(1, "Indiquez l'intitulé").max(150, "150 caractères maximum"),
    issuer: z.string().trim().min(1, "Indiquez l'organisme").max(150, "150 caractères maximum"),
    issued: z.string().regex(month, "Indiquez le mois d'obtention"),
    expires: z.string(),
    credential_id: z.string().trim().max(100, "100 caractères maximum"),
    credential_url: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "Adresse invalide (https://…)" }).max(300)]),
    description: z.string().trim().max(DESCRIPTION_MAX, "500 caractères maximum"),
}).refine((v) => v.kind === "course" || v.expires === "" || v.expires >= v.issued, {
    message: "L'expiration doit suivre l'obtention", path: ["expires"],
});
type Values = z.infer<typeof schema>;
const FIELDS = ["kind", "name", "issuer", "issued_on", "expires_on", "credential_id", "credential_url", "description"] as const;

export function CertificationDialog({ item, open, onClose, onSaved, onDeleted }: {
    item: Certification | null;
    open: boolean;
    onClose: () => void;
    onSaved: (item: Certification) => void;
    onDeleted: (id: string) => void;
}) {
    return (
        <Drawer open={open} onClose={onClose} icon={BadgeCheck} size="lg"
            title={item ? "Modifier la certification" : "Ajouter une certification ou formation"}
            description="Certifications professionnelles, MOOC, bootcamps, ateliers : en complément de vos diplômes.">
            {open && <CertificationForm item={item} onClose={onClose} onSaved={onSaved} onDeleted={onDeleted} />}
        </Drawer>
    );
}

function CertificationForm({ item, onClose, onSaved, onDeleted }: {
    item: Certification | null;
    onClose: () => void;
    onSaved: (item: Certification) => void;
    onDeleted: (id: string) => void;
}) {
    const { save, remove, serverError, deleting } = useSectionMutation<Certification>("certifications", FIELDS);
    const { register, handleSubmit, watch, setValue, setError, formState: { errors, isSubmitting, isSubmitted } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            kind: item?.kind ?? "certification",
            name: item?.name ?? "",
            issuer: item?.issuer ?? "",
            issued: item?.issued_on.slice(0, 7) ?? "",
            expires: item?.expires_on?.slice(0, 7) ?? "",
            credential_id: item?.credential_id ?? "",
            credential_url: item?.credential_url ?? "",
            description: item?.description ?? "",
        },
    });
    const kind = CERTIFICATION_KINDS.find((k) => k.value === watch("kind")) ?? CERTIFICATION_KINDS[0];
    const isCertification = kind.value === "certification";
    const description = watch("description") ?? "";
    const setDate = (name: "issued" | "expires", v: string) => setValue(name, v, { shouldDirty: true, shouldValidate: isSubmitted });

    const onSubmit = async (v: Values) => {
        const result = await save(item?.id, {
            kind: v.kind, name: v.name, issuer: v.issuer, description: v.description,
            credential_id: v.credential_id, credential_url: v.credential_url,
            issued_on: `${v.issued}-01`,
            expires_on: isCertification && v.expires ? `${v.expires}-01` : null,
        }, (name, error) => {
            const mapped = name === "issued_on" ? "issued" : name === "expires_on" ? "expires" : name;
            setError(mapped as keyof Values, error);
        });
        if (result) {
            onSaved(result);
            onClose();
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && <ErrorBanner>{serverError}</ErrorBanner>}
            <Select id="cert-kind" label="Type" error={errors.kind?.message} value={watch("kind")}
                onValueChange={(v) => setValue("kind", v as Values["kind"], { shouldDirty: true })}>
                {CERTIFICATION_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
            </Select>
            <Input id="cert-name" label="Intitulé" placeholder={kind.placeholder} error={errors.name?.message} {...register("name")} />
            <Input id="cert-issuer" label="Organisme" placeholder={kind.issuer} error={errors.issuer?.message} {...register("issuer")} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DateField id="cert-issued" mode="month" label={isCertification ? "Obtenue en" : "Suivie en"} placeholder="Mois"
                    max={thisMonth} value={watch("issued")} onChange={(v) => setDate("issued", v)} error={errors.issued?.message} />
                {isCertification && (
                    <DateField id="cert-expires" mode="month" label="Expire en (facultatif)" placeholder="Sans expiration"
                        clearLabel="Sans expiration" min={watch("issued") || undefined}
                        value={watch("expires")} onChange={(v) => setDate("expires", v)} error={errors.expires?.message} />
                )}
            </div>
            {isCertification && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[14rem_1fr]">
                    <Input id="cert-credential-id" label="Identifiant (facultatif)" placeholder="Ex. AWS-ASA-0042"
                        className="font-mono" error={errors.credential_id?.message} {...register("credential_id")} />
                    <Input id="cert-url" type="url" label="Lien de vérification (facultatif)" placeholder="https://…"
                        error={errors.credential_url?.message} {...register("credential_url")} />
                </div>
            )}
            {!isCertification && (
                <Input id="cert-url" type="url" label="Lien (facultatif)" placeholder="https://… (attestation, programme)"
                    error={errors.credential_url?.message} {...register("credential_url")} />
            )}
            <Textarea id="cert-description" label="Description (facultatif)" rows={3} maxLength={DESCRIPTION_MAX}
                placeholder="Compétences validées, projet final, volume horaire…"
                hint={`${description.length} / ${DESCRIPTION_MAX}`}
                error={errors.description?.message} {...register("description")} />
            <FormActions pending={isSubmitting} onCancel={onClose}
                extra={item && <DeleteButton pending={deleting} onConfirm={async () => {
                    if (await remove(item.id)) { onDeleted(item.id); onClose(); }
                }} />} />
        </form>
    );
}
