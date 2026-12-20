'use client';

import { useMemo, useState, type ComponentType } from 'react';
import Link, { useLinkStatus } from 'next/link';
import { Popover } from '@base-ui/react/popover';
import {
    Airplay,
    Bookmark,
    Briefcase,
    Building2,
    Cpu,
    FolderGit2,
    FolderPlus,
    Kanban,
    Landmark,
    LayoutDashboard,
    LayoutGrid,
    ListChecks,
    MessagesSquare,
    PenSquare,
    Plane,
    Rocket,
    Search,
    Server,
    Target,
    Terminal,
    UserSearch,
    Users,
    UsersRound,
    type LucideProps,
} from 'lucide-react';

type Icon = ComponentType<LucideProps>;
type Entry = { title: string; desc: string; href: string; icon: Icon; color: string };

/** Colonne « Menu » : tout Sangisa, par thème. */
const SECTIONS: { title: string; items: Entry[] }[] = [
    {
        title: 'Opportunités',
        items: [
            { title: 'Missions & Emplois', desc: 'Missions, appels à projets, offres d’emploi et collaborations.', href: '/opportunites', icon: Briefcase, color: 'text-blue-600' },
            { title: 'Équipes & Collaborations', desc: 'Constituer des équipes pluridisciplinaires et gérer vos invitations.', href: '/opportunites/equipes', icon: UsersRound, color: 'text-violet-600' },
            { title: 'Mes activités pro', desc: 'Suivre vos participations, candidatures, favoris et publications.', href: '/opportunites/activites', icon: ListChecks, color: 'text-emerald-600' },
            { title: 'Tableau de recrutement', desc: 'Suivre les candidatures reçues, étape par étape.', href: '/opportunites/recrutement', icon: Kanban, color: 'text-amber-600' },
        ],
    },
    {
        title: 'API',
        items: [
            { title: 'Explorer les API', desc: 'Parcourir le catalogue REST, GraphQL et SOAP.', href: '/explore', icon: Server, color: 'text-blue-600' },
            { title: 'Fournisseurs', desc: 'Découvrir les éditeurs et équipes vérifiés.', href: '/explore/providers', icon: Building2, color: 'text-indigo-600' },
            { title: 'API Playground', desc: 'Tester un appel d’API directement dans le navigateur.', href: '/explore/playground', icon: Terminal, color: 'text-slate-700' },
            { title: 'Mes API & statistiques', desc: 'Gérer vos API publiées et suivre leur audience.', href: '/explore/my-apis', icon: LayoutDashboard, color: 'text-sky-600' },
            { title: 'Mes collections', desc: 'Retrouver les API que vous avez rangées.', href: '/explore/collections', icon: Bookmark, color: 'text-rose-600' },
        ],
    },
    {
        title: 'Communauté',
        items: [
            { title: 'Projets collaboratifs', desc: 'Suivre l’avancement et les dépôts communautaires.', href: '/projects', icon: FolderGit2, color: 'text-emerald-600' },
            { title: 'Échanges', desc: 'Discuter en direct par thématique technique.', href: '/echanges', icon: MessagesSquare, color: 'text-blue-600' },
            { title: 'Organisations', desc: 'Entreprises, startups, communautés et écoles de l’écosystème.', href: '/organizations', icon: Landmark, color: 'text-amber-600' },
            { title: 'Développeurs', desc: 'Trouver des développeurs par compétence ou par ville.', href: '/members', icon: UserSearch, color: 'text-violet-600' },
            { title: 'Catalogue des technologies', desc: 'Langages, frameworks et outils de la communauté.', href: '/technologies', icon: Cpu, color: 'text-slate-700' },
        ],
    },
];

/** Colonne « Créer ». */
const CREATE: { label: string; href: string; icon: Icon }[] = [
    { label: 'Publication', href: '/home#composer', icon: PenSquare },
    { label: 'Projet', href: '/projects', icon: FolderPlus },
    { label: 'API', href: '/explore/publish', icon: Rocket },
    { label: 'Mission', href: '/opportunites/missions/nouvelle', icon: Target },
    { label: 'Offre d’emploi', href: '/opportunites/emplois/nouvelle', icon: Briefcase },
    { label: 'Organisation', href: '/organizations/new', icon: Landmark },
    { label: 'Collectif', href: '/community', icon: Users },
];
const CREATE_SPLIT = 4; // trait entre « contenus » et « espaces »

