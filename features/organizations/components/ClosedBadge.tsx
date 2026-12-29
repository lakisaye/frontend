import { Archive } from "lucide-react";

import { Hint } from "@/components/shared/Hint";
import { Badge } from "@/components/ui/badge";

/** Pastille « Fermée » : plus rien de nouveau, le passé reste consultable. */
export function ClosedBadge() {
    return (
        <Hint label="Plus de nouvelle publication ni de nouveau membre ; son passé reste consultable">
            <Badge variant="outline">
                <Archive aria-hidden="true" /> Fermée
            </Badge>
        </Hint>
    );
}
