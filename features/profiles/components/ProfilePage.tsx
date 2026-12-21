"use client";

import { type ReactNode, useState } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, UserX } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";

import { useProfile } from "../hooks/use-profile";
import { reorderSection } from "../services/profiles-service";
import type { Achievement, Certification, Education, Experience, GeneralSkill, KeySkill, Profile, ProfileLink, SectionKey } from "../types";
import { ProfileCompletion } from "./ProfileCompletion";
import { ProfileHeader } from "./ProfileHeader";
import {
    AboutSection,
    AchievementsSection,
    CertificationsSection,
    EducationSection,
    ExperienceSection,
    GeneralSkillsSection,
    JourneyPreview,
    KeySkillsOverview,
    KeySkillsSection,
    LinksSection,
    MainCard,
    SkillsByLevel,
    SkillsSection,
} from "./ProfileSections";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const EducationDialog = dynamic(() => import("./editors/EducationDialog").then((m) => m.EducationDialog), { ssr: false });
const ExperienceDialog = dynamic(() => import("./editors/ExperienceDialog").then((m) => m.ExperienceDialog), { ssr: false });
const GeneralInfoDialog = dynamic(() => import("./editors/GeneralInfoDialog").then((m) => m.GeneralInfoDialog), { ssr: false });
const LinkDialog = dynamic(() => import("./editors/LinkDialog").then((m) => m.LinkDialog), { ssr: false });
const SkillsDialog = dynamic(() => import("./editors/SkillsDialog").then((m) => m.SkillsDialog), { ssr: false });
const GeneralSkillDialog = dynamic(() => import("./editors/GeneralSkillDialog").then((m) => m.GeneralSkillDialog), { ssr: false });
const KeySkillDialog = dynamic(() => import("./editors/KeySkillDialog").then((m) => m.KeySkillDialog), { ssr: false });
const CertificationDialog = dynamic(() => import("./editors/CertificationDialog").then((m) => m.CertificationDialog), { ssr: false });
const AchievementDialog = dynamic(() => import("./editors/AchievementDialog").then((m) => m.AchievementDialog), { ssr: false });

type ProfileTab = string; // "overview" | "competences" | "experience" | "formations" | onglets fournis

/** Onglet supplémentaire fourni par un autre module (ex. « Publications »), sans dépendance du profil. */
export interface ExtraProfileTab {
    value: string;
    label: string;
    content: ReactNode;
}

type Dialog =
    | { kind: "general" }
    | { kind: "skills" }
    | { kind: "experience"; item: Experience | null }
    | { kind: "education"; item: Education | null }
    | { kind: "link"; item: ProfileLink | null }
    | { kind: "general-skill"; item: GeneralSkill | null }
    | { kind: "achievement"; item: Achievement | null }
    | { kind: "certification"; item: Certification | null }
    | { kind: "key-skill"; item: KeySkill | null }
    | null;

/**
 * Page de profil. Sans `username` : mon profil (éditable).
 * Avec `username` : profil public d'un membre (éditable si c'est le mien).
 */
/**
 * `aside` : contenu additionnel de la colonne latérale fourni par d'autres modules
 * (ex. organisations), sans que le profil en dépende.
 */
export function ProfilePage({ username, aside, headerExtra, extraTabs = [] }: {
    username?: string;
    aside?: ReactNode;
    /** Bloc fourni par un autre module, juste sous la carte d'identité (ex. abonnés). */
    headerExtra?: ReactNode;
    extraTabs?: ExtraProfileTab[];
}) {
    const { profile, setProfile, status, error, reload } = useProfile(username);

    if (status === "loading") return <ProfileSkeleton />;
    if (status === "not-found") {
        return (
            <div className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3 surface p-10 text-center">
                <UserX className="size-8 text-slate-400" />
                <h1 className="font-display text-lg font-semibold text-slate-900">Profil introuvable</h1>
                <p className="text-sm text-slate-600">Ce membre n&apos;existe pas ou son compte n&apos;est plus actif.</p>
                <Link href="/home" className="text-sm font-medium text-blue-700 hover:underline">Retour à l&apos;accueil</Link>
            </div>
        );
    }
    if (status === "error" || !profile) {
        return (
            <div role="alert" className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
                <AlertCircle className="size-6 text-red-600" />
                <p className="text-sm text-red-700">{error}</p>
                <button type="button" onClick={reload}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-red-700 shadow-xs hover:bg-red-100">
                    <RotateCcw className="size-4" /> Réessayer
                </button>
            </div>
        );
    }
    return <ProfileContent profile={profile} setProfile={setProfile} aside={aside} headerExtra={headerExtra} extraTabs={extraTabs} />;
}

