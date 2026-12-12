"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, X } from "lucide-react";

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

/**
 * Sélecteur multiple de technologies du catalogue, avec autocomplétion.
 * Clavier : ↑/↓ pour naviguer, Entrée pour choisir, Échap pour fermer,
 * Retour arrière (champ vide) pour retirer la dernière.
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
    const listboxId = `${id}-listbox`;
    const inputRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    const { items, isLoading, error: searchError } = useTechnologySearch({
        search: query,
        pageSize: 8,
        debounceMs: 200,
        enabled: isOpen,
    });

    const selectedIds = new Set(value.map((technology) => technology.id));
    const options = items.filter((technology) => !selectedIds.has(technology.id));
    const limitReached = max !== undefined && value.length >= max;

    const select = (technology: SelectedTechnology) => {
        if (limitReached || selectedIds.has(technology.id)) return;
        onChange([...value, { id: technology.id, name: technology.name, slug: technology.slug }]);
        setQuery("");
        setActiveIndex(0);
        inputRef.current?.focus();
    };

    const remove = (technologyId: string) => {
        onChange(value.filter((technology) => technology.id !== technologyId));
        inputRef.current?.focus();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setIsOpen(true);
            setActiveIndex((index) => Math.min(index + 1, Math.max(options.length - 1, 0)));
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex((index) => Math.max(index - 1, 0));
        } else if (event.key === "Enter") {
            if (isOpen && options[activeIndex]) {
                event.preventDefault();
                select(options[activeIndex]);
            }
        } else if (event.key === "Escape") {
            setIsOpen(false);
        } else if (event.key === "Backspace" && query === "" && value.length > 0) {
            remove(value[value.length - 1].id);
        }
    };

    const activeOptionId = isOpen && options[activeIndex] ? `${id}-option-${options[activeIndex].id}` : undefined;

    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium text-slate-800">
                {label}
                {max !== undefined && (
                    <span className="ml-1 font-normal text-slate-400">({value.length}/{max})</span>
                )}
            </label>

            <div className="relative">
                <div
                    className={`flex min-h-10 flex-wrap items-center gap-1.5 rounded-xl border bg-white px-2 py-1.5 focus-within:ring-2 ${error
                        ? "border-red-400 focus-within:ring-red-500/20"
                        : "border-slate-200 focus-within:border-blue-500 focus-within:ring-blue-500/20"
                        } ${disabled ? "opacity-60" : ""}`}
                >
                    {value.map((technology) => (
                        <span
                            key={technology.id}
                            className="inline-flex items-center gap-1 rounded-full bg-blue-50 py-0.5 pr-1 pl-2.5 text-xs font-medium text-blue-800"
                        >
                            {technology.name}
                            <button
                                type="button"
                                onClick={() => remove(technology.id)}
                                disabled={disabled}
                                aria-label={`Retirer ${technology.name}`}
                                className="rounded-full p-0.5 hover:bg-blue-100"
                            >
                                <X className="size-3" />
                            </button>
                        </span>
                    ))}

                    <input
                        ref={inputRef}
                        id={id}
                        role="combobox"
                        aria-expanded={isOpen}
                        aria-controls={listboxId}
                        aria-autocomplete="list"
                        aria-activedescendant={activeOptionId}
                        aria-invalid={error ? true : undefined}
                        value={query}
                        disabled={disabled || limitReached}
                        placeholder={limitReached ? "Limite atteinte" : value.length === 0 ? placeholder : ""}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setActiveIndex(0);
                            setIsOpen(true);
                        }}
                        onFocus={() => setIsOpen(true)}
                        onBlur={() => setIsOpen(false)}
                        onKeyDown={handleKeyDown}
                        className="min-w-32 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-slate-400"
                    />
                </div>

                {isOpen && !limitReached && (
                    <ul
                        id={listboxId}
                        role="listbox"
                        aria-label={label}
                        className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                    >
                        {isLoading ? (
                            <li className="px-3 py-2 text-sm text-slate-500">Recherche…</li>
                        ) : searchError ? (
                            <li className="px-3 py-2 text-sm text-red-600">{searchError}</li>
                        ) : options.length === 0 ? (
                            <li className="px-3 py-2 text-sm text-slate-500">Aucune technologie trouvée.</li>
                        ) : (
                            options.map((technology, index) => (
                                <li
                                    key={technology.id}
                                    id={`${id}-option-${technology.id}`}
                                    role="option"
                                    aria-selected={index === activeIndex}
                                    // mousedown (et non click) : se déclenche avant le blur du champ.
                                    onMouseDown={(event) => {
                                        event.preventDefault();
                                        select(technology);
                                    }}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm ${index === activeIndex ? "bg-blue-50 text-blue-900" : "text-slate-700"
                                        }`}
                                >
                                    <span>{technology.name}</span>
                                    <span className="text-xs text-slate-400">{technology.category.name}</span>
                                </li>
                            ))
                        )}
                    </ul>
                )}
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}
            {value.length > 0 && !error && (
                <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Check className="size-3" /> {value.length} sélectionnée{value.length > 1 ? "s" : ""}
                </p>
            )}
        </div>
    );
}
