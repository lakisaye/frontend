"use client";

import { useId, useState } from "react";
import { Check } from "lucide-react";

import {
    Combobox,
    ComboboxChip,
    ComboboxChips,
    ComboboxChipsInput,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxItem,
    ComboboxList,
    ComboboxValue,
    useComboboxAnchor,
} from "@/components/ui/combobox";

import { useTechnologySearch } from "../hooks/use-technology-search";

/** Forme minimale d'une technologie sélectionnée (compatible avec `Technology`). */
export interface SelectedTechnology {
    id: string;
    name: string;
    slug: string;
}

interface TechnologyPickerProps {
    value: SelectedTechnology[];
    onChange: (value: SelectedTechnology[]) => void;
    label?: string;
    placeholder?: string;
    /** Nombre maximum de technologies sélectionnables. */
    max?: number;
    disabled?: boolean;
    /** Message d'erreur de validation (ex. venant de react-hook-form). */
    error?: string;
}

const toSelected = ({ id, name, slug }: SelectedTechnology): SelectedTechnology => ({ id, name, slug });

/**
 * Sélecteur multiple de technologies du catalogue, sur le Combobox de shadcn (Base UI) :
 * recherche côté serveur, puces retirables, ↑/↓ et Entrée pour choisir, Échap pour
 * refermer la liste (sans fermer la fenêtre qui le contient), Retour arrière pour
 * retirer la dernière puce. Champ désactivé une fois la limite atteinte (les puces restent retirables).
 */
export function TechnologyPicker({
    value,
    onChange,
    label = "Technologies",
    placeholder = "Rechercher une technologie…",
    max,
    disabled = false,
    error,
}: TechnologyPickerProps) {
    const id = useId();
    const anchor = useComboboxAnchor();
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);

    const { items, isLoading, error: searchError } = useTechnologySearch({
        search: query,
        pageSize: 8,
        debounceMs: 200,
        enabled: open,
    });

    const selectedIds = new Set(value.map((technology) => technology.id));
    // Les technologies déjà choisies sont dans les puces : la liste ne propose que les autres.
    const options = items.filter((technology) => !selectedIds.has(technology.id));
    const limitReached = max !== undefined && value.length >= max;

    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium text-slate-800">
                {label}
                {max !== undefined && (
                    <span className="ml-1 font-normal text-slate-400">({value.length}/{max})</span>
                )}
            </label>

            <Combobox
                multiple
                items={options}
                filter={null}
                value={value}
                onValueChange={(next) => {
                    // Au-delà de la limite, seul le retrait reste possible.
                    if (max !== undefined && next.length > max) return;
                    onChange(next.map(toSelected));
                    setQuery("");
                }}
                inputValue={query}
                onInputValueChange={setQuery}
                open={open}
                onOpenChange={setOpen}
                isItemEqualToValue={(item, selected) => item.id === selected.id}
                itemToStringLabel={(technology) => technology.name}
                disabled={disabled}
                autoHighlight
            >
                <ComboboxChips ref={anchor} className={disabled ? "opacity-60" : undefined}>
                    <ComboboxValue>
                        {(selected: SelectedTechnology[]) => selected.map((technology) => (
                            <ComboboxChip key={technology.id} removeLabel={`Retirer ${technology.name}`}>
                                {technology.name}
                            </ComboboxChip>
                        ))}
                    </ComboboxValue>
                    <ComboboxChipsInput
                        id={id}
                        aria-invalid={error ? true : undefined}
                        disabled={disabled || limitReached}
                        placeholder={limitReached ? "Limite atteinte" : value.length === 0 ? placeholder : ""}
                    />
                </ComboboxChips>

                <ComboboxContent anchor={anchor}>
                    {isLoading ? (
                        <p className="px-3 py-2.5 text-sm text-slate-500">Recherche…</p>
                    ) : searchError ? (
                        <p className="px-3 py-2.5 text-sm text-red-600">{searchError}</p>
                    ) : (
                        <>
                            <ComboboxEmpty>Aucune technologie trouvée.</ComboboxEmpty>
                            <ComboboxList aria-label={label}>
                                {(technology: (typeof items)[number]) => (
                                    <ComboboxItem key={technology.id} value={technology}>
                                        <span className="min-w-0 flex-1 truncate">{technology.name}</span>
                                        <span className="text-xs font-normal text-slate-400">{technology.category.name}</span>
                                    </ComboboxItem>
                                )}
                            </ComboboxList>
                        </>
                    )}
                </ComboboxContent>
            </Combobox>

            {error && <p className="text-xs text-red-600">{error}</p>}
            {value.length > 0 && !error && (
                <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Check className="size-3" /> {value.length} sélectionnée{value.length > 1 ? "s" : ""}
                </p>
            )}
        </div>
    );
}