function ProfileContent({ profile, setProfile, aside, headerExtra, extraTabs }: {
    profile: Profile;
    setProfile: (p: Profile) => void;
    aside?: ReactNode;
    headerExtra?: ReactNode;
    extraTabs: ExtraProfileTab[];
}) {
    const { refresh } = useSession();
    const [dialog, setDialog] = useState<Dialog>(null);
    const [reorderError, setReorderError] = useState<string | null>(null);
    const [tab, setTab] = useState<ProfileTab>("overview");
    const isOwner = profile.is_owner;
    const close = () => setDialog(null);

    const update = (patch: Partial<Profile>) => setProfile({ ...profile, ...patch });

    function upsert<T extends { id: string }>(list: T[], item: T): T[] {
        return list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
    }

    /** Réordonne localement tout de suite, puis enregistre ; annule en cas d'échec. */
    async function reorder<K extends SectionKey>(section: K, items: Profile[K]) {
        const previous = profile[section];
        setReorderError(null);
        update({ [section]: items } as Partial<Profile>);
        try {
            await reorderSection(section, items.map((item) => item.id));
        } catch (err) {
            update({ [section]: previous } as Partial<Profile>);
            setReorderError(getErrorMessage(err));
        }
    }

    const goToStep = (key: string) => {
        if (key === "avatar") {
            document.querySelector<HTMLButtonElement>('[aria-label="Changer la photo de profil"]')?.click();
        } else if (key === "headline" || key === "bio") setDialog({ kind: "general" });
        else if (key === "skills") setDialog({ kind: "skills" });
        else if (key === "experiences") { setTab("experience"); setDialog({ kind: "experience", item: null }); }
        else if (key === "educations") { setTab("formations"); setDialog({ kind: "education", item: null }); }
        else if (key === "links") setDialog({ kind: "link", item: null });
    };

    const topSkills = profile.skills.slice(0, 8);
    const overviewEmpty = !isOwner && topSkills.length === 0 && profile.key_skills.length === 0
        && profile.experiences.length === 0 && profile.educations.length === 0;

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {reorderError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{reorderError}</p>}

            {/* Deux colonnes façon GitHub : identité à gauche, contenu à onglets à droite */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <aside className="space-y-5 lg:col-span-4">
                    <ProfileHeader profile={profile} onEdit={() => setDialog({ kind: "general" })}
                        onChange={(p) => { setProfile(p); void refresh(); }} />
                    {headerExtra}
                    <AboutSection profile={profile} onEdit={() => setDialog({ kind: "general" })} />
                    <SkillsSection skills={profile.skills} isOwner={isOwner} onEdit={() => setDialog({ kind: "skills" })} />
                    <LinksSection items={profile.links} isOwner={isOwner}
                        onAdd={() => setDialog({ kind: "link", item: null })}
                        onEdit={(item) => setDialog({ kind: "link", item })}
                        onReorder={(items) => void reorder("links", items)} />
                    {aside}
                </aside>

                <div className="lg:col-span-8">
                    <Tabs value={tab} onValueChange={(value) => setTab(value as ProfileTab)} className="w-full space-y-4">
                        <TabsList className="surface w-full p-1.5 group-data-horizontal/tabs:h-12 no-scrollbar max-lg:justify-start max-lg:overflow-x-auto max-lg:*:flex-none max-lg:*:px-3">
                            <TabsTrigger value="overview">Vue d&apos;ensemble</TabsTrigger>
                            <TabsTrigger value="competences">Compétences <Count n={profile.key_skills.length + profile.skills.length + profile.general_skills.length} /></TabsTrigger>
                            <TabsTrigger value="experience">Expériences <Count n={profile.experiences.length + profile.achievements.length} /></TabsTrigger>
                            <TabsTrigger value="formations">Formations <Count n={profile.educations.length + profile.certifications.length} /></TabsTrigger>
                            {extraTabs.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
                        </TabsList>

                        <TabsContent value="overview" className="space-y-5">
                            {isOwner && <ProfileCompletion profile={profile} onStep={goToStep} />}
                            <KeySkillsOverview items={profile.key_skills} isOwner={isOwner}
                                onAdd={() => setDialog({ kind: "key-skill", item: null })}
                                onOpen={() => setTab("competences")} />
                            {topSkills.length > 0 && (
                                <MainCard id="top-skills" title="Compétences principales">
                                    <ul className="flex flex-wrap gap-2">
                                        {topSkills.map((s) => (
                                            <li key={s.id} className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800">
                                                {s.technology.name}
                                                <span className="ml-1.5 text-slate-400">· {s.level_label}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </MainCard>
                            )}
                            <JourneyPreview profile={profile} onOpen={setTab} />
                            {overviewEmpty && (
                                <p className="surface p-8 text-center text-sm text-slate-500">
                                    {profile.user.display_name} n&apos;a pas encore complété son profil.
                                </p>
                            )}
                        </TabsContent>

                        <TabsContent value="competences" className="space-y-5">
                            <KeySkillsSection items={profile.key_skills} isOwner={isOwner}
                                onAdd={() => setDialog({ kind: "key-skill", item: null })}
                                onEdit={(item) => setDialog({ kind: "key-skill", item })}
                                onReorder={(items) => void reorder("key_skills", items)} />
                            <SkillsByLevel skills={profile.skills} isOwner={isOwner} onEdit={() => setDialog({ kind: "skills" })} />
                            <GeneralSkillsSection items={profile.general_skills} isOwner={isOwner}
                                onAdd={() => setDialog({ kind: "general-skill", item: null })}
                                onEdit={(item) => setDialog({ kind: "general-skill", item })}
                                onReorder={(items) => void reorder("general_skills", items)} />
                        </TabsContent>

                        <TabsContent value="experience" className="space-y-5">
                            <ExperienceSection items={profile.experiences} isOwner={isOwner}
                                onAdd={() => setDialog({ kind: "experience", item: null })}
                                onEdit={(item) => setDialog({ kind: "experience", item })}
                                onReorder={(items) => void reorder("experiences", items)} />
                            <AchievementsSection items={profile.achievements} isOwner={isOwner}
                                onAdd={() => setDialog({ kind: "achievement", item: null })}
                                onEdit={(item) => setDialog({ kind: "achievement", item })}
                                onReorder={(items) => void reorder("achievements", items)} />
                        </TabsContent>

                        <TabsContent value="formations" className="space-y-5">
                            <EducationSection items={profile.educations} isOwner={isOwner}
                                onAdd={() => setDialog({ kind: "education", item: null })}
                                onEdit={(item) => setDialog({ kind: "education", item })}
                                onReorder={(items) => void reorder("educations", items)} />
                            <CertificationsSection items={profile.certifications} isOwner={isOwner}
                                onAdd={() => setDialog({ kind: "certification", item: null })}
                                onEdit={(item) => setDialog({ kind: "certification", item })}
                                onReorder={(items) => void reorder("certifications", items)} />
                        </TabsContent>

                        {extraTabs.map((t) => <TabsContent key={t.value} value={t.value}>{t.content}</TabsContent>)}
                    </Tabs>
                </div>
            </div>

            {isOwner && (
                <>
                    <GeneralInfoDialog profile={profile} open={dialog?.kind === "general"} onClose={close} onSaved={setProfile} />
                    <SkillsDialog skills={profile.skills} open={dialog?.kind === "skills"} onClose={close}
                        onSaved={(skills) => update({ skills })} />
                    <ExperienceDialog item={dialog?.kind === "experience" ? dialog.item : null} open={dialog?.kind === "experience"} onClose={close}
                        onSaved={(item) => update({ experiences: upsert(profile.experiences, item) })}
                        onDeleted={(id) => update({ experiences: profile.experiences.filter((x) => x.id !== id) })} />
                    <EducationDialog item={dialog?.kind === "education" ? dialog.item : null} open={dialog?.kind === "education"} onClose={close}
                        onSaved={(item) => update({ educations: upsert(profile.educations, item) })}
                        onDeleted={(id) => update({ educations: profile.educations.filter((x) => x.id !== id) })} />
                    <LinkDialog item={dialog?.kind === "link" ? dialog.item : null} open={dialog?.kind === "link"} onClose={close}
                        onSaved={(item) => update({ links: upsert(profile.links, item) })}
                        onDeleted={(id) => update({ links: profile.links.filter((x) => x.id !== id) })} />
                    <GeneralSkillDialog item={dialog?.kind === "general-skill" ? dialog.item : null} open={dialog?.kind === "general-skill"} onClose={close}
                        onSaved={(item) => update({ general_skills: upsert(profile.general_skills, item) })}
                        onDeleted={(id) => update({ general_skills: profile.general_skills.filter((x) => x.id !== id) })} />
                    <AchievementDialog item={dialog?.kind === "achievement" ? dialog.item : null} open={dialog?.kind === "achievement"} onClose={close}
                        onSaved={(item) => update({ achievements: upsert(profile.achievements, item) })}
                        onDeleted={(id) => update({ achievements: profile.achievements.filter((x) => x.id !== id) })} />
                    <KeySkillDialog item={dialog?.kind === "key-skill" ? dialog.item : null} open={dialog?.kind === "key-skill"} onClose={close}
                        onSaved={(item) => update({ key_skills: upsert(profile.key_skills, item) })}
                        onDeleted={(id) => update({ key_skills: profile.key_skills.filter((x) => x.id !== id) })} />
                    <CertificationDialog item={dialog?.kind === "certification" ? dialog.item : null} open={dialog?.kind === "certification"} onClose={close}
                        onSaved={(item) => update({ certifications: upsert(profile.certifications, item) })}
                        onDeleted={(id) => update({ certifications: profile.certifications.filter((x) => x.id !== id) })} />
                </>
            )}
        </div>
    );
}

function Count({ n }: { n: number }) {
    return <span className="font-mono text-[11px] text-slate-400 tabular-nums">{n}</span>;
}

export function ProfileSkeleton() {
    return (
        <div className="skeleton-enter mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8" aria-busy="true" role="status" aria-label="Chargement du profil">
            <div className="space-y-5 lg:col-span-4">
                <div className="h-96 skeleton rounded-xl" />
                <div className="h-40 skeleton rounded-xl" />
            </div>
            <div className="space-y-4 lg:col-span-8">
                <div className="h-8 skeleton rounded-lg" />
                <div className="h-64 skeleton rounded-xl" />
            </div>
        </div>
    );
}
