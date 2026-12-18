"use client";

import { AlertTriangle } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export interface ConfirmOptions {
    /** La question posée, ex. « Supprimer la mission ? ». */
    title: string;
    /** Conséquence de l'action, en une phrase. */
    description?: ReactNode;
    /** Libellé du bouton d'action (« Supprimer », « Publier »…). */
    confirmLabel?: string;
    cancelLabel?: string;
    /** Action destructrice ou irréversible : bouton rouge et pictogramme d'alerte. */
    destructive?: boolean;
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

/**
 * Remplaçant de `window.confirm()` : `if (!(await confirm({ title }))) return;`.
 * Une seule boîte AlertDialog (shadcn) est montée pour toute l'application.
 */
export function useConfirm(): Confirm {
    const confirm = useContext(ConfirmContext);
    if (!confirm) throw new Error("useConfirm doit être utilisé sous <ConfirmProvider>.");
    return confirm;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState<ConfirmOptions | null>(null);
    const resolver = useRef<((value: boolean) => void) | null>(null);

    const settle = useCallback((value: boolean) => {
        resolver.current?.(value);
        resolver.current = null;
        setOpen(false);
    }, []);

    const confirm = useCallback<Confirm>((next) => {
        resolver.current?.(false); // une demande déjà ouverte est annulée
        setOptions(next);
        setOpen(true);
        return new Promise<boolean>((resolve) => {
            resolver.current = resolve;
        });
    }, []);

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}
            <AlertDialog open={open} onOpenChange={(next) => { if (!next) settle(false); }}>
                {options && (
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            {options.destructive && (
                                <AlertDialogMedia className="bg-red-50 text-red-600">
                                    <AlertTriangle aria-hidden="true" />
                                </AlertDialogMedia>
                            )}
                            <AlertDialogTitle>{options.title}</AlertDialogTitle>
                            {options.description && (
                                <AlertDialogDescription className="text-slate-600">{options.description}</AlertDialogDescription>
                            )}
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel className="h-9 rounded-xl px-4 text-slate-700">
                                {options.cancelLabel ?? "Annuler"}
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={() => settle(true)}
                                className={cn(
                                    "h-9 rounded-xl px-4 font-semibold text-white",
                                    options.destructive ? "bg-red-600 hover:bg-red-700" : "bg-blue-700 hover:bg-blue-800",
                                )}
                            >
                                {options.confirmLabel ?? "Confirmer"}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                )}
            </AlertDialog>
        </ConfirmContext.Provider>
    );
}
