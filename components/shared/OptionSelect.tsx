"use client";

import { Children, isValidElement, type ReactElement, type ReactNode } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface SelectOption {
    value: string;
    label: ReactNode;
    disabled?: boolean;
}

type OptionElement = ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean }>;

/** Lit les `<option>` (listes, conditions, `.map`) comme données ; une option sans `value` prend son texte. */
function readOptions(children: ReactNode): SelectOption[] {
    return Children.toArray(children)
        .filter((child): child is OptionElement => isValidElement(child) && child.type === "option")
        .map(({ props }) => ({
            value: String(props.value ?? Children.toArray(props.children).join("")),
            label: props.children,
            disabled: props.disabled,
        }));
}

interface OptionSelectProps {
    /** Valeur choisie ; absente, la première option s'affiche, comme un `<select>` natif. */
    value: string | number | null | undefined;
    onValueChange: (value: string) => void;
    /** Les choix, en `<option value="…">libellé</option>` comme un `<select>` natif… */
    children?: ReactNode;
    /** …ou en tableau. */
    options?: SelectOption[];
    placeholder?: string;
    id?: string;
    name?: string;
    disabled?: boolean;
    required?: boolean;
    /** Classes du déclencheur (bordure, taille, fond…), comme sur l'ancien `<select>`. */
    className?: string;
    contentClassName?: string;
    "aria-label"?: string;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
}

/**
 * Liste déroulante de la plateforme, sur le `select` de shadcn (Base UI) :
 * menu stylé de la charte, navigation au clavier et saisie au vol, libellé
 * de l'option choisie dans le déclencheur. Remplace le `<select>` natif.
 */
export function OptionSelect({
    value,
    onValueChange,
    children,
    options,
    placeholder,
    id,
    name,
    disabled,
    required,
    className,
    contentClassName,
    ...aria
}: OptionSelectProps) {
    const items = options ?? readOptions(children);
    const current = value == null ? (items[0]?.value ?? "") : String(value);
    return (
        <Select
            items={items}
            value={current}
            onValueChange={(next) => onValueChange(String(next ?? ""))}
            name={name}
            disabled={disabled}
            required={required}
        >
            <SelectTrigger id={id} className={cn("max-w-full", className)} {...aria}>
                <SelectValue placeholder={placeholder} className="truncate" />
            </SelectTrigger>
            <SelectContent className={contentClassName}>
                {items.map((item) => (
                    <SelectItem key={item.value} value={item.value} disabled={item.disabled}>
                        {item.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
