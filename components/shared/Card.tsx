import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Cartes communes de l'espace connecté.
 *
 * Tout contenu de page est posé dans une carte (`surface` : fond blanc, bordure
 * discrète, ombre `card` définie dans globals.css). Rien n'est écrit directement
 * sur le fond de la page.
 */

type CardProps = ComponentPropsWithoutRef<"section"> & {
    /** Ombre plus marquée au survol : pour les cartes cliquables. */
    interactive?: boolean;
};

/** Carte de base. */
export function Card({ className, interactive, ...props }: CardProps) {
    return <section className={cn("surface", interactive && "surface-hover", className)} {...props} />;
}

/** En-tête de section dans une carte : titre, description courte, action à droite. */
export function CardHeader({ id, title, description, action, className }: {
    id?: string;
    title: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex items-start justify-between gap-3", className)}>
            <div className="min-w-0">
                <h2 id={id} className="font-display text-base font-semibold text-slate-900">{title}</h2>
                {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}

/**
 * En-tête de page en carte : sur-titre, titre (h1), description et actions.
 * `children` s'affiche sous l'en-tête, dans la même carte (filtres, onglets…).
 */
export function PageHeaderCard({ eyebrow, title, description, actions, children, className }: {
    eyebrow?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <header className={cn("surface p-5 sm:p-6", className)}>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                    {eyebrow && <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">{eyebrow}</p>}
                    <h1 className={cn("font-display text-2xl font-bold tracking-tight text-slate-900", eyebrow && "mt-1")}>{title}</h1>
                    {description && <p className="mt-1 max-w-3xl text-sm text-slate-600">{description}</p>}
                </div>
                {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
            </div>
            {children && <div className="mt-5 border-t border-slate-100 pt-4">{children}</div>}
        </header>
    );
}