/** Minuscules sans accents, pour une recherche tolérante. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Bouton « Menu » (grille) du header : tout Sangisa et les actions de création. */
export function AppMenu({ active }: { active: boolean }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const close = () => setOpen(false);

    const sections = useMemo(() => {
        const q = fold(query.trim());
        if (!q) return SECTIONS;
        return SECTIONS
            .map((section) => ({ ...section, items: section.items.filter((item) => fold(`${item.title} ${item.desc}`).includes(q)) }))
            .filter((section) => section.items.length > 0);
    }, [query]);

    return (
        <Popover.Root open={open} onOpenChange={(next) => { setOpen(next); if (!next) setQuery(''); }}>
            <Popover.Trigger
                aria-label="Menu"
                className={`my-auto flex size-10 shrink-0 items-center justify-center rounded-full outline-none transition-[background-color,color,transform] active:scale-95 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 ${open || active ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}
            >
                <LayoutGrid className="size-5" strokeWidth={2} aria-hidden="true" />
            </Popover.Trigger>

            <Popover.Portal>
                <Popover.Positioner align="end" sideOffset={8} className="isolate z-50 outline-none">
                    <Popover.Popup
                        className="flex max-h-[min(640px,calc(var(--available-height)-0.5rem))] w-[620px] max-w-[calc(100vw-1rem)] origin-(--transform-origin) flex-col rounded-xl bg-slate-50 shadow-[0_12px_28px_rgba(15,23,42,0.18),0_2px_4px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80 outline-none duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
                    >
                        {/* <Popover.Title className="px-4 pt-3 pb-2 font-display text-2xl font-bold text-slate-900">Menu</Popover.Title> */}

                        <div className="grid min-h-0 mt-3 flex-1 grid-cols-1 gap-3 overflow-y-auto px-3 pb-3 sm:grid-cols-[minmax(0,1fr)_200px] sm:grid-rows-[minmax(0,1fr)] sm:overflow-hidden">
                            {/* Colonne gauche : recherche et sections */}
                            <div className="rounded-lg bg-white p-3 shadow-sm ring-1 ring-slate-200/70 sm:min-h-0 sm:overflow-y-auto">
                                <label className="flex h-10 items-center gap-2 rounded-full bg-slate-100 px-3 text-slate-500 focus-within:ring-2 focus-within:ring-blue-700/40">
                                    <Search className="size-4 shrink-0" aria-hidden="true" />
                                    <input
                                        type="search"
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Rechercher dans le menu"
                                        aria-label="Rechercher dans le menu"
                                        className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500"
                                    />
                                </label>

                                {sections.length === 0 && (
                                    <p className="px-2 pt-6 pb-4 text-center text-sm text-slate-500">Aucun résultat pour « {query.trim()} ».</p>
                                )}

                                {sections.map((section, index) => (
                                    <section key={section.title} className={index > 0 ? 'mt-2 border-t border-slate-200 pt-3' : 'mt-3'}>
                                        <h3 className="px-2 pb-1 font-display text-base font-semibold text-slate-900">{section.title}</h3>
                                        <ul>
                                            {section.items.map((item) => (
                                                <li key={item.href}>
                                                    <Link href={item.href} onClick={close}
                                                        className="flex items-start gap-3 rounded-lg px-2 py-2 transition-[background-color,transform] hover:bg-slate-100 active:scale-[0.99] focus-visible:bg-slate-100 focus-visible:outline-none">
                                                        <item.icon className={`mt-0.5 size-6 shrink-0 ${item.color}`} strokeWidth={2} aria-hidden="true" />
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block text-sm font-semibold text-slate-900">{item.title}</span>
                                                            <span className="mt-0.5 block text-xs leading-snug text-slate-500">{item.desc}</span>
                                                        </span>
                                                        <PendingDot />
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </section>
                                ))}
                            </div>

                            {/* Colonne droite : créer */}
                            <div className="self-start flex flex-col gap-3">
                                <div className='rounded-lg bg-white p-3 shadow-sm ring-1 ring-slate-200/70'>
                                    <ul>
                                        <li>
                                            <Link href="/activites" onClick={close}
                                                className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-900 transition-[background-color,transform] hover:bg-slate-100 active:scale-[0.98] focus-visible:bg-slate-100 focus-visible:outline-none">
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-900">
                                                    <Airplay className="size-[18px]" aria-hidden="true" />
                                                </span>
                                                <span className="min-w-0 flex-1">Mes activités</span>
                                                <PendingDot />
                                            </Link>
                                        </li>
                                    </ul>
                                </div>
                                <div className='rounded-lg bg-white p-3 shadow-sm ring-1 ring-slate-200/70'>
                                    <h3 className="px-2 pb-1 font-display text-lg font-bold text-slate-900">Créer</h3>
                                    <ul>
                                        {CREATE.map((item, index) => (
                                            <li key={item.label} className={index === CREATE_SPLIT ? 'mt-1 border-t border-slate-200 pt-1' : undefined}>
                                                <Link href={item.href} onClick={close}
                                                    className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-900 transition-[background-color,transform] hover:bg-slate-100 active:scale-[0.98] focus-visible:bg-slate-100 focus-visible:outline-none">
                                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-900">
                                                        <item.icon className="size-[18px]" aria-hidden="true" />
                                                    </span>
                                                    <span className="min-w-0 flex-1">{item.label}</span>
                                                    <PendingDot />
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </Popover.Popup>
                </Popover.Positioner>
            </Popover.Portal>
        </Popover.Root>
    );
}

/** Petit point à droite d'un lien pendant le chargement de sa page. */
function PendingDot() {
    const { pending } = useLinkStatus();
    return (
        <span aria-hidden="true"
            className={`link-pending-dot my-auto ml-auto size-1.5 shrink-0 rounded-full bg-blue-600 ${pending ? 'is-pending' : ''}`} />
    );
}
