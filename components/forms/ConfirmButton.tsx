"use client";

import { useState, type ReactNode } from "react";

/** Action sensible en deux clics : le premier arme le bouton, le second confirme. */
export function ConfirmButton({ onConfirm, pending = false, children, confirmLabel, className = "", armedClassName = "" }: {
    onConfirm: () => void;
    pending?: boolean;
    children: ReactNode;
    confirmLabel: string;
    className?: string;
    armedClassName?: string;
}) {
    const [armed, setArmed] = useState(false);
    return (
        <button type="button" disabled={pending}
            onClick={() => (armed ? onConfirm() : setArmed(true))}
            onBlur={() => setArmed(false)}
            className={`${className} ${armed ? armedClassName || "bg-red-600 text-white hover:bg-red-700" : ""} disabled:opacity-50`}>
            {armed ? confirmLabel : children}
        </button>
    );
}
