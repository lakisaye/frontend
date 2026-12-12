"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import type { Experience } from "../../types";
import { DeleteButton } from "./DeleteButton";
import { ErrorBanner, FormActions, Input, Textarea } from "@/components/forms/fields";
import { Modal } from "@/components/forms/Modal";
import { useSectionMutation } from "./useSectionMutation";

const month = /^\d{4}-\d{2}$/;
const schema = z.object({
    title: z.string().trim().min(1, "Indiquez le poste").max(120),
    company: z.string().trim().min(1, "Indiquez l'entreprise").max(120),
    location: z.string().trim().max(100),
    start: z.string().regex(month, "Indiquez le mois de début"),
    current: z.boolean(),
    end: z.string(),
    description: z.string().trim().max(2000, "2 000 caractères maximum"),
}).refine((v) => v.current || month.test(v.end), { message: "Indiquez le mois de fin", path: ["end"] })
    .refine((v) => v.current || v.end >= v.start, { message: "La fin doit suivre le début", path: ["end"] });
type Values = z.infer<typeof schema>;

const FIELDS = ["title", "company", "location", "start_date", "end_date", "description"] as const;

export function ExperienceDialog({ item, open, onClose, onSaved, onDeleted }: {
    item: Experience | null;
    open: boolean;
    onClose: () => void;
    onSaved: (item: Experience) => void;
    onDeleted: (id: string) => void;
}) {
    return (
        <Modal open={open} onClose={onClose} title={item ? "Modifier l'expérience" : "Ajouter une expérience"} size="lg">
            {open && <ExperienceForm item={item} onClose={onClose} onSaved={onSaved} onDeleted={onDeleted} />}
        </Modal>
    );
}

function ExperienceForm({ item, onClose, onSaved, onDeleted }: {
    item: Experience | null;
    onClose: () => void;
    onSaved: (item: Experience) => void;
    onDeleted: (id: string) => void;
}) {
    const { save, remove, serverError, deleting } = useSectionMutation<Experience>("experiences", FIELDS);
    const { register, handleSubmit, watch, setError, formState: { errors, isSubmitting } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            title: item?.title ?? "",
            company: item?.company ?? "",
            location: item?.location ?? "",
            start: item?.start_date.slice(0, 7) ?? "",
            current: item ? !item.end_date : true,
            end: item?.end_date?.slice(0, 7) ?? "",
            description: item?.description ?? "",
        },
    });
    const current = watch("current");

    const onSubmit = async (v: Values) => {
        const result = await save(item?.id, {
            title: v.title, company: v.company, location: v.location, description: v.description,
            start_date: `${v.start}-01`,
            end_date: v.current ? null : `${v.end}-01`,
        }, (name, error) => {
            const mapped = name === "start_date" ? "start" : name === "end_date" ? "end" : name;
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
            <div className="grid gap-4 sm:grid-cols-2">
                <Input id="exp-title" label="Poste" placeholder="Ex. Développeur full-stack" error={errors.title?.message} {...register("title")} />
                <Input id="exp-company" label="Entreprise" placeholder="Ex. Acme" error={errors.company?.message} {...register("company")} />
            </div>
            <Input id="exp-location" label="Lieu (facultatif)" placeholder="Ex. Kinshasa · Télétravail" error={errors.location?.message} {...register("location")} />
            <div className="grid gap-4 sm:grid-cols-2">
                <Input id="exp-start" type="month" label="Début" error={errors.start?.message} {...register("start")} />
                <Input id="exp-end" type="month" label="Fin" disabled={current} error={errors.end?.message} {...register("end")} />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" className="size-4 accent-blue-700" {...register("current")} />
                J&apos;occupe actuellement ce poste
            </label>
            <Textarea id="exp-description" label="Description (facultatif)" rows={4}
                placeholder="Missions, réalisations, technologies utilisées…" error={errors.description?.message} {...register("description")} />
            <FormActions pending={isSubmitting} onCancel={onClose}
                extra={item && <DeleteButton pending={deleting} onConfirm={async () => {
                    if (await remove(item.id)) { onDeleted(item.id); onClose(); }
                }} />} />
        </form>
    );
}
