"use client";

import { useSearchParams } from "next/navigation";

import { Alert, AlertDescription } from "@/components/ui/alert";

/** Affiché après la suppression du compte (/login?compte=ferme). */
export function ClosedAccountNotice() {
    if (useSearchParams().get("compte") !== "ferme") return null;
    return (
        <Alert className="mt-4" role="status">
            <AlertDescription>
                Votre compte est fermé. Il sera effacé dans 30 jours : reconnectez-vous avant pour le retrouver.
            </AlertDescription>
        </Alert>
    );
}
