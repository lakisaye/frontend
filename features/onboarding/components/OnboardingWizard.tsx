"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTwoWaySticky } from "@/lib/hooks/use-two-way-sticky";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, Eye, ShieldCheck } from "lucide-react";
import { m } from "motion/react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { navigateTo } from "@/features/auth/components/authHelpers";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import logo from "@/public/logo.png";

import {
    completeOnboarding,
    describeOnboardingError,
    getOnboardingStatus,
    skipOnboarding,
} from "../services/onboarding-service";
import { INITIAL_STATE, STEP_META, stepsFor, type OnboardingState, type StepId } from "../types";
import { ProfilePreview } from "./ProfilePreview";
import {
    CompanyStep,
    DomainsStep,
    IdentityStep,
    NeedStep,
    RecapStep,
    RoleStep,
    SituationStep,
    SkillsStep,
} from "./steps";

/** Conditions minimales pour passer à l'étape suivante (le reste est facultatif). */
function canContinue(step: StepId, state: OnboardingState): boolean {
    if (step === "role") return state.accountType !== null;
    if (step === "identity") return state.firstName.trim().length > 0 && state.lastName.trim().length > 0;
    if (step === "domains") return state.itDomains.length > 0;
    if (step === "company") return !state.hasCompany || state.companyName.trim().length > 0;
    return true;
}

/**
 * Onboarding (/onboarding) — configuration du compte après l'inscription.
 *
 * Mise en page dédiée, distincte des écrans d'authentification :
 * barre supérieure + progression, étapes à gauche, formulaire au centre,
 * aperçu du profil en direct à droite. Quatre parcours (développeur, informaticien,
 * entrepreneur, les deux) choisis à la première étape.
 */
