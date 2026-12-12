'use client';

import React, { useMemo, useState } from 'react';
import {
    Award,
    BookOpen,
    Briefcase,
    Check,
    Code2,
    Copy,
    Edit3,
    ExternalLink,
    FolderGit2,
    Globe,
    GraduationCap,
    Layers,
    Link2,
    LogOut,
    MapPin,
    MessageSquare,
    Plus,
    Share2,
    Sparkles,
    Star,
    Trash2,
    UserCheck,
    UserPlus,
    Users,
    Webhook,
    X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { ApiCard } from '@/components/ApiCard';
import { PostCard } from '@/components/PostCard';
import {
    API_CATALOG,
    CURRENT_USER,
    DEVELOPER_PROJECTS,
    FEED_POSTS,
    SUGGESTED_DEVELOPERS,
    type Developer,
    type DeveloperEducation,
    type DeveloperExperience,
    type DeveloperLanguageStat,
    type PostItem,
} from '@/data/sangisaData';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

type ProfileTab =
    | 'overview'
    | 'apis'
    | 'projects'
    | 'publications'
    | 'experience'
    | 'network';

type BannerTone = NonNullable<Developer['bannerTone']>;

const BANNER_STYLES: Record<
    BannerTone,
    { label: string; gradient: string; accent: string }
> = {
    blue: {
        label: 'Bleu Sangisa',
        gradient: 'from-blue-950 via-blue-800 to-blue-600',
        accent: 'bg-blue-700',
    },
    orange: {
        label: 'Cuivre & Terracotta',
        gradient: 'from-slate-900 via-orange-700 to-amber-500',
        accent: 'bg-orange-600',
    },
    emerald: {
        label: 'Émeraude Studio',
        gradient: 'from-slate-900 via-emerald-800 to-teal-600',
        accent: 'bg-emerald-700',
    },
    slate: {
        label: 'Ardoise Technique',
        gradient: 'from-slate-950 via-slate-800 to-slate-600',
        accent: 'bg-slate-800',
    },
};

const LANG_COLORS: Record<DeveloperLanguageStat['tone'], { stroke: string; bar: string; dot: string }> = {
    blue: { stroke: '#1d4ed8', bar: 'bg-blue-700', dot: 'bg-blue-700' },
    orange: { stroke: '#ea580c', bar: 'bg-orange-600', dot: 'bg-orange-600' },
    emerald: { stroke: '#047857', bar: 'bg-emerald-700', dot: 'bg-emerald-700' },
    slate: { stroke: '#475569', bar: 'bg-slate-600', dot: 'bg-slate-600' },
};

function formatCount(count: number): string {
    return new Intl.NumberFormat('fr-FR').format(count);
}

/**
 * Grille d'activité déterministe façon GitHub (26 semaines × 7 jours).
 */
function buildContributionGrid(seedKey: string) {
    let seed = 0;
    for (let i = 0; i < seedKey.length; i += 1) {
        seed = (seed * 31 + seedKey.charCodeAt(i)) % 100000;
    }

    const weeks = 26;
    const daysPerWeek = 7;
    const grid: { week: number; day: number; level: 0 | 1 | 2 | 3 | 4; count: number; label: string }[] = [];
    const months = ['Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.'];

    for (let w = 0; w < weeks; w += 1) {
        for (let d = 0; d < daysPerWeek; d += 1) {
            seed = (seed * 1103515245 + 12345) & 0x7fffffff;
            const roll = seed % 100;
            let level: 0 | 1 | 2 | 3 | 4 = 0;
            let count = 0;
            if (roll > 78) {
                level = 4;
                count = 5 + (roll % 4);
            } else if (roll > 56) {
                level = 3;
                count = 3 + (roll % 2);
            } else if (roll > 36) {
                level = 2;
                count = 2;
            } else if (roll > 20) {
                level = 1;
                count = 1;
            }
            const monthLabel = months[Math.min(months.length - 1, Math.floor((w / weeks) * months.length))];
            grid.push({
                week: w,
                day: d,
                level,
                count,
                label: `Semaine ${w + 1} · ${monthLabel} · ${count} contribution${count > 1 ? 's' : ''}`,
            });
        }
    }
    return grid;
}

const CONTRIBUTION_CELL_CLASS: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: 'bg-slate-100 border-slate-200/70',
    1: 'bg-blue-100 border-blue-200/70',
    2: 'bg-blue-300 border-blue-400/60',
    3: 'bg-blue-600 border-blue-700/60',
    4: 'bg-blue-900 border-blue-950/60',
};

function DonutChart({ stats }: { stats: DeveloperLanguageStat[] }) {
    const total = stats.reduce((acc, item) => acc + item.percentage, 0) || 100;
    const radius = 34;
    const circumference = 2 * Math.PI * radius;

    const segments = stats.reduce<
        { item: DeveloperLanguageStat; dashArray: string; dashOffset: number }[]
    >((acc, item) => {
        const previousFraction = acc.reduce((sum, s) => sum + s.item.percentage / total, 0);
        const fraction = item.percentage / total;
        const length = fraction * circumference;
        const gap = Math.min(2, length * 0.15);
        const dashArray = `${Math.max(0, length - gap)} ${circumference}`;
        const dashOffset = -previousFraction * circumference;
        acc.push({ item, dashArray, dashOffset });
        return acc;
    }, []);

    return (
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <svg viewBox="0 0 88 88" className="h-24 w-24 -rotate-90" aria-hidden="true">
                <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="10"
                />
                {segments.map((seg) => (
                    <circle
                        key={seg.item.name}
                        cx="44"
                        cy="44"
                        r={radius}
                        fill="none"
                        stroke={LANG_COLORS[seg.item.tone].stroke}
                        strokeWidth="10"
                        strokeDasharray={seg.dashArray}
                        strokeDashoffset={seg.dashOffset}
                        strokeLinecap="butt"
                    />
                ))}
            </svg>
            <span className="absolute font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                {stats.length} stacks
            </span>
        </div>
    );
}

