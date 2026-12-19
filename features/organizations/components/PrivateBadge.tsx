import { Lock } from "lucide-react";

import { Hint } from "@/components/shared/Hint";
import { Badge } from "@/components/ui/badge";

/** Pastille « Privée » (organisation visible seulement par ses membres et invités). */
export function PrivateBadge() {
    return (
        <Hint label="Visible uniquement par les membres et les personnes invitées">
            <Badge variant="outline">
                <Lock aria-hidden="true" /> Privée
            </Badge>
        </Hint>
    );
}
