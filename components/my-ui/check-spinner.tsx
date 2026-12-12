import { Check, X } from "lucide-react";

import { Spinner } from "@/components/ui/spinner";

interface EtatCheckSpinner {
    isLoding: boolean;
    value?: boolean | null;
}

/**
 * Indicateur de vérification : spinner pendant le chargement,
 * puis coche (valide) ou croix (invalide). Rien tant que `value` est null.
 */
export default function CheckSpinner({ isLoding, value = null }: EtatCheckSpinner) {
    if (isLoding) {
        return <Spinner />;
    }

    if (value === null) {
        return null;
    }

    return value
        ? <Check className="size-4 text-emerald-600" aria-label="Valide" />
        : <X className="size-4 text-red-600" aria-label="Invalide" />;
}
