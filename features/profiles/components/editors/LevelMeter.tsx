import { cn } from "@/lib/utils";

/** Jauge à cinq segments du niveau d'une compétence générale (1 à 5). */
export function LevelMeter({ level, className }: { level: number; className?: string }) {
    return (
        <span className={cn("inline-flex items-center gap-0.5", className)} aria-hidden="true">
            {[1, 2, 3, 4, 5].map((step) => (
                <span key={step} className={cn("h-2.5 w-1.5 rounded-[2px]", step <= level ? "bg-blue-700" : "bg-slate-200")} />
            ))}
        </span>
    );
}