export function ProfileWorkspace() {
    const initialProfiles: Developer[] = useMemo(
        () => [CURRENT_USER, ...SUGGESTED_DEVELOPERS],
        [],
    );

    const [profiles, setProfiles] = useState<Developer[]>(initialProfiles);
    const [activeProfileId, setActiveProfileId] = useState<string>(CURRENT_USER.id);
    const [activeTab, setActiveTab] = useState<ProfileTab>('overview');

    // Personnalisation photo locale optionnelle (aperçu client-side)
    const [customAvatars, setCustomAvatars] = useState<Record<string, string>>({});

    // États interactifs des filtres & actions
    const [apiVisibilityFilter, setApiVisibilityFilter] = useState<'Toutes' | 'Public' | 'Privé'>('Toutes');
    const [projectStatusFilter, setProjectStatusFilter] = useState<'Tous' | 'Terminé' | 'En cours'>('Tous');
    const [starredProjectIds, setStarredProjectIds] = useState<string[]>(['proj-2']);
    const [networkTab, setNetworkTab] = useState<'followers' | 'following'>('followers');
    const [posts, setPosts] = useState<PostItem[]>(FEED_POSTS);
    const [newPostContent, setNewPostContent] = useState('');
    const [newPostTags, setNewPostTags] = useState('OpenAPI, TypeScript');

    // Partage & copie d'URL publique
    const [copiedUrl, setCopiedUrl] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [hoveredContribution, setHoveredContribution] = useState<string | null>(null);

    // Modales d'édition (uniquement sur mon profil)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editName, setEditName] = useState('');
    const [editHandle, setEditHandle] = useState('');
    const [editRole, setEditRole] = useState('');
    const [editOrg, setEditOrg] = useState('');
    const [editLocation, setEditLocation] = useState('');
    const [editBio, setEditBio] = useState('');
    const [editBannerTone, setEditBannerTone] = useState<BannerTone>('blue');
    const [editSpecialties, setEditSpecialties] = useState('');
    const [editSkills, setEditSkills] = useState('');
    const [editLanguagesText, setEditLanguagesText] = useState('');
    const [editLinksText, setEditLinksText] = useState('');

    // Formulaires optionnels Expériences & Formations
    const [showExpForm, setShowExpForm] = useState(false);
    const [expTitle, setExpTitle] = useState('');
    const [expOrg, setExpOrg] = useState('');
    const [expLoc, setExpLoc] = useState('');
    const [expPeriod, setExpPeriod] = useState('');
    const [expSummary, setExpSummary] = useState('');

    const [showEduForm, setShowEduForm] = useState(false);
    const [eduDegree, setEduDegree] = useState('');
    const [eduSchool, setEduSchool] = useState('');
    const [eduPeriod, setEduPeriod] = useState('');

    const activeProfile = useMemo(
        () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
        [profiles, activeProfileId],
    );

    const isOwnProfile = activeProfile.id === CURRENT_USER.id;
    const publicUrl = `https://sangisa.dev/${activeProfile.handle.replace(/^@/, '@')}`;
    const bannerConfig = BANNER_STYLES[activeProfile.bannerTone ?? 'blue'];
    const customAvatarUrl = customAvatars[activeProfile.id];

    // Filtrer les API exposées par ce développeur
    const profileApis = useMemo(() => {
        const matched = API_CATALOG.filter(
            (api) =>
                api.ownerHandle === activeProfile.handle ||
                api.ownerName === activeProfile.name ||
                api.ownerName === activeProfile.organization,
        );
        return matched.filter((api) =>
            apiVisibilityFilter === 'Toutes' ? true : api.visibility === apiVisibilityFilter,
        );
    }, [activeProfile, apiVisibilityFilter]);

    const totalProfileApisCount = useMemo(
        () =>
            API_CATALOG.filter(
                (api) =>
                    api.ownerHandle === activeProfile.handle ||
                    api.ownerName === activeProfile.name ||
                    api.ownerName === activeProfile.organization,
            ).length,
        [activeProfile],
    );

    // Filtrer les Projets de ce développeur
    const allProfileProjects = useMemo(
        () =>
            DEVELOPER_PROJECTS.filter(
                (proj) =>
                    proj.author.id === activeProfile.id ||
                    proj.author.handle === activeProfile.handle,
            ),
        [activeProfile],
    );

    const filteredProfileProjects = useMemo(
        () =>
            allProfileProjects.filter((proj) =>
                projectStatusFilter === 'Tous' ? true : proj.status === projectStatusFilter,
            ),
        [allProfileProjects, projectStatusFilter],
    );

    // Filtrer les Publications de ce développeur
    const profilePosts = useMemo(
        () =>
            posts.filter(
                (post) =>
                    post.author.id === activeProfile.id ||
                    post.author.handle === activeProfile.handle,
            ),
        [posts, activeProfile],
    );

    const contributionGrid = useMemo(
        () => buildContributionGrid(activeProfile.handle),
        [activeProfile.handle],
    );

    const followersList = useMemo(
        () => profiles.filter((p) => p.id !== activeProfile.id),
        [profiles, activeProfile.id],
    );

    const followingList = useMemo(
        () => profiles.filter((p) => p.id !== activeProfile.id && p.isFollowing),
        [profiles, activeProfile.id],
    );

    const handleCopyPublicUrl = async () => {
        try {
            if (typeof navigator !== 'undefined' && navigator.clipboard) {
                await navigator.clipboard.writeText(publicUrl);
            }
        } catch {
            // Fallback silencieux si clipboard bloqué en preview
        }
        setCopiedUrl(true);
        setTimeout(() => setCopiedUrl(false), 2200);
    };

    const handleToggleFollowProfile = (targetId: string) => {
        setProfiles((prev) =>
            prev.map((dev) => {
                if (dev.id !== targetId) return dev;
                const nextFollow = !dev.isFollowing;
                const baseFollowers = dev.followersCount ?? 0;
                const nextFollowersCount = Math.max(0, baseFollowers + (nextFollow ? 1 : -1));
                return {
                    ...dev,
                    isFollowing: nextFollow,
                    followersCount: nextFollowersCount,
                    followers: formatCount(nextFollowersCount),
                };
            }),
        );
    };

    const openEditModal = () => {
        setEditName(activeProfile.name);
        setEditHandle(activeProfile.handle);
        setEditRole(activeProfile.role);
        setEditOrg(activeProfile.organization);
        setEditLocation(activeProfile.location ?? '');
        setEditBio(activeProfile.bio);
        setEditBannerTone(activeProfile.bannerTone ?? 'blue');
        setEditSpecialties((activeProfile.specialties ?? []).join('\n'));
        setEditSkills(activeProfile.skills.join(', '));
        setEditLanguagesText(
            (activeProfile.languagesAndFrameworks ?? [])
                .map((l) => `${l.name} | ${l.category} | ${l.percentage}`)
                .join('\n'),
        );
        setEditLinksText(
            activeProfile.links.map((l) => `${l.label} | ${l.url}`).join('\n'),
        );
        setIsEditModalOpen(true);
    };

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        const tones: DeveloperLanguageStat['tone'][] = ['blue', 'orange', 'emerald', 'slate'];
        const parsedLangs: DeveloperLanguageStat[] = editLanguagesText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line, index) => {
                const [rawName, rawCat, rawPct] = line.split('|').map((s) => s.trim());
                const pct = Math.min(100, Math.max(1, Number.parseInt(rawPct ?? '20', 10) || 20));
                const category: DeveloperLanguageStat['category'] =
                    rawCat === 'Langage' || rawCat === 'Base & Infra' ? rawCat : 'Framework';
                return {
                    name: rawName || 'TypeScript',
                    category,
                    percentage: pct,
                    tone: tones[index % tones.length],
                };
            });

        const parsedLinks = editLinksText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
                const [label, url] = line.split('|').map((s) => s.trim());
                const safeLabel = label || url || 'Lien professionnel';
                const safeUrl = url || (safeLabel.startsWith('http') ? safeLabel : `https://${safeLabel}`);
                return { label: safeLabel, url: safeUrl };
            });

        const normalizedHandle = editHandle.trim().startsWith('@')
            ? editHandle.trim()
            : `@${editHandle.trim() || 'dev'}`;

        const initials = editName
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('');

        setProfiles((prev) =>
            prev.map((dev) =>
                dev.id === activeProfile.id
                    ? {
                        ...dev,
                        name: editName.trim() || dev.name,
                        handle: normalizedHandle,
                        initials: initials || dev.initials,
                        role: editRole.trim() || dev.role,
                        organization: editOrg.trim(),
                        location: editLocation.trim() ? editLocation.trim() : undefined,
                        bio: editBio.trim(),
                        bannerTone: editBannerTone,
                        specialties: editSpecialties
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        skills: editSkills
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        languagesAndFrameworks:
                            parsedLangs.length > 0 ? parsedLangs : dev.languagesAndFrameworks,
                        links: parsedLinks,
                    }
                    : dev,
            ),
        );
        setIsEditModalOpen(false);
    };

    const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setCustomAvatars((prev) => ({ ...prev, [activeProfile.id]: reader.result as string }));
            }
        };
        reader.readAsDataURL(file);
    };

    const handleAddExperience = (e: React.FormEvent) => {
        e.preventDefault();
        if (!expTitle.trim() || !expOrg.trim()) return;
        const entry: DeveloperExperience = {
            id: `exp-${Date.now()}`,
            title: expTitle.trim(),
            organization: expOrg.trim(),
            location: expLoc.trim(),
            period: expPeriod.trim() || 'En cours',
            summary: expSummary.trim(),
        };
        setProfiles((prev) =>
            prev.map((dev) =>
                dev.id === activeProfile.id
                    ? { ...dev, experiences: [entry, ...(dev.experiences ?? [])] }
                    : dev,
            ),
        );
        setExpTitle('');
        setExpOrg('');
        setExpLoc('');
        setExpPeriod('');
        setExpSummary('');
        setShowExpForm(false);
    };

    const handleRemoveExperience = (expId: string) => {
        setProfiles((prev) =>
            prev.map((dev) =>
                dev.id === activeProfile.id
                    ? { ...dev, experiences: (dev.experiences ?? []).filter((e) => e.id !== expId) }
                    : dev,
            ),
        );
    };

    const handleAddEducation = (e: React.FormEvent) => {
        e.preventDefault();
        if (!eduDegree.trim() || !eduSchool.trim()) return;
        const entry: DeveloperEducation = {
            id: `edu-${Date.now()}`,
            degree: eduDegree.trim(),
            school: eduSchool.trim(),
            period: eduPeriod.trim() || 'Diplôme obtenu',
        };
        setProfiles((prev) =>
            prev.map((dev) =>
                dev.id === activeProfile.id
                    ? { ...dev, education: [entry, ...(dev.education ?? [])] }
                    : dev,
            ),
        );
        setEduDegree('');
        setEduSchool('');
        setEduPeriod('');
        setShowEduForm(false);
    };

    const handleRemoveEducation = (eduId: string) => {
        setProfiles((prev) =>
            prev.map((dev) =>
                dev.id === activeProfile.id
                    ? { ...dev, education: (dev.education ?? []).filter((ed) => ed.id !== eduId) }
                    : dev,
            ),
        );
    };

    const handlePublishFromProfile = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPostContent.trim()) return;
        const tags = newPostTags
            .split(',')
            .map((t) => t.trim().replace(/^#/, ''))
            .filter(Boolean);
        const created: PostItem = {
            id: `post-profile-${Date.now()}`,
            type: 'classic',
            typeLabel: 'Note technique',
            author: activeProfile,
            publishedAt: "À l'instant",
            content: newPostContent.trim(),
            tags: tags.length > 0 ? tags : ['Sangisa', 'Dev'],
            likes: 1,
            comments: 0,
            shares: 0,
            saved: false,
        };
        setPosts((prev) => [created, ...prev]);
        setNewPostContent('');
    };

    const toggleProjectStar = (projectId: string) => {
        setStarredProjectIds((prev) =>
            prev.includes(projectId) ? prev.filter((id) => id !== projectId) : [...prev, projectId],
        );
    };

    const experiences = activeProfile.experiences ?? [];
    const education = activeProfile.education ?? [];
    const specialties = activeProfile.specialties ?? [];
    const languages = activeProfile.languagesAndFrameworks ?? [];

    const tabs: { id: ProfileTab; label: string; count?: number; icon: React.ReactNode }[] = [
        {
            id: 'overview',
            label: "Vue d'ensemble",
            icon: <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />,
        },
        {
            id: 'apis',
            label: 'API exposées',
            count: totalProfileApisCount,
            icon: <Webhook className="h-3.5 w-3.5" aria-hidden="true" />,
        },
        {
            id: 'projects',
            label: 'Projets',
            count: allProfileProjects.length,
            icon: <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />,
        },
        {
            id: 'publications',
            label: 'Publications',
            count: profilePosts.length,
            icon: <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />,
        },
        {
            id: 'experience',
            label: 'Expériences & Formations',
            count: experiences.length + education.length,
            icon: <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />,
        },
        {
            id: 'network',
            label: 'Abonnés & Abonnements',
            icon: <Users className="h-3.5 w-3.5" aria-hidden="true" />,
        },
    ];

    return (
        <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
            {/* Barre de bascule Portfolio Public (comparer son profil et les profils publics de la communauté) */}
            {/* <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">
            Portfolio public :
          </span>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {profiles.map((dev) => {
              const selected = dev.id === activeProfile.id;
              return (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => {
                    setActiveProfileId(dev.id);
                    setActiveTab('overview');
                  }}
                  className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {dev.id === CURRENT_USER.id ? 'Mon profil' : dev.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
            <Globe className="h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
            <span className="truncate font-mono text-[11px] text-slate-700">
              {publicUrl}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyPublicUrl}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {copiedUrl ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span className="text-emerald-700">Lien copié</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Copier</span>
              </>
            )}
          </button>
        </div>
      </div> */}

            {/* Corps principal 2 colonnes (Sidebar Portfolio GitHub à gauche + Workspace dynamique à droite) */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Colonne latérale gauche : Identité, Bio, Localisation facultative, Spécialités, Compétences, Langages, Réseau, Liens */}
                <aside className="space-y-5 lg:col-span-4">

                    {/* En-tête Portfolio style GitHub / Sangisa : Bannière + Avatar + Identité + Onglets */}
                    <section className="overflow-hidden rounded-xl p-4 border border-slate-200 bg-white">
                        {/* Bannière personnalisable */}
                        <div
                            className={`relative z-0 h-36 w-full rounded-md overflow-hidden bg-gradient-to-r ${bannerConfig.gradient} sm:h-44`}
                        >
                            <svg
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <defs>
                                    <pattern
                                        id="sangisa-grid"
                                        width="32"
                                        height="32"
                                        patternUnits="userSpaceOnUse"
                                    >
                                        <path
                                            d="M 32 0 L 0 0 0 32"
                                            fill="none"
                                            stroke="white"
                                            strokeWidth="1"
                                        />
                                    </pattern>
                                </defs>
                                <rect width="100%" height="100%" fill="url(#sangisa-grid)" />
                            </svg>
                        </div>

                        {/* Bloc Identité & Actions principales */}
                        <div className="relative z-10 bg-white px-6 pt-3 pb-0 sm:pt-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
                                <div className="relative z-20 -mt-14 w-fit shrink-0 rounded-full bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80 sm:-mt-16">
                                    {customAvatarUrl ? (
                                        <img
                                            src={customAvatarUrl}
                                            alt={activeProfile.name}
                                            referrerPolicy="no-referrer"
                                            className="h-20 w-20 rounded-full border border-slate-200 object-cover"
                                        />
                                    ) : (
                                        <Avatar
                                            initials={activeProfile.initials}
                                            name={activeProfile.name}
                                            tone={activeProfile.avatarTone}
                                            size="xl"
                                        />
                                    )}
                                </div>

                                <div className="pt-0.5 pb-1">
                                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                                        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                                            {activeProfile.name}
                                        </h1>
                                        <span className="font-mono text-sm font-medium text-slate-500">
                                            {activeProfile.handle}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <p className="my-5 text-sm font-medium text-slate-600">
                                {activeProfile.role}
                                {activeProfile.organization ? ` · ${activeProfile.organization}` : ''}
                            </p>

                            {/* Barre d'onglets style GitHub */}
                            {/* <nav
            aria-label="Sections du portfolio développeur"
            className="mt-6 flex items-center gap-1 overflow-x-auto border-t border-slate-100 pt-1"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 border-b-2 px-3.5 py-3 text-xs font-medium transition-colors ${isActive
                      ? 'border-blue-700 font-semibold text-blue-700'
                      : 'border-transparent text-slate-600 hover:border-slate-200 hover:text-slate-900'
                    }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${isActive ? 'text-blue-700' : 'text-slate-400'
                        }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav> */}
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 w-full">
                            <button
                                type="button"
                                onClick={() => setIsShareModalOpen(true)}
                                className="w-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                            >
                                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Partager le profil</span>
                            </button>

                            {/* <Button variant="outline">
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Partager le profil</span>
              </Button> */}

                            {isOwnProfile ? (
                                <>
                                    {/* <button
                      type="button"
                      onClick={openEditModal}
                      className="w-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Modifier le profil</span>
                    </button> */}
                                    <Button variant="auth" className="w-full">
                                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Modifier le profil</span>
                                    </Button>
                                    {/* <a
                      href="/login"
                      className="md:col-span-2 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Se déconnecter</span>
                    </a> */}
                                </>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => handleToggleFollowProfile(activeProfile.id)}
                                    className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${activeProfile.isFollowing
                                        ? 'border border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200'
                                        : 'bg-blue-700 text-white hover:bg-blue-800'
                                        }`}
                                >
                                    {activeProfile.isFollowing ? (
                                        <>
                                            <UserCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                                            <span>Abonné</span>
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Suivre ce développeur</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </section>

                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <h2 className="font-display text-sm font-semibold text-slate-900">
                            Présentation
                        </h2>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                            {activeProfile.bio || 'Aucune présentation ajoutée pour le moment.'}
                        </p>

                        {/* Métadonnées de profil sobre sans pilules */}
                        <dl className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                            {activeProfile.organization && (
                                <div className="flex items-center gap-2">
                                    <Briefcase className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                                    <dt className="sr-only">Organisation</dt>
                                    <dd className="font-medium text-slate-800">{activeProfile.organization}</dd>
                                </div>
                            )}

                            {activeProfile.location && (
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                                    <dt className="sr-only">Localisation</dt>
                                    <dd>{activeProfile.location}</dd>
                                </div>
                            )}

                            <div className="flex items-center gap-2">
                                <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                                <dt className="sr-only">Abonnés et abonnements</dt>
                                <dd className="tabular-nums">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNetworkTab('followers');
                                            setActiveTab('network');
                                        }}
                                        className="hover:text-blue-700 hover:underline"
                                    >
                                        <strong className="font-semibold text-slate-900">
                                            {activeProfile.followers}
                                        </strong>{' '}
                                        abonnés
                                    </button>
                                    <span aria-hidden="true" className="mx-1.5 text-slate-300">
                                        ·
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNetworkTab('following');
                                            setActiveTab('network');
                                        }}
                                        className="hover:text-blue-700 hover:underline"
                                    >
                                        <strong className="font-semibold text-slate-900">
                                            {activeProfile.following}
                                        </strong>{' '}
                                        abonnements
                                    </button>
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {/* Spécialités */}
                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="font-display text-sm font-semibold text-slate-900">
                                Spécialités
                            </h2>
                            {isOwnProfile && (
                                <button
                                    type="button"
                                    onClick={openEditModal}
                                    className="text-xs font-medium text-blue-700 hover:underline"
                                >
                                    Éditer
                                </button>
                            )}
                        </div>
                        {specialties.length > 0 ? (
                            <ul className="mt-3 space-y-2 text-xs text-slate-700">
                                {specialties.map((spec) => (
                                    <li key={spec} className="flex items-start gap-2">
                                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" aria-hidden="true" />
                                        <span className="leading-snug">{spec}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-2.5 text-xs text-slate-500">
                                Aucune spécialité renseignée.
                            </p>
                        )}
                    </section>

                    {/* Compétences techniques */}
                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <h2 className="font-display text-sm font-semibold text-slate-900">
                            Compétences techniques
                        </h2>
                        <p className="mt-3 text-xs leading-relaxed text-slate-700">
                            {activeProfile.skills.join(' · ')}
                        </p>
                    </section>

                    {/* Langages et frameworks */}
                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <h2 className="font-display text-sm font-semibold text-slate-900">
                            Langages &amp; Frameworks
                        </h2>
                        <div className="mt-3.5 space-y-3">
                            {languages.map((lang) => (
                                <div key={lang.name}>
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="font-medium text-slate-800">{lang.name}</span>
                                        <span className="font-mono text-slate-500 tabular-nums">
                                            {lang.percentage}%
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-100">
                                        <div
                                            className={`h-full ${LANG_COLORS[lang.tone].bar}`}
                                            style={{ width: `${lang.percentage}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Liens professionnels */}
                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="font-display text-sm font-semibold text-slate-900">
                                Liens professionnels
                            </h2>
                            {isOwnProfile && (
                                <button
                                    type="button"
                                    onClick={openEditModal}
                                    className="text-xs font-medium text-blue-700 hover:underline"
                                >
                                    Gérer
                                </button>
                            )}
                        </div>
                        {activeProfile.links.length > 0 ? (
                            <ul className="mt-3 space-y-2.5 text-xs">
                                {activeProfile.links.map((link) => (
                                    <li key={`${link.label}-${link.url}`}>
                                        <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 font-medium text-blue-700 hover:underline"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                            <span className="truncate">{link.label}</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-2.5 text-xs text-slate-500">Aucun lien externe renseigné.</p>
                        )}
                    </section>
                </aside>

                {/* Colonne principale droite : Vue dynamique selon l'onglet */}
                <div className="lg:col-span-8">
                    <Tabs defaultValue="overview" className="w-full space-y-6">
                        <TabsList className="w-full">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="competances">Competances</TabsTrigger>
                            <TabsTrigger value="experience">Experience</TabsTrigger>
                            <TabsTrigger value="projects">Projects</TabsTrigger>
                            <TabsTrigger value="formations">Formations</TabsTrigger>
                            {/* <TabsTrigger value="apis">Apis</TabsTrigger>
              <TabsTrigger value="publications">Publications</TabsTrigger>
              <TabsTrigger value="network">Network</TabsTrigger> */}
                        </TabsList>
                        <TabsContent value="overview" className="space-y-6">
                            <>
                                {/* Rangée 1 : À la une (3 cartes Highlights) */}
                                {activeProfile.highlights && (
                                    <section aria-label="À la une sur le portfolio">
                                        <div className="mb-3 flex items-center justify-between">
                                            <h2 className="font-display text-base font-semibold text-slate-900">
                                                À la une
                                            </h2>
                                            <span className="text-xs text-slate-500">
                                                Éléments sélectionnés du portfolio
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab('publications')}
                                                className="group rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-slate-300"
                                            >
                                                <div className="flex items-center justify-between gap-2 text-xs">
                                                    <span className="font-medium text-blue-700">Publication phare</span>
                                                    <span className="font-mono text-slate-500 tabular-nums">
                                                        {activeProfile.highlights.topPostMetric}
                                                    </span>
                                                </div>
                                                <p className="mt-2 line-clamp-2 font-display text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                                                    {activeProfile.highlights.topPostTitle}
                                                </p>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setActiveTab('projects')}
                                                className="group rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-slate-300"
                                            >
                                                <div className="flex items-center justify-between gap-2 text-xs">
                                                    <span className="font-medium text-emerald-700">Projet phare</span>
                                                    <span className="font-mono text-slate-500 tabular-nums">
                                                        {activeProfile.highlights.bestProjectMetric}
                                                    </span>
                                                </div>
                                                <p className="mt-2 line-clamp-2 font-display text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                                                    {activeProfile.highlights.bestProjectName}
                                                </p>
                                            </button>

                                            <a
                                                href={`/apis/${activeProfile.highlights.featuredApiSlug}`}
                                                className="group rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-slate-300"
                                            >
                                                <div className="flex items-center justify-between gap-2 text-xs">
                                                    <span className="font-medium text-orange-600">API exposée</span>
                                                    <span className="font-mono text-slate-500 tabular-nums">
                                                        {activeProfile.highlights.featuredApiMetric}
                                                    </span>
                                                </div>
                                                <p className="mt-2 line-clamp-2 font-display text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                                                    {activeProfile.highlights.featuredApiName}
                                                </p>
                                            </a>
                                        </div>
                                    </section>
                                )}

                                {/* Rangée 2 : Synthèse technique (Donut Langages + Impact API & Communauté) */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                                        <div className="flex items-center justify-between gap-2">
                                            <h2 className="inline-flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                                                <Code2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                                                <span>Répartition Langages &amp; Frameworks</span>
                                            </h2>
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab('projects')}
                                                className="text-xs font-medium text-blue-700 hover:underline"
                                            >
                                                Voir projets
                                            </button>
                                        </div>

                                        <div className="mt-4 flex items-center gap-5">
                                            <DonutChart stats={languages} />
                                            <ul className="min-w-0 flex-1 space-y-2 text-xs">
                                                {languages.map((stat) => (
                                                    <li
                                                        key={stat.name}
                                                        className="flex items-center justify-between gap-2"
                                                    >
                                                        <span className="flex min-w-0 items-center gap-2 text-slate-700">
                                                            <span
                                                                className={`h-2 w-2 shrink-0 rounded-xs ${LANG_COLORS[stat.tone].dot}`}
                                                                aria-hidden="true"
                                                            />
                                                            <span className="truncate font-medium">{stat.name}</span>
                                                        </span>
                                                        <span className="font-mono text-slate-600 tabular-nums">
                                                            {stat.percentage}%
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {activeProfile.impactStats?.recentActivity && (
                                            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                                                <span className="font-medium text-slate-700">Activité récente :</span>{' '}
                                                {activeProfile.impactStats.recentActivity}
                                            </p>
                                        )}
                                    </section>

                                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                                        <div className="flex items-center justify-between gap-2">
                                            <h2 className="inline-flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                                                <Award className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                                                <span>Impact API &amp; Communauté</span>
                                            </h2>
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab('apis')}
                                                className="text-xs font-medium text-blue-700 hover:underline"
                                            >
                                                Catalogue API
                                            </button>
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-3">
                                            <div className="rounded-lg bg-slate-50 p-3.5">
                                                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                                                    {activeProfile.impactStats?.endpointsPublished ?? 18}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-600">
                                                    Endpoints documentés
                                                </p>
                                            </div>
                                            <div className="rounded-lg bg-slate-50 p-3.5">
                                                <p className="font-mono text-2xl font-bold text-blue-700 tabular-nums">
                                                    {activeProfile.impactStats?.apiSubscribers ?? '500+'}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-600">
                                                    Abonnés à ses API
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
                                            <span>
                                                <strong className="font-semibold text-emerald-700">
                                                    {activeProfile.impactStats?.acceptedAnswers ?? 12}
                                                </strong>{' '}
                                                solutions acceptées en Q&amp;R
                                            </span>
                                            <span>
                                                <strong className="font-semibold text-slate-900">
                                                    {activeProfile.projectsCount}
                                                </strong>{' '}
                                                projets publiés
                                            </span>
                                        </div>
                                    </section>
                                </div>

                                {/* Rangée 3 : Grille d'activité façon GitHub */}
                                <section className="rounded-xl border border-slate-200 bg-white p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <h2 className="font-display text-sm font-semibold text-slate-900">
                                                Contributions techniques sur les 6 derniers mois
                                            </h2>
                                            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                                {hoveredContribution ??
                                                    `${activeProfile.contributionsCount ?? 320} contributions (publications, réponses acceptées, mises à jour OpenAPI et projets)`}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                            <span>Moins</span>
                                            {[0, 1, 2, 3, 4].map((lvl) => (
                                                <span
                                                    key={lvl}
                                                    aria-hidden="true"
                                                    className={`h-2.5 w-2.5 rounded-[2px] border ${CONTRIBUTION_CELL_CLASS[lvl as 0 | 1 | 2 | 3 | 4]
                                                        }`}
                                                />
                                            ))}
                                            <span>Plus</span>
                                        </div>
                                    </div>

                                    <div className="mt-4 overflow-x-auto pb-1">
                                        <div
                                            className="grid min-w-[540px] grid-flow-col grid-rows-7 gap-1"
                                            role="grid"
                                            aria-label="Historique de contributions sur 26 semaines"
                                        >
                                            {contributionGrid.map((cell) => (
                                                <button
                                                    key={`${cell.week}-${cell.day}`}
                                                    type="button"
                                                    onMouseEnter={() => setHoveredContribution(cell.label)}
                                                    onFocus={() => setHoveredContribution(cell.label)}
                                                    onMouseLeave={() => setHoveredContribution(null)}
                                                    aria-label={cell.label}
                                                    className={`h-3.5 w-3.5 rounded-[3px] border transition-transform hover:scale-110 ${CONTRIBUTION_CELL_CLASS[cell.level]
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </section>

                                {/* Rangée 4 : Projets & API épinglés */}
                                <section>
                                    <div className="mb-3 flex items-center justify-between">
                                        <h2 className="font-display text-base font-semibold text-slate-900">
                                            API exposées &amp; Projets épinglés
                                        </h2>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('apis')}
                                            className="text-xs font-medium text-blue-700 hover:underline"
                                        >
                                            Tout voir →
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        {profileApis.slice(0, 2).map((api) => (
                                            <ApiCard key={api.slug} api={api} />
                                        ))}
                                        {allProfileProjects.slice(0, 2).map((proj) => {
                                            const isStarred = starredProjectIds.includes(proj.id);
                                            const displayedStars = proj.stars + (isStarred ? 1 : 0);
                                            return (
                                                <article
                                                    key={proj.id}
                                                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                                                >
                                                    <div>
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div className="min-w-0">
                                                                <p className="text-xs font-medium text-slate-500">
                                                                    {proj.category} · {proj.status}
                                                                </p>
                                                                <h3 className="mt-1 truncate font-display text-base font-semibold text-slate-900">
                                                                    <a href="/projects" className="hover:text-blue-700">
                                                                        {proj.name}
                                                                    </a>
                                                                </h3>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleProjectStar(proj.id)}
                                                                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${isStarred
                                                                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                                                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                                                    }`}
                                                            >
                                                                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                                                                <span>{displayedStars}</span>
                                                            </button>
                                                        </div>

                                                        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                                                            {proj.description}
                                                        </p>
                                                    </div>

                                                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                                                        <span className="truncate font-mono text-slate-700">
                                                            {proj.technologies.slice(0, 3).join(' · ')}
                                                        </span>
                                                        <a
                                                            href="/projects"
                                                            className="whitespace-nowrap shrink-0 font-semibold text-blue-700 hover:underline"
                                                        >
                                                            Détails →
                                                        </a>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                </section>

                                {/* Rangée 5 : Aperçu Expériences & Formations (facultatif — affiché si renseigné) */}
                                {(experiences.length > 0 || education.length > 0) && (
                                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                                        <div className="flex items-center justify-between">
                                            <h2 className="font-display text-base font-semibold text-slate-900">
                                                Expériences &amp; Formations
                                            </h2>
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab('experience')}
                                                className="text-xs font-medium text-blue-700 hover:underline"
                                            >
                                                Voir le parcours complet →
                                            </button>
                                        </div>
                                        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                                            {experiences.length > 0 && (
                                                <div className="space-y-3">
                                                    <p className="text-xs font-semibold text-slate-500">
                                                        Expériences récentes
                                                    </p>
                                                    {experiences.slice(0, 2).map((exp) => (
                                                        <div key={exp.id} className="border-t border-slate-100 pt-2.5 text-xs">
                                                            <p className="font-semibold text-slate-900">{exp.title}</p>
                                                            <p className="mt-0.5 text-slate-600">
                                                                {exp.organization}
                                                                {exp.location ? ` · ${exp.location}` : ''}
                                                            </p>
                                                            <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                                                                {exp.period}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            {education.length > 0 && (
                                                <div className="space-y-3">
                                                    <p className="text-xs font-semibold text-slate-500">Formations</p>
                                                    {education.slice(0, 2).map((edu) => (
                                                        <div key={edu.id} className="border-t border-slate-100 pt-2.5 text-xs">
                                                            <p className="font-semibold text-slate-900">{edu.degree}</p>
                                                            <p className="mt-0.5 text-slate-600">{edu.school}</p>
                                                            <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                                                                {edu.period}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </section>
                                )}
                            </>
                        </TabsContent>
                        <TabsContent value="apis">
                            <section className="space-y-4">
                                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h2 className="font-display text-base font-semibold text-slate-900">
                                            API exposées par {activeProfile.name}
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Documentation OpenAPI, endpoints testables et visibilité publique ou privée.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                                        {(['Toutes', 'Public', 'Privé'] as const).map((vis) => (
                                            <button
                                                key={vis}
                                                type="button"
                                                onClick={() => setApiVisibilityFilter(vis)}
                                                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${apiVisibilityFilter === vis
                                                    ? 'bg-white text-slate-900 shadow-xs'
                                                    : 'text-slate-600 hover:text-slate-900'
                                                    }`}
                                            >
                                                {vis}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {profileApis.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {profileApis.map((api) => (
                                            <ApiCard key={api.slug} api={api} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                                        <p className="text-sm font-medium text-slate-700">
                                            Aucune API dans ce filtre de visibilité.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setApiVisibilityFilter('Toutes')}
                                            className="mt-3 text-xs font-semibold text-blue-700 hover:underline"
                                        >
                                            Réinitialiser le filtre
                                        </button>
                                    </div>
                                )}
                            </section>
                        </TabsContent>
                        <TabsContent value="projects">
                            <section className="space-y-4">
                                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h2 className="font-display text-base font-semibold text-slate-900">
                                            Réalisations &amp; Projets techniques
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Applications, SDK et outils connectés aux API de la plateforme.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                                        {(['Tous', 'Terminé', 'En cours'] as const).map((status) => (
                                            <button
                                                key={status}
                                                type="button"
                                                onClick={() => setProjectStatusFilter(status)}
                                                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${projectStatusFilter === status
                                                    ? 'bg-white text-slate-900 shadow-xs'
                                                    : 'text-slate-600 hover:text-slate-900'
                                                    }`}
                                            >
                                                {status}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {filteredProfileProjects.length > 0 ? (
                                    <div className="space-y-4">
                                        {filteredProfileProjects.map((proj) => {
                                            const isStarred = starredProjectIds.includes(proj.id);
                                            const displayedStars = proj.stars + (isStarred ? 1 : 0);
                                            return (
                                                <article
                                                    key={proj.id}
                                                    className="rounded-xl border border-slate-200 bg-white p-5"
                                                >
                                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                                                                <span className="font-medium text-blue-700">{proj.category}</span>
                                                                <span aria-hidden="true">·</span>
                                                                <span>{proj.status}</span>
                                                                <span aria-hidden="true">·</span>
                                                                <span>{proj.updatedAt}</span>
                                                            </div>
                                                            <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                                                                {proj.name}
                                                            </h3>
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleProjectStar(proj.id)}
                                                                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${isStarred
                                                                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                                                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                                    }`}
                                                            >
                                                                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                                                                <span>{displayedStars} étoiles</span>
                                                            </button>
                                                            <a
                                                                href="/projects"
                                                                className="whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                                                            >
                                                                Journal &amp; Tests
                                                            </a>
                                                        </div>
                                                    </div>

                                                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                                        {proj.description}
                                                    </p>

                                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs">
                                                        <span className="font-mono text-slate-600">
                                                            {proj.technologies.join(' · ')}
                                                        </span>
                                                        <div className="flex flex-wrap items-center gap-4">
                                                            <a
                                                                href={proj.githubUrl}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-blue-700"
                                                            >
                                                                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                                <span>Dépôt source</span>
                                                            </a>
                                                            <a
                                                                href={proj.demoUrl}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                                                            >
                                                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                                <span>Démo en ligne</span>
                                                            </a>
                                                        </div>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                                        Aucun projet trouvé pour ce statut.
                                    </div>
                                )}
                            </section>
                        </TabsContent>
                        <TabsContent value="publications">
                            <section className="space-y-4">
                                {isOwnProfile && (
                                    <form
                                        onSubmit={handlePublishFromProfile}
                                        className="rounded-xl border border-slate-200 bg-white p-5"
                                    >
                                        <h2 className="font-display text-sm font-semibold text-slate-900">
                                            Publier une note technique sur votre portfolio
                                        </h2>
                                        <textarea
                                            rows={3}
                                            value={newPostContent}
                                            onChange={(e) => setNewPostContent(e.target.value)}
                                            placeholder="Partagez un retour d'expérience, une mise à jour d'API ou un extrait technique..."
                                            className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                                        />
                                        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <input
                                                type="text"
                                                value={newPostTags}
                                                onChange={(e) => setNewPostTags(e.target.value)}
                                                placeholder="Tags séparés par des virgules"
                                                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none sm:max-w-xs"
                                            />
                                            <button
                                                type="submit"
                                                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                                            >
                                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Publier sur mon profil</span>
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {profilePosts.length > 0 ? (
                                    profilePosts.map((post) => <PostCard key={post.id} post={post} />)
                                ) : (
                                    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                                        Aucune publication récente pour ce développeur.
                                    </div>
                                )}
                            </section>
                        </TabsContent>
                        <TabsContent value="experience">
                            <div className="space-y-6">
                                {/* Expériences professionnelles */}
                                <section className="rounded-xl border border-slate-200 bg-white p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h2 className="font-display text-base font-semibold text-slate-900">
                                                Expériences professionnelles
                                            </h2>
                                            <p className="text-xs text-slate-500">
                                                Section facultative · Affichée sur votre portfolio public si renseignée.
                                            </p>
                                        </div>
                                        {isOwnProfile && (
                                            <button
                                                type="button"
                                                onClick={() => setShowExpForm((v) => !v)}
                                                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>{showExpForm ? 'Fermer' : 'Ajouter une expérience'}</span>
                                            </button>
                                        )}
                                    </div>

                                    {isOwnProfile && showExpForm && (
                                        <form
                                            onSubmit={handleAddExperience}
                                            className="mt-4 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
                                        >
                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <input
                                                    type="text"
                                                    required
                                                    value={expTitle}
                                                    onChange={(e) => setExpTitle(e.target.value)}
                                                    placeholder="Poste occupé (ex: Backend Engineer)"
                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                                />
                                                <input
                                                    type="text"
                                                    required
                                                    value={expOrg}
                                                    onChange={(e) => setExpOrg(e.target.value)}
                                                    placeholder="Entreprise ou organisation"
                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                                />
                                                <input
                                                    type="text"
                                                    value={expLoc}
                                                    onChange={(e) => setExpLoc(e.target.value)}
                                                    placeholder="Lieu (facultatif)"
                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                                />
                                                <input
                                                    type="text"
                                                    value={expPeriod}
                                                    onChange={(e) => setExpPeriod(e.target.value)}
                                                    placeholder="Période (ex: 2024 — Présent)"
                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                                />
                                            </div>
                                            <textarea
                                                rows={2}
                                                value={expSummary}
                                                onChange={(e) => setExpSummary(e.target.value)}
                                                placeholder="Réalisations clés, API conçues, architectures livrées..."
                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                            />
                                            <div className="flex justify-end">
                                                <button
                                                    type="submit"
                                                    className="whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                                                >
                                                    Enregistrer l&apos;expérience
                                                </button>
                                            </div>
                                        </form>
                                    )}

                                    {experiences.length > 0 ? (
                                        <ul className="mt-4 divide-y divide-slate-100">
                                            {experiences.map((exp) => (
                                                <li key={exp.id} className="py-4 first:pt-2 last:pb-1">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <h3 className="font-display text-sm font-semibold text-slate-900">
                                                                {exp.title}
                                                            </h3>
                                                            <p className="mt-0.5 text-xs font-medium text-slate-600">
                                                                {exp.organization}
                                                                {exp.location ? ` · ${exp.location}` : ''}
                                                                <span aria-hidden="true"> · </span>
                                                                <span className="font-mono text-slate-500 tabular-nums">
                                                                    {exp.period}
                                                                </span>
                                                            </p>
                                                            {exp.summary && (
                                                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                                                    {exp.summary}
                                                                </p>
                                                            )}
                                                        </div>
                                                        {isOwnProfile && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveExperience(exp.id)}
                                                                aria-label={`Supprimer ${exp.title}`}
                                                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="mt-4 rounded-lg bg-slate-50 p-4 text-xs text-slate-500">
                                            Aucune expérience renseignée (champ facultatif).
                                        </p>
                                    )}
                                </section>

                                {/* Formations & Diplômes */}
                                <section className="rounded-xl border border-slate-200 bg-white p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h2 className="font-display text-base font-semibold text-slate-900">
                                                Formations &amp; Certifications
                                            </h2>
                                            <p className="text-xs text-slate-500">
                                                Section facultative · Parcours académique ou certifications techniques.
                                            </p>
                                        </div>
                                        {isOwnProfile && (
                                            <button
                                                type="button"
                                                onClick={() => setShowEduForm((v) => !v)}
                                                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>{showEduForm ? 'Fermer' : 'Ajouter une formation'}</span>
                                            </button>
                                        )}
                                    </div>

                                    {isOwnProfile && showEduForm && (
                                        <form
                                            onSubmit={handleAddEducation}
                                            className="mt-4 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
                                        >
                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                                <input
                                                    type="text"
                                                    required
                                                    value={eduDegree}
                                                    onChange={(e) => setEduDegree(e.target.value)}
                                                    placeholder="Diplôme ou certification"
                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                                />
                                                <input
                                                    type="text"
                                                    required
                                                    value={eduSchool}
                                                    onChange={(e) => setEduSchool(e.target.value)}
                                                    placeholder="Établissement / Organisme"
                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                                />
                                                <input
                                                    type="text"
                                                    value={eduPeriod}
                                                    onChange={(e) => setEduPeriod(e.target.value)}
                                                    placeholder="Années (ex: 2018 — 2022)"
                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                                />
                                            </div>
                                            <div className="flex justify-end">
                                                <button
                                                    type="submit"
                                                    className="whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                                                >
                                                    Enregistrer la formation
                                                </button>
                                            </div>
                                        </form>
                                    )}

                                    {education.length > 0 ? (
                                        <ul className="mt-4 divide-y divide-slate-100">
                                            {education.map((edu) => (
                                                <li key={edu.id} className="flex items-start justify-between gap-3 py-3.5 first:pt-2 last:pb-1">
                                                    <div>
                                                        <h3 className="font-display text-sm font-semibold text-slate-900">
                                                            {edu.degree}
                                                        </h3>
                                                        <p className="mt-0.5 text-xs text-slate-600">
                                                            {edu.school}
                                                            <span aria-hidden="true"> · </span>
                                                            <span className="font-mono text-slate-500 tabular-nums">
                                                                {edu.period}
                                                            </span>
                                                        </p>
                                                    </div>
                                                    {isOwnProfile && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveEducation(edu.id)}
                                                            aria-label={`Supprimer ${edu.degree}`}
                                                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                        </button>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="mt-4 rounded-lg bg-slate-50 p-4 text-xs text-slate-500">
                                            Aucune formation renseignée (champ facultatif).
                                        </p>
                                    )}
                                </section>
                            </div>
                        </TabsContent>
                        <TabsContent value="network">
                            <section className="space-y-4">
                                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h2 className="font-display text-base font-semibold text-slate-900">
                                            Réseau développeur de {activeProfile.name}
                                        </h2>
                                        <p className="text-xs text-slate-500 tabular-nums">
                                            {activeProfile.followers} abonnés · {activeProfile.following} abonnements
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                                        <button
                                            type="button"
                                            onClick={() => setNetworkTab('followers')}
                                            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${networkTab === 'followers'
                                                ? 'bg-white text-slate-900 shadow-xs'
                                                : 'text-slate-600 hover:text-slate-900'
                                                }`}
                                        >
                                            Abonnés ({activeProfile.followers})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setNetworkTab('following')}
                                            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${networkTab === 'following'
                                                ? 'bg-white text-slate-900 shadow-xs'
                                                : 'text-slate-600 hover:text-slate-900'
                                                }`}
                                        >
                                            Abonnements ({activeProfile.following})
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {(networkTab === 'followers' ? followersList : followingList).map((member) => (
                                        <article
                                            key={member.id}
                                            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-start gap-3 min-w-0">
                                                        <Avatar
                                                            initials={member.initials}
                                                            name={member.name}
                                                            tone={member.avatarTone}
                                                            size="md"
                                                        />
                                                        <div className="min-w-0">
                                                            <h3 className="truncate font-display text-sm font-semibold text-slate-900">
                                                                {member.name}
                                                            </h3>
                                                            <p className="truncate font-mono text-xs text-slate-500">
                                                                {member.handle}
                                                            </p>
                                                            <p className="mt-0.5 truncate text-xs text-slate-600">
                                                                {member.role} · {member.organization}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {member.id !== CURRENT_USER.id && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleFollowProfile(member.id)}
                                                            className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${member.isFollowing
                                                                ? 'border border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200'
                                                                : 'bg-blue-700 text-white hover:bg-blue-800'
                                                                }`}
                                                        >
                                                            {member.isFollowing ? 'Abonné' : 'Suivre'}
                                                        </button>
                                                    )}
                                                </div>

                                                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                                                    {member.bio}
                                                </p>
                                            </div>

                                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                                                <span>
                                                    {member.apisCount} API · {member.projectsCount} projets
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setActiveProfileId(member.id);
                                                        setActiveTab('overview');
                                                    }}
                                                    className="font-semibold text-blue-700 hover:underline"
                                                >
                                                    Voir le portfolio →
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            {/* MODALE : PARTAGER LE PROFIL PUBLIC */}
            {isShareModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="share-profile-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
                >
                    <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h2
                                    id="share-profile-title"
                                    className="font-display text-lg font-bold text-slate-900"
                                >
                                    Partager le portfolio public
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Partagez ce profil Sangisa comme un lien GitHub ou LinkedIn.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsShareModalOpen(false)}
                                aria-label="Fermer"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>

                        {/* Aperçu carte de partage sociale */}
                        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                            <div className={`h-16 w-full bg-gradient-to-r ${bannerConfig.gradient}`} />
                            <div className="p-4">
                                <div className="-mt-10 flex items-end gap-3">
                                    <div className="rounded-full bg-white p-1">
                                        {customAvatarUrl ? (
                                            <img
                                                src={customAvatarUrl}
                                                alt={activeProfile.name}
                                                referrerPolicy="no-referrer"
                                                className="h-14 w-14 rounded-full object-cover"
                                            />
                                        ) : (
                                            <Avatar
                                                initials={activeProfile.initials}
                                                name={activeProfile.name}
                                                tone={activeProfile.avatarTone}
                                                size="lg"
                                            />
                                        )}
                                    </div>
                                    <div className="pb-0.5">
                                        <p className="font-display text-sm font-bold text-slate-900">
                                            {activeProfile.name}
                                        </p>
                                        <p className="font-mono text-xs text-slate-500">
                                            {activeProfile.handle} · {activeProfile.role}
                                        </p>
                                    </div>
                                </div>
                                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                                    {activeProfile.bio}
                                </p>
                                <p className="mt-2.5 text-xs font-medium text-slate-700 tabular-nums">
                                    {activeProfile.apisCount} API exposées · {activeProfile.projectsCount} projets ·{' '}
                                    {activeProfile.followers} abonnés
                                </p>
                            </div>
                        </div>

                        <div className="mt-4">
                            <label
                                htmlFor="public-profile-url"
                                className="block text-xs font-medium text-slate-700"
                            >
                                URL publique du portfolio
                            </label>
                            <div className="mt-1.5 flex items-center gap-2">
                                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                                    <Link2 className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                                    <input
                                        id="public-profile-url"
                                        type="text"
                                        readOnly
                                        value={publicUrl}
                                        className="w-full bg-transparent font-mono text-xs text-slate-800 focus:outline-none"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={handleCopyPublicUrl}
                                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                                >
                                    {copiedUrl ? (
                                        <>
                                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Copié !</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Copier le lien</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MODALE : MODIFIER MON PROFIL & PORTFOLIO */}
            {isEditModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="edit-profile-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
                >
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6">
                        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                            <div>
                                <h2
                                    id="edit-profile-title"
                                    className="font-display text-lg font-bold text-slate-900"
                                >
                                    Modifier mon profil &amp; portfolio public
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Personnalisez votre photo, bannière, spécialités, compétences et liens professionnels.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsEditModalOpen(false)}
                                aria-label="Fermer"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveProfile} className="mt-5 space-y-5">
                            {/* Photo de profil & Bannière */}
                            <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700">
                                        Photo de profil (optionnel)
                                    </label>
                                    <div className="mt-2 flex items-center gap-3">
                                        <label className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                                            <span>Choisir une image</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleAvatarFileChange}
                                                className="sr-only"
                                            />
                                        </label>
                                        {customAvatarUrl && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setCustomAvatars((prev) => {
                                                        const next = { ...prev };
                                                        delete next[activeProfile.id];
                                                        return next;
                                                    })
                                                }
                                                className="text-xs font-medium text-rose-600 hover:underline"
                                            >
                                                Revenir au monogramme
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <span className="block text-xs font-semibold text-slate-700">
                                        Style de bannière
                                    </span>
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {(Object.keys(BANNER_STYLES) as BannerTone[]).map((tone) => (
                                            <button
                                                key={tone}
                                                type="button"
                                                onClick={() => setEditBannerTone(tone)}
                                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${editBannerTone === tone
                                                    ? 'border-blue-700 bg-blue-50 text-blue-800'
                                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                                                    }`}
                                            >
                                                <span
                                                    className={`h-2.5 w-2.5 rounded-xs ${BANNER_STYLES[tone].accent}`}
                                                    aria-hidden="true"
                                                />
                                                <span>{BANNER_STYLES[tone].label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Identité & Localisation facultative */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Nom complet
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Pseudonyme
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={editHandle}
                                        onChange={(e) => setEditHandle(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Titre / Rôle
                                    </label>
                                    <input
                                        type="text"
                                        value={editRole}
                                        onChange={(e) => setEditRole(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Organisation / Studio
                                    </label>
                                    <input
                                        type="text"
                                        value={editOrg}
                                        onChange={(e) => setEditOrg(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-700">
                                    Localisation <span className="text-slate-400">(facultative — laisser vide pour masquer)</span>
                                </label>
                                <input
                                    type="text"
                                    value={editLocation}
                                    onChange={(e) => setEditLocation(e.target.value)}
                                    placeholder="Ex: Kinshasa, RDC ou Remote"
                                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-700">
                                    Présentation personnelle
                                </label>
                                <textarea
                                    rows={3}
                                    value={editBio}
                                    onChange={(e) => setEditBio(e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Spécialités <span className="text-slate-400">(1 par ligne)</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={editSpecialties}
                                        onChange={(e) => setEditSpecialties(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Compétences techniques <span className="text-slate-400">(séparées par virgule)</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={editSkills}
                                        onChange={(e) => setEditSkills(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Langages &amp; Frameworks <span className="text-slate-400">(Nom | Catégorie | %)</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={editLanguagesText}
                                        onChange={(e) => setEditLanguagesText(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-700">
                                        Liens professionnels <span className="text-slate-400">(Libellé | URL)</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={editLinksText}
                                        onChange={(e) => setEditLinksText(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                                >
                                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Enregistrer le portfolio</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
