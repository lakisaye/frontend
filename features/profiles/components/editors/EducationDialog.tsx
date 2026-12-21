"use client";

import { GraduationCap } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import type { Education } from "../../types";
import { DeleteButton } from "./DeleteButton";
import { DateField, ErrorBanner, FormActions, Input, Textarea } from "@/components/forms/fields";
import { Drawer } from "@/components/forms/Drawer";
import { useSectionMutation } from "./useSectionMutation";

const thisYear = new Date().getFullYear();
const year = z.coerce.number<string>().int().min(1950, "Année invalide").max(2100, "Année invalide");
const schema = z.object({
    school: z.string().trim().min(1, "Indiquez l'établissement").max(150),
    degree: z.string().trim().min(1, "Indiquez le diplôme").max(150),
    field_of_study: z.string().trim().max(150),
    start_year: year.refine((y) => y <= thisYear, "L'année de début ne peut pas être dans le futur"),
    end_year: z.string(),
    description: z.string().trim().max(1000, "1 000 caractères maximum"),
}).refine((v) => v.end_year === "" || (/^\d{4}$/.test(v.end_year) && Number(v.end_year) >= v.start_year), {
    message: "L'année de fin doit suivre l'année de début", path: ["end_year"],
});
type Input_ = z.input<typeof schema>;
type Values = z.output<typeof schema>;

const FIELDS = ["school", "degree", "field_of_study", "start_year", "end_year", "description"] as const;

export function EducationDialog({ item, open, onClose, onSaved, onDeleted }: {
    item: Education | null;
    open: boolean;
    onClose: () => void;
    onSaved: (item: Education) => void;
    onDeleted: (id: string) => void;
}) {
    return (
        <Drawer open={open} onClose={onClose} description="Vos diplômes et cursus, du plus récent au plus ancien." icon={GraduationCap} title={item ? "Modifier la formation" : "Ajouter une formation"} size="lg">
            {open && <EducationForm item={item} onClose={onClose} onSaved={onSaved} onDeleted={onDeleted} />}
        </Drawer>
    );
}

function EducationForm({ item, onClose, onSaved, onDeleted }: {
    item: Education | null;
    onClose: () => void;
    onSaved: (item: Education) => void;
    onDeleted: (id: string) => void;
}) {
    const { save, remove, serverError, deleting } = useSectionMutation<Education>("educations", FIELDS);
    const { register, handleSubmit, watch, setValue, setError, formState: { errors, isSubmitting, isSubmitted } } = useForm<Input_, unknown, Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            school: item?.school ?? "",
            degree: item?.degree ?? "",
            field_of_study: item?.field_of_study ?? "",
            start_year: item ? String(item.start_year) : "",
            end_year: item?.end_year ? String(item.end_year) : "",
            description: item?.description ?? "",
        },
    });

    const onSubmit = async (v: Values) => {
        const result = await save(item?.id, {
            ...v, end_year: v.end_year === "" ? null : Number(v.end_year),
        }, setError as never);
        if (result) {
            onSaved(result);
            onClose();
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && <ErrorBanner>{serverError}</ErrorBanner>}
            <Input id="edu-school" label="Établissement" placeholder="Ex. Université de Kinshasa" error={errors.school?.message} {...register("school")} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input id="edu-degree" label="Diplôme" placeholder="Ex. Licence, Master, Bootcamp…" error={errors.degree?.message} {...register("degree")} />
                <Input id="edu-field" label="Domaine (facultatif)" placeholder="Ex. Génie logiciel" error={errors.field_of_study?.message} {...register("field_of_study")} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DateField id="edu-start" mode="year" label="Année de début" placeholder="Choisir l'année" min="1950" max={String(thisYear)}
                    value={watch("start_year")} onChange={(v) => setValue("start_year", v, { shouldDirty: true, shouldValidate: isSubmitted })}
                    error={errors.start_year?.message} />
                <DateField id="edu-end" mode="year" label="Année de fin" placeholder="En cours" clearLabel="En cours"
                    min={watch("start_year") || "1950"} max="2100"
                    value={watch("end_year")} onChange={(v) => setValue("end_year", v, { shouldDirty: true, shouldValidate: isSubmitted })}
                    error={errors.end_year?.message} />
            </div>
            <Textarea id="edu-description" label="Description (facultatif)" rows={3} error={errors.description?.message} {...register("description")} />
            <FormActions pending={isSubmitting} onCancel={onClose}
                extra={item && <DeleteButton pending={deleting} onConfirm={async () => {
                    if (await remove(item.id)) { onDeleted(item.id); onClose(); }
                }} />} />
        </form>
    );
}