export function OnboardingWizard() {
    const { user } = useSession();
    const [state, setState] = useState<OnboardingState>(INITIAL_STATE);
    const [stepIndex, setStepIndex] = useState(0);
    // Aperçu du profil plus haut que l'écran : collé par le bas en descendant, par le haut en remontant.
    const previewRef = useTwoWaySticky<HTMLDivElement>({ top: 104 });
    const headingRef = useRef<HTMLHeadingElement>(null);
    const firstRender = useRef(true);
    const [ready, setReady] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Onboarding déjà fait (ou passé) → accueil. Sinon, pré-remplit prénom et nom.
    useEffect(() => {
        const controller = new AbortController();
        getOnboardingStatus(controller.signal)
            .then((status) => {
                if (status.completed) {
                    window.location.replace("/home");
                    return;
                }
                setState((previous) => ({
                    ...previous,
                    firstName: previous.firstName || status.first_name,
                    lastName: previous.lastName || status.last_name,
                }));
                setReady(true);
            })
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                setError(getErrorMessage(err));
                setReady(true);
            });
        return () => controller.abort();
    }, []);

    const steps = useMemo(() => stepsFor(state.accountType), [state.accountType]);
    const currentStep = steps[Math.min(stepIndex, steps.length - 1)];
    const meta = STEP_META[currentStep];
    const isLast = stepIndex === steps.length - 1;
    const progress = ((stepIndex + 1) / steps.length) * 100;
    const allowed = canContinue(currentStep, state);

    const update = (patch: Partial<OnboardingState>) => setState((previous) => ({ ...previous, ...patch }));

    // Focus sur le titre à chaque changement d'étape (lecteurs d'écran, clavier).
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        headingRef.current?.focus();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [stepIndex]);

    const finish = async () => {
        setSubmitting(true);
        setError(null);
        try {
            await completeOnboarding(state);
            navigateTo("/home");
        } catch (err) {
            // Message précis (« Site web : Saisissez une URL valide. ») et retour à l'étape concernée.
            const { message, step } = describeOnboardingError(err);
            setError(message);
            if (step) goTo(step);
            setSubmitting(false);
        }
    };

    const skip = async () => {
        setSubmitting(true);
        setError(null);
        try {
            await skipOnboarding();
            navigateTo("/home");
        } catch (err) {
            setError(getErrorMessage(err));
            setSubmitting(false);
        }
    };

    const goNext = () => {
        if (!allowed || submitting) return;
        if (isLast) {
            void finish();
            return;
        }
        setError(null); // l'erreur affichée concernait l'étape qu'on vient de corriger
        setStepIndex((index) => index + 1);
    };
    const goBack = () => setStepIndex((index) => Math.max(index - 1, 0));
    const goTo = (step: StepId) => {
        const index = steps.indexOf(step);
        if (index >= 0) setStepIndex(index);
    };

    const stepProps = { state, update };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* Barre supérieure */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-4">
                        <Image src={logo} alt="Sangisa" className="h-7 w-auto" priority />
                        <span className="hidden h-5 w-px bg-slate-200 sm:block" />
                        <span className="hidden text-sm font-medium text-slate-600 sm:block">Configuration du compte</span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <span className="text-xs font-medium whitespace-nowrap text-slate-500 tabular-nums">
                            <span className="sm:hidden">{stepIndex + 1}/{steps.length}</span>
                            <span className="hidden sm:inline">Étape {stepIndex + 1} sur {steps.length}</span>
                        </span>
                        <button
                            type="button"
                            onClick={() => void skip()}
                            disabled={submitting || !ready}
                            className="rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
                        >
                            Passer<span className="hidden sm:inline"> pour l&apos;instant</span>
                        </button>
                    </div>
                </div>
                <div className="h-0.5 bg-slate-100">
                    <div
                        className="h-full bg-blue-700 transition-[width] duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={steps.length}
                        aria-valuenow={stepIndex + 1}
                        aria-label="Progression de la configuration"
                    />
                </div>
            </header>

            <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8 lg:py-10 xl:grid-cols-[220px_minmax(0,1fr)_300px]">
                {/* Étapes */}
                <aside className="hidden lg:block">
                    <nav aria-label="Étapes de configuration" className="sticky top-26">
                        <ol className="space-y-1">
                            {steps.map((step, index) => {
                                const done = index < stepIndex;
                                const current = index === stepIndex;
                                return (
                                    <li key={step}>
                                        <button
                                            type="button"
                                            onClick={() => done && setStepIndex(index)}
                                            disabled={!done}
                                            aria-current={current ? "step" : undefined}
                                            className={cn(
                                                "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                                                current && "bg-white font-semibold text-slate-900 shadow-[var(--shadow-card)]",
                                                done && "text-slate-700 hover:bg-white/70",
                                                !current && !done && "text-slate-400",
                                            )}
                                        >
                                            <span className={cn(
                                                "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                                                done && "bg-emerald-600 text-white",
                                                current && "bg-blue-700 text-white ring-4 ring-blue-700/15",
                                                !current && !done && "border border-slate-300 bg-white text-slate-400",
                                            )}>
                                                {done ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
                                            </span>
                                            {STEP_META[step].label}
                                        </button>
                                    </li>
                                );
                            })}
                        </ol>

                        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-3.5">
                            <ShieldCheck className="size-4 text-emerald-600" />
                            <p className="mt-2 text-xs leading-relaxed text-slate-600">
                                Seul ce que vous renseignez apparaît sur votre profil. Tout reste modifiable plus tard.
                            </p>
                        </div>
                    </nav>
                </aside>

                {/* Formulaire */}
                <section aria-labelledby="onboarding-title" className="surface min-w-0">
                    <m.div
                        key={currentStep}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-5 sm:p-8"
                    >
                        <h1
                            id="onboarding-title"
                            ref={headingRef}
                            tabIndex={-1}
                            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 outline-none sm:text-[26px]"
                        >
                            {currentStep === "role" && user?.username
                                ? `Bienvenue, ${user.username}. ${meta.title}`
                                : meta.title}
                        </h1>
                        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{meta.description}</p>

                        {error && (
                            <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                                {error}
                            </p>
                        )}

                        <div className="mt-7">
                            {currentStep === "role" && <RoleStep {...stepProps} />}
                            {currentStep === "identity" && <IdentityStep {...stepProps} />}
                            {currentStep === "domains" && <DomainsStep {...stepProps} />}
                            {currentStep === "skills" && <SkillsStep {...stepProps} />}
                            {currentStep === "situation" && <SituationStep {...stepProps} />}
                            {currentStep === "company" && <CompanyStep {...stepProps} />}
                            {currentStep === "need" && <NeedStep {...stepProps} />}
                            {currentStep === "recap" && <RecapStep {...stepProps} goTo={goTo} />}
                        </div>
                    </m.div>

                    <footer className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-8">
                        {stepIndex > 0 ? (
                            <button
                                type="button"
                                onClick={goBack}
                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            >
                                <ArrowLeft className="size-4" /> Retour
                            </button>
                        ) : <span />}
                        <div className="flex items-center gap-3">
                            {!allowed && currentStep !== "role" && (
                                <span className="hidden text-xs text-slate-500 sm:inline">Complétez les champs requis</span>
                            )}
                            <button
                                type="button"
                                onClick={goNext}
                                disabled={!allowed || submitting || !ready}
                                aria-busy={submitting}
                                className={cn(
                                    "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors disabled:cursor-not-allowed disabled:bg-slate-300",
                                    isLast ? "bg-emerald-700 hover:bg-emerald-800" : "bg-blue-700 hover:bg-blue-800",
                                )}
                            >
                                {isLast ? (
                                    submitting
                                        ? <>Enregistrement…</>
                                        : <>Terminer et ouvrir Sangisa</>
                                ) : (
                                    <>Continuer <ArrowRight className="size-4" /></>
                                )}
                            </button>
                        </div>
                    </footer>
                </section>

                {/* Aperçu en direct */}
                <aside className="hidden xl:block" aria-label="Aperçu de votre profil">
                    <div ref={previewRef} className="sticky top-26 space-y-3">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Eye className="size-3.5" /> Aperçu de votre profil
                        </p>
                        <ProfilePreview state={state} username={user?.username ?? ""} />
                        <p className="text-xs leading-relaxed text-slate-500">
                            C&apos;est ce que les autres membres verront en découvrant votre profil.
                        </p>
                    </div>
                </aside>
            </main>
        </div>
    );
}
