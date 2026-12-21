import { CheckCircle2, Circle } from "lucide-react";

import { profileCompletion } from "../constants";
import type { Profile } from "../types";

/** Jauge de complétion, visible par le propriétaire tant que le profil n'est pas complet. */
export function ProfileCompletion({ profile, onStep }: { profile: Profile; onStep: (key: string) => void }) {
    const { percent, steps } = profileCompletion(profile);
    if (percent === 100) return null;

    return (
        <section aria-labelledby="completion-title" className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
                <h2 id="completion-title" className="font-display text-sm font-semibold text-slate-900">Complétez votre profil</h2>
                <span className="text-sm font-semibold text-blue-700">{percent} %</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-blue-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Complétion du profil">
                <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-600">Un profil complet inspire confiance aux recruteurs et aux autres développeurs.</p>
            <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {steps.map((step) => (
                    <li key={step.key}>
                        {step.done ? (
                            <span className="inline-flex items-center gap-2 text-sm text-slate-400 line-through">
                                <CheckCircle2 className="size-4 text-emerald-500" /> {step.label}
                            </span>
                        ) : (
                            <button type="button" onClick={() => onStep(step.key)}
                                className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-blue-700">
                                <Circle className="size-4 text-slate-300" /> {step.label}
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}
