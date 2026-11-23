'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  Bell,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  FlaskConical,
  FolderGit2,
  GitBranch,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Plus,
  Rocket,
  Search,
  Send,
  Star,
  Terminal,
  ThumbsUp,
  TriangleAlert,
  UserPlus,
  Users,
  Webhook,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import {
  API_CATALOG,
  CURRENT_USER,
  DEVELOPER_PROJECTS,
  SUGGESTED_DEVELOPERS,
  type ProjectItem,
  type ProjectPublication,
  type ProjectPublicationKind,
  type ProjectScreenshot,
  type ProjectTestLink,
} from '@/data/sangisaData';

type ProjectFilter = 'all' | 'with-api' | 'in-progress' | 'completed' | 'abandoned' | 'mine';
type ProjectSort = 'recent' | 'stars' | 'active';
type ProjectDetailTab = 'publications' | 'links' | 'screenshots' | 'testers';

const PREVIEW_THEMES: Record<
  ProjectItem['previewTone'],
  { bg: string; accent: string }
> = {
  blue: {
    bg: 'from-blue-900 via-blue-800 to-slate-900',
    accent: 'text-blue-200',
  },
  orange: {
    bg: 'from-slate-900 via-slate-800 to-orange-950',
    accent: 'text-orange-200',
  },
  emerald: {
    bg: 'from-emerald-950 via-slate-900 to-slate-800',
    accent: 'text-emerald-200',
  },
  slate: {
    bg: 'from-slate-900 via-slate-800 to-indigo-950',
    accent: 'text-slate-200',
  },
};

const PUBLICATION_KINDS: ProjectPublicationKind[] = [
  'Évolution',
  'Problème rencontré',
  'Lien de test',
  'Décision technique',
  'Appel à testeurs',
];

const PROJECT_CATEGORIES = [
  'Éducation',
  'Paiement',
  'Mobilité & Cartographie',
  'Sécurité & DevTools',
  'Santé',
  'Commerce',
  'Intelligence artificielle',
];

function renderTextWithMentions(text: string) {
  const parts = text.split(/(@[a-zA-Z0-9_]+)/g);
  return parts.map((part, index) => {
    if (part.startsWith('@') && part.length > 1) {
      return (
        <span key={`${part}-${index}`} className="font-semibold text-blue-700">
          {part}
        </span>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

function getPublicationMeta(kind: ProjectPublicationKind) {
  switch (kind) {
    case 'Évolution':
      return { color: 'text-emerald-700', Icon: Rocket };
    case 'Problème rencontré':
      return { color: 'text-rose-700', Icon: TriangleAlert };
    case 'Lien de test':
      return { color: 'text-blue-700', Icon: FlaskConical };
    case 'Décision technique':
      return { color: 'text-slate-700', Icon: GitBranch };
    case 'Appel à testeurs':
      return { color: 'text-orange-600', Icon: Users };
  }
}

/**
 * Aperçu architectural sobre pour une capture d'écran de projet (zéro image externe fragile).
 */
function ScreenshotMockup({
  screenType,
  title,
}: {
  screenType: ProjectScreenshot['screenType'];
  title: string;
}) {
  if (screenType === 'cli') {
    return (
      <div className="flex h-40 flex-col justify-between bg-slate-950 p-4 font-mono text-[11px] text-slate-300">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-500">
          <span>terminal — bash</span>
          <span>{title}</span>
        </div>
        <div className="space-y-1">
          <p className="text-emerald-400">$ sangisa-cli audit --spec openapi.yaml</p>
          <p className="text-slate-400">✓ 18 endpoints vérifiés · 0 faille critique</p>
          <p className="text-orange-400">! 1 avertissement : rate-limit manquant sur POST /tokens</p>
        </div>
      </div>
    );
  }

  if (screenType === 'mobile') {
    return (
      <div className="flex h-40 items-center justify-center bg-slate-100 p-4">
        <div className="flex h-32 w-52 flex-col justify-between rounded-xl border border-slate-300 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="h-2 w-16 rounded bg-blue-700" />
            <span className="h-2 w-8 rounded bg-slate-200" />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <div className="col-span-2 h-14 rounded-lg bg-emerald-50 border border-emerald-200" />
            <div className="h-14 rounded-lg bg-slate-50 border border-slate-200" />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>LATENCY 42ms</span>
            <span className="text-emerald-700 font-semibold">LIVE</span>
          </div>
        </div>
      </div>
    );
  }

  if (screenType === 'api-flow') {
    return (
      <div className="flex h-40 flex-col justify-center gap-3 bg-slate-50 px-5 py-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-800">
            Client App
          </div>
          <span className="text-blue-700">→ POST /pay →</span>
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 font-semibold text-blue-800">
            Sangisa API
          </div>
          <span className="text-emerald-700">→ 202 OK</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-3/4 bg-blue-700" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-40 flex-col justify-between bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <span className="h-2.5 w-24 rounded bg-slate-800" />
        <span className="h-2 w-12 rounded bg-blue-600" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="h-16 rounded-lg border border-slate-200 bg-white p-2">
          <span className="block h-2 w-8 rounded bg-slate-200" />
          <span className="mt-2 block h-3 w-12 rounded bg-blue-700" />
        </div>
        <div className="h-16 rounded-lg border border-slate-200 bg-white p-2">
          <span className="block h-2 w-8 rounded bg-slate-200" />
          <span className="mt-2 block h-3 w-12 rounded bg-emerald-600" />
        </div>
        <div className="h-16 rounded-lg border border-slate-200 bg-white p-2">
          <span className="block h-2 w-8 rounded bg-slate-200" />
          <span className="mt-2 block h-3 w-12 rounded bg-orange-500" />
        </div>
      </div>
    </div>
  );
}

/**
 * Module Projets interactif sur données statiques :
 * - Découverte, filtrage, recherche, étoiles, suivi et présentation d'un projet
 * - Fiche détaillée avec Journal de publications (Évolution, Problème rencontré, Lien de test, etc.),
 *   Environnements de test, API associées, Aperçus visuels et Testeurs.
 */
export function ProjectsWorkspace() {
  const [projects, setProjects] = useState<ProjectItem[]>(DEVELOPER_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const [filter, setFilter] = useState<ProjectFilter>('all');
  const [sortBy, setSortBy] = useState<ProjectSort>('recent');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({});

  // États de la fiche projet
  const [detailTab, setDetailTab] = useState<ProjectDetailTab>('publications');
  const [pubFilter, setPubFilter] = useState<'all' | ProjectPublicationKind>('all');
  const [likedPubIds, setLikedPubIds] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [copiedUrlId, setCopiedUrlId] = useState<string | null>(null);

  // Formulaire nouvelle publication dans le projet
  const [newPubKind, setNewPubKind] = useState<ProjectPublicationKind>('Évolution');
  const [newPubTitle, setNewPubTitle] = useState('');
  const [newPubContent, setNewPubContent] = useState('');
  const [newPubVersion, setNewPubVersion] = useState('');
  const [newPubTestUrl, setNewPubTestUrl] = useState('');
  const [newPubCode, setNewPubCode] = useState('');
  const [showPubCode, setShowPubCode] = useState(false);

  // Formulaire nouveau lien de test
  const [testLabel, setTestLabel] = useState('');
  const [testEnv, setTestEnv] = useState<ProjectTestLink['environment']>('Staging / Sandbox');
  const [testUrl, setTestUrl] = useState('');
  const [testNotes, setTestNotes] = useState('');

  // Formulaire association d'API supplémentaire
  const [apiToLinkSlug, setApiToLinkSlug] = useState(API_CATALOG[0]?.slug ?? '');

  // Formulaire nouvel aperçu / capture
  const [screenTitle, setScreenTitle] = useState('');
  const [screenCaption, setScreenCaption] = useState('');
  const [screenType, setScreenType] =
    useState<ProjectScreenshot['screenType']>('dashboard');

  // Formulaire rejoindre comme testeur
  const [testerRole, setTesterRole] = useState('');
  const [testerEnv, setTesterEnv] = useState('Staging / Sandbox');

  // Modal « Présenter un projet »
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createCategory, setCreateCategory] = useState(PROJECT_CATEGORIES[0]);
  const [createStatus, setCreateStatus] = useState<ProjectItem['status']>('En cours');
  const [createDescription, setCreateDescription] = useState('');
  const [createTechs, setCreateTechs] = useState('Next.js, Django REST, PostgreSQL');
  const [createGithub, setCreateGithub] = useState('');
  const [createDemo, setCreateDemo] = useState('');
  const [createApiSlugs, setCreateApiSlugs] = useState<string[]>(['kongo-pay-api']);
  const [createTone, setCreateTone] = useState<ProjectItem['previewTone']>('blue');

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? null,
    [projects, selectedProjectId]
  );

  const allTechTags = useMemo(() => {
    const map = new Map<string, number>();
    projects.forEach((p) => {
      p.technologies.forEach((t) => {
        map.set(t, (map.get(t) ?? 0) + 1);
      });
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (filter === 'with-api' && p.linkedApis.length === 0) return false;
      if (filter === 'in-progress' && p.status !== 'En cours') return false;
      if (filter === 'completed' && p.status !== 'Terminé') return false;
      if (filter === 'abandoned' && p.status !== 'Abandonné') return false;
      if (filter === 'mine' && p.author.id !== CURRENT_USER.id) return false;
      if (selectedTech && !p.technologies.includes(selectedTech)) return false;

      if (q) {
        const hay = [
          p.name,
          p.description,
          p.category,
          p.author.name,
          p.author.handle,
          ...p.technologies,
          ...p.linkedApis.map((a) => a.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'stars') {
      return [...list].sort((a, b) => b.stars - a.stars);
    }
    if (sortBy === 'active') {
      return [...list].sort((a, b) => b.publications.length - a.publications.length);
    }
    return list;
  }, [projects, filter, sortBy, selectedTech, searchQuery]);

  const toggleStarProject = (projectId: string) => {
    const already = Boolean(starredIds[projectId]);
    setStarredIds((prev) => ({ ...prev, [projectId]: !already }));
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, stars: p.stars + (already ? -1 : 1) } : p
      )
    );
  };

  const toggleFollowProject = (projectId: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, following: !p.following } : p))
    );
  };

  const handleCopyUrl = (id: string, url: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedUrlId(id);
    setTimeout(() => setCopiedUrlId(null), 1800);
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim() || !createDescription.trim()) return;

    const techs = createTechs
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const linkedApis = API_CATALOG.filter((api) => createApiSlugs.includes(api.slug)).map(
      (api) => ({
        name: api.name,
        slug: api.slug,
        protocol: api.protocol,
        version: api.version,
      })
    );

    const demoUrl = createDemo.trim() || 'https://demo.sangisa.dev';

    const created: ProjectItem = {
      id: `proj-${Date.now()}`,
      name: createName.trim(),
      author: CURRENT_USER,
      status: createStatus,
      category: createCategory,
      description: createDescription.trim(),
      technologies: techs.length > 0 ? techs : ['TypeScript'],
      linkedApi: linkedApis[0]
        ? { name: linkedApis[0].name, slug: linkedApis[0].slug }
        : undefined,
      linkedApis,
      githubUrl: createGithub.trim() || 'https://github.com/jonaskab/projet-sangisa',
      demoUrl,
      stars: 1,
      following: true,
      updatedAt: "Publié à l'instant",
      previewTone: createTone,
      screenshots: [
        {
          id: `sc-${Date.now()}`,
          title: 'Interface principale du projet',
          caption: 'Première version publiée sur Sangisa.',
          screenType: 'dashboard',
        },
      ],
      testLinks: createDemo.trim()
        ? [
            {
              id: `tl-${Date.now()}`,
              label: 'Environnement de démonstration',
              environment: 'Production / Démo',
              url: demoUrl,
              notes: 'Lien de test initial fourni à la création du projet',
            },
          ]
        : [],
      publications: [
        {
          id: `pp-${Date.now()}`,
          kind: 'Évolution',
          author: CURRENT_USER,
          createdAt: "À l'instant",
          versionTag: 'v0.1.0',
          title: `Lancement de ${createName.trim()} sur Sangisa`,
          content: createDescription.trim(),
          likes: 1,
          comments: [],
        },
      ],
      testers: [],
    };

    setProjects((prev) => [created, ...prev]);
    setCreateName('');
    setCreateDescription('');
    setCreateGithub('');
    setCreateDemo('');
    setIsCreateOpen(false);
    setSelectedProjectId(created.id);
    setDetailTab('publications');
  };

  const handlePublishProjectUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !newPubTitle.trim() || !newPubContent.trim()) return;

    const newPub: ProjectPublication = {
      id: `pp-${Date.now()}`,
      kind: newPubKind,
      author: CURRENT_USER,
      createdAt: "À l'instant",
      title: newPubTitle.trim(),
      content: newPubContent.trim(),
      versionTag: newPubKind === 'Évolution' && newPubVersion.trim() ? newPubVersion.trim() : undefined,
      testUrl:
        (newPubKind === 'Lien de test' || newPubKind === 'Appel à testeurs') &&
        newPubTestUrl.trim()
          ? newPubTestUrl.trim()
          : undefined,
      resolved: newPubKind === 'Problème rencontré' ? false : undefined,
      codeSnippet: newPubCode.trim()
        ? {
            filename: 'extrait_projet.txt',
            language: selectedProject.technologies[0] || 'Code',
            code: newPubCode.trim(),
          }
        : undefined,
      likes: 1,
      comments: [],
    };

    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? {
              ...p,
              updatedAt: "Mis à jour à l'instant",
              publications: [newPub, ...p.publications],
            }
          : p
      )
    );

    setNewPubTitle('');
    setNewPubContent('');
    setNewPubVersion('');
    setNewPubTestUrl('');
    setNewPubCode('');
    setShowPubCode(false);
  };

  const handleToggleLikePub = (pubId: string) => {
    if (!selectedProject) return;
    const already = Boolean(likedPubIds[pubId]);
    setLikedPubIds((prev) => ({ ...prev, [pubId]: !already }));
    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? {
              ...p,
              publications: p.publications.map((pub) =>
                pub.id === pubId ? { ...pub, likes: pub.likes + (already ? -1 : 1) } : pub
              ),
            }
          : p
      )
    );
  };

  const handleToggleResolveIssue = (pubId: string) => {
    if (!selectedProject) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? {
              ...p,
              publications: p.publications.map((pub) =>
                pub.id === pubId ? { ...pub, resolved: !pub.resolved } : pub
              ),
            }
          : p
      )
    );
  };

  const handleAddPubComment = (e: React.FormEvent, pubId: string) => {
    e.preventDefault();
    if (!selectedProject) return;
    const text = (commentInputs[pubId] ?? '').trim();
    if (!text) return;

    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? {
              ...p,
              publications: p.publications.map((pub) =>
                pub.id === pubId
                  ? {
                      ...pub,
                      comments: [
                        ...pub.comments,
                        {
                          id: `ppc-${Date.now()}`,
                          author: CURRENT_USER,
                          createdAt: "À l'instant",
                          content: text,
                        },
                      ],
                    }
                  : pub
              ),
            }
          : p
      )
    );
    setCommentInputs((prev) => ({ ...prev, [pubId]: '' }));
  };

  const handleChangeProjectStatus = (status: ProjectItem['status']) => {
    if (!selectedProject) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? { ...p, status, updatedAt: "Statut mis à jour à l'instant" }
          : p
      )
    );
  };

  const handleAddTestLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !testLabel.trim() || !testUrl.trim()) return;

    const newLink: ProjectTestLink = {
      id: `tl-${Date.now()}`,
      label: testLabel.trim(),
      environment: testEnv,
      url: testUrl.trim(),
      notes: testNotes.trim() || 'Environnement ajouté pour les tests communautaires.',
    };

    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? {
              ...p,
              updatedAt: "Lien de test ajouté à l'instant",
              testLinks: [newLink, ...p.testLinks],
            }
          : p
      )
    );
    setTestLabel('');
    setTestUrl('');
    setTestNotes('');
  };

  const handleLinkAdditionalApi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !apiToLinkSlug) return;
    const api = API_CATALOG.find((a) => a.slug === apiToLinkSlug);
    if (!api) return;
    if (selectedProject.linkedApis.some((a) => a.slug === api.slug)) return;

    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? {
              ...p,
              linkedApis: [
                ...p.linkedApis,
                {
                  name: api.name,
                  slug: api.slug,
                  protocol: api.protocol,
                  version: api.version,
                },
              ],
            }
          : p
      )
    );
  };

  const handleAddScreenshot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !screenTitle.trim()) return;

    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? {
              ...p,
              screenshots: [
                ...p.screenshots,
                {
                  id: `sc-${Date.now()}`,
                  title: screenTitle.trim(),
                  caption: screenCaption.trim() || 'Aperçu ajouté depuis la fiche projet.',
                  screenType,
                },
              ],
            }
          : p
      )
    );
    setScreenTitle('');
    setScreenCaption('');
  };

  const handleJoinAsTester = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    const roleText = testerRole.trim() || 'Tests fonctionnels & retours UX';

    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? {
              ...p,
              testers: [
                {
                  id: `pt-${Date.now()}`,
                  developer: CURRENT_USER,
                  role: roleText,
                  environment: testerEnv,
                },
                ...p.testers,
              ],
            }
          : p
      )
    );
    setTesterRole('');
  };

  // =========================================================================
  // VUE 2 : FICHE DÉTAILLÉE D'UN PROJET + PUBLICATIONS D'ÉVOLUTION / PROBLÈMES / TESTS
  // =========================================================================
  if (selectedProject) {
    const theme = PREVIEW_THEMES[selectedProject.previewTone];
    const isStarred = Boolean(starredIds[selectedProject.id]);
    const isOwner = selectedProject.author.id === CURRENT_USER.id;
    const openIssuesCount = selectedProject.publications.filter(
      (pub) => pub.kind === 'Problème rencontré' && !pub.resolved
    ).length;

    const visiblePublications =
      pubFilter === 'all'
        ? selectedProject.publications
        : selectedProject.publications.filter((pub) => pub.kind === pubFilter);

    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Barre de navigation retour */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedProjectId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour aux projets</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{selectedProject.category}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedProject.updatedAt}</span>
          </div>
        </div>

        {/* En-tête complet du projet */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div
            className={`flex flex-col justify-between gap-4 bg-gradient-to-br ${theme.bg} p-6 text-white sm:flex-row sm:items-end`}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-white/80">{selectedProject.category}</span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span className="font-mono font-semibold text-white">
                  {selectedProject.status}
                </span>
                {openIssuesCount > 0 && (
                  <>
                    <span aria-hidden="true" className="text-white/40">
                      ·
                    </span>
                    <span className="font-medium text-orange-300 tabular-nums">
                      {openIssuesCount} problème{openIssuesCount > 1 ? 's' : ''} actif
                      {openIssuesCount > 1 ? 's' : ''}
                    </span>
                  </>
                )}
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {selectedProject.name}
              </h1>
              <p className={`mt-1.5 font-mono text-xs ${theme.accent}`}>
                {selectedProject.technologies.join(' · ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleStarProject(selectedProject.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors ${
                  isStarred
                    ? 'bg-orange-500 text-white'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{selectedProject.stars}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFollowProject(selectedProject.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selectedProject.following
                    ? 'bg-white text-slate-900'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{selectedProject.following ? 'Suivi' : 'Suivre le projet'}</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Avatar
                  initials={selectedProject.author.initials}
                  name={selectedProject.author.name}
                  tone={selectedProject.author.avatarTone}
                  size="md"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {selectedProject.author.name}{' '}
                    <span className="font-normal text-slate-400">
                      {selectedProject.author.handle}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {selectedProject.author.role} · {selectedProject.author.organization}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                {isOwner && (
                  <select
                    aria-label="Statut du projet"
                    value={selectedProject.status}
                    onChange={(e) =>
                      handleChangeProjectStatus(e.target.value as ProjectItem['status'])
                    }
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800"
                  >
                    <option value="En cours">Statut : En cours</option>
                    <option value="Terminé">Statut : Terminé</option>
                    <option value="Abandonné">Statut : Abandonné</option>
                  </select>
                )}

                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-slate-700 hover:bg-slate-50"
                >
                  <FolderGit2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>GitHub</span>
                </a>

                <a
                  href={selectedProject.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-white hover:bg-blue-800"
                >
                  <span>Tester la démo</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-700">
              {selectedProject.description}
            </p>

            {/* Onglets du projet */}
            <div className="mt-6 flex items-center gap-1 overflow-x-auto border-t border-slate-100 pt-4 text-xs font-medium">
              <button
                type="button"
                onClick={() => setDetailTab('publications')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                  detailTab === 'publications'
                    ? 'bg-blue-700 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Journal &amp; Publications ({selectedProject.publications.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDetailTab('links')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                  detailTab === 'links'
                    ? 'bg-blue-700 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Liens de test &amp; API ({selectedProject.testLinks.length + selectedProject.linkedApis.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDetailTab('screenshots')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                  detailTab === 'screenshots'
                    ? 'bg-blue-700 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Aperçus ({selectedProject.screenshots.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setDetailTab('testers')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                  detailTab === 'testers'
                    ? 'bg-blue-700 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Testeurs &amp; Retours ({selectedProject.testers.length})</span>
              </button>
            </div>
          </div>
        </section>

        {/* Corps principal + Colonne latérale récapitulative */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            {/* ONGLET 1 : PUBLICATIONS DU PROJET (ÉVOLUTION, PROBLÈMES, LIENS DE TEST...) */}
            {detailTab === 'publications' && (
              <>
                {/* Publier une nouvelle entrée sur le projet */}
                <form
                  onSubmit={handlePublishProjectUpdate}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-semibold text-slate-900">
                      Publier une mise à jour sur ce projet
                    </h2>
                    <span className="text-[11px] text-slate-500">
                      Suivi d&apos;avancement, blocages ou liens de test
                    </span>
                  </div>

                  <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 pb-3 text-xs font-medium">
                    {PUBLICATION_KINDS.map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setNewPubKind(kind)}
                        className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 transition-colors ${
                          newPubKind === kind
                            ? 'bg-blue-50 font-semibold text-blue-700'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {kind}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={newPubTitle}
                      onChange={(e) => setNewPubTitle(e.target.value)}
                      placeholder={`Titre (${newPubKind.toLowerCase()})...`}
                      className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />

                    {newPubKind === 'Évolution' && (
                      <input
                        type="text"
                        value={newPubVersion}
                        onChange={(e) => setNewPubVersion(e.target.value)}
                        placeholder="Version (ex: v1.5.0)"
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    )}

                    {(newPubKind === 'Lien de test' || newPubKind === 'Appel à testeurs') && (
                      <input
                        type="url"
                        value={newPubTestUrl}
                        onChange={(e) => setNewPubTestUrl(e.target.value)}
                        placeholder="URL de test / sandbox..."
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    )}
                  </div>

                  <textarea
                    rows={3}
                    required
                    value={newPubContent}
                    onChange={(e) => setNewPubContent(e.target.value)}
                    placeholder="Décrivez l'évolution, le problème rencontré, les identifiants de test ou mentionnez un développeur (@...)..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <AtSign className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mentionner :</span>
                    </span>
                    {SUGGESTED_DEVELOPERS.map((dev) => (
                      <button
                        key={dev.id}
                        type="button"
                        onClick={() =>
                          setNewPubContent((prev) =>
                            prev ? `${prev.trim()} ${dev.handle} ` : `${dev.handle} `
                          )
                        }
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
                      >
                        {dev.handle}
                      </button>
                    ))}
                  </div>

                  {showPubCode && (
                    <textarea
                      rows={4}
                      value={newPubCode}
                      onChange={(e) => setNewPubCode(e.target.value)}
                      placeholder="Collez une trace d'erreur, un patch ou un extrait de code..."
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                    />
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setShowPubCode((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      <Code2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      <span>
                        {showPubCode ? 'Masquer le code / log' : 'Joindre un extrait de code ou log'}
                      </span>
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Publier sur le projet</span>
                    </button>
                  </div>
                </form>

                {/* Filtres des publications du projet */}
                <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setPubFilter('all')}
                    className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 ${
                      pubFilter === 'all'
                        ? 'bg-slate-900 font-semibold text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Toutes ({selectedProject.publications.length})
                  </button>
                  {PUBLICATION_KINDS.map((kind) => {
                    const count = selectedProject.publications.filter(
                      (pub) => pub.kind === kind
                    ).length;
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setPubFilter(kind)}
                        className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 tabular-nums ${
                          pubFilter === kind
                            ? 'bg-slate-900 font-semibold text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {kind} ({count})
                      </button>
                    );
                  })}
                </div>

                {/* Liste des publications du projet */}
                {visiblePublications.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                    <p className="font-display text-sm font-semibold text-slate-900">
                      Aucune publication pour cette catégorie
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Publiez une évolution, un problème rencontré ou un lien de test ci-dessus.
                    </p>
                  </div>
                ) : (
                  visiblePublications.map((pub) => {
                    const meta = getPublicationMeta(pub.kind);
                    const KindIcon = meta.Icon;
                    const isLiked = Boolean(likedPubIds[pub.id]);

                    return (
                      <article
                        key={pub.id}
                        className="rounded-xl border border-slate-200 bg-white p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar
                              initials={pub.author.initials}
                              name={pub.author.name}
                              tone={pub.author.avatarTone}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 text-xs">
                                <span className="font-semibold text-slate-900">
                                  {pub.author.name}
                                </span>
                                <span className="text-slate-400">{pub.author.handle}</span>
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span className="text-slate-500">{pub.createdAt}</span>
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]">
                                <span
                                  className={`inline-flex items-center gap-1 font-semibold ${meta.color}`}
                                >
                                  <KindIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{pub.kind}</span>
                                </span>
                                {pub.versionTag && (
                                  <>
                                    <span aria-hidden="true" className="text-slate-300">
                                      ·
                                    </span>
                                    <span className="font-mono font-semibold text-slate-700">
                                      {pub.versionTag}
                                    </span>
                                  </>
                                )}
                                {pub.kind === 'Problème rencontré' && (
                                  <>
                                    <span aria-hidden="true" className="text-slate-300">
                                      ·
                                    </span>
                                    <span
                                      className={`font-semibold ${
                                        pub.resolved ? 'text-emerald-700' : 'text-orange-600'
                                      }`}
                                    >
                                      {pub.resolved ? 'Résolu' : 'Ouvert'}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {pub.kind === 'Problème rencontré' && (
                            <button
                              type="button"
                              onClick={() => handleToggleResolveIssue(pub.id)}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                                pub.resolved
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                  : 'border-slate-200 text-slate-700 hover:border-emerald-300 hover:text-emerald-700'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {pub.resolved ? 'Résolu (Rouvrir)' : 'Marquer résolu'}
                              </span>
                            </button>
                          )}
                        </div>

                        <h3 className="mt-3.5 font-display text-base font-semibold text-slate-900">
                          {pub.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          {renderTextWithMentions(pub.content)}
                        </p>

                        {pub.testUrl && (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/50 px-3.5 py-2.5 text-xs">
                            <span className="truncate font-mono text-slate-700">
                              {pub.testUrl}
                            </span>
                            <a
                              href={pub.testUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                            >
                              <span>Ouvrir le lien de test</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        )}

                        {pub.codeSnippet && (
                          <div className="mt-3.5 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
                            <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-[11px] font-mono text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <Terminal className="h-3 w-3 text-orange-400" aria-hidden="true" />
                                {pub.codeSnippet.filename}
                              </span>
                              <span>{pub.codeSnippet.language}</span>
                            </div>
                            <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                              <code>{pub.codeSnippet.code}</code>
                            </pre>
                          </div>
                        )}

                        <div className="mt-4 flex items-center gap-5 border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
                          <button
                            type="button"
                            onClick={() => handleToggleLikePub(pub.id)}
                            className={`inline-flex items-center gap-1.5 ${
                              isLiked ? 'font-semibold text-blue-700' : 'hover:text-blue-700'
                            }`}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{pub.likes} utile</span>
                          </button>
                          <span className="inline-flex items-center gap-1.5">
                            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{pub.comments.length} retours</span>
                          </span>
                        </div>

                        {/* Commentaires et pistes de solution */}
                        <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
                          {pub.comments.map((c) => (
                            <div key={c.id} className="flex items-start gap-2.5 text-xs">
                              <Avatar
                                initials={c.author.initials}
                                name={c.author.name}
                                tone={c.author.avatarTone}
                                size="sm"
                              />
                              <div className="flex-1 rounded-lg bg-slate-50 px-3 py-2">
                                <p className="font-semibold text-slate-900">
                                  {c.author.name}{' '}
                                  <span className="font-normal text-slate-400">
                                    · {c.createdAt}
                                  </span>
                                </p>
                                <p className="mt-0.5 text-slate-700">
                                  {renderTextWithMentions(c.content)}
                                </p>
                              </div>
                            </div>
                          ))}

                          <form
                            onSubmit={(e) => handleAddPubComment(e, pub.id)}
                            className="flex items-center gap-2 pt-1"
                          >
                            <input
                              type="text"
                              value={commentInputs[pub.id] ?? ''}
                              onChange={(e) =>
                                setCommentInputs((prev) => ({
                                  ...prev,
                                  [pub.id]: e.target.value,
                                }))
                              }
                              placeholder="Proposer une piste, commenter cette évolution ou retour de test..."
                              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                            >
                              Répondre
                            </button>
                          </form>
                        </div>
                      </article>
                    );
                  })
                )}
              </>
            )}

            {/* ONGLET 2 : LIENS DE TEST & API ASSOCIÉES */}
            {detailTab === 'links' && (
              <div className="space-y-5">
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Environnements &amp; Liens de test
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Accès staging, bac à sable, paquets ou démonstrations publiés pour tester ce projet.
                  </p>

                  {selectedProject.testLinks.length === 0 ? (
                    <p className="mt-4 text-xs text-slate-500">
                      Aucun lien de test spécifique ajouté pour le moment.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-slate-100">
                      {selectedProject.testLinks.map((tl) => (
                        <li
                          key={tl.id}
                          className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-blue-700">
                              {tl.environment}
                            </p>
                            <h3 className="font-display text-sm font-semibold text-slate-900">
                              {tl.label}
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-600">{tl.notes}</p>
                            <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                              {tl.url}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyUrl(tl.id, tl.url)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              {copiedUrlId === tl.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                  <span>Copié</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Copier</span>
                                </>
                              )}
                            </button>
                            <a
                              href={tl.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                            >
                              <span>Tester</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Formulaire ajout lien de test */}
                <form
                  onSubmit={handleAddTestLink}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Ajouter un lien de test au projet
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={testLabel}
                      onChange={(e) => setTestLabel(e.target.value)}
                      placeholder="Libellé (ex: Build Preview PR #42)"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    <select
                      value={testEnv}
                      onChange={(e) =>
                        setTestEnv(e.target.value as ProjectTestLink['environment'])
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
                    >
                      <option value="Staging / Sandbox">Staging / Sandbox</option>
                      <option value="Production / Démo">Production / Démo</option>
                      <option value="Documentation test">Documentation test</option>
                      <option value="Binaire / Package">Binaire / Package</option>
                    </select>
                  </div>
                  <input
                    type="url"
                    required
                    value={testUrl}
                    onChange={(e) => setTestUrl(e.target.value)}
                    placeholder="https://staging.mon-projet.dev"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={testNotes}
                    onChange={(e) => setTestNotes(e.target.value)}
                    placeholder="Instructions ou identifiants de test (ex: compte démo, scénario à vérifier)..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Ajouter l&apos;environnement de test
                    </button>
                  </div>
                </form>

                {/* API associées au projet (1 ou plusieurs) */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-semibold text-slate-900">
                        API Sangisa associées à ce projet
                      </h3>
                      <p className="text-xs text-slate-500">
                        Services externes qui alimentent cette réalisation.
                      </p>
                    </div>
                  </div>

                  <ul className="divide-y divide-slate-100">
                    {selectedProject.linkedApis.map((api) => (
                      <li
                        key={api.slug}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <Webhook className="h-4 w-4 text-blue-700" aria-hidden="true" />
                          <div>
                            <p className="font-semibold text-slate-900">{api.name}</p>
                            <p className="font-mono text-[11px] text-slate-500">
                              {api.protocol} · {api.version}
                            </p>
                          </div>
                        </div>
                        <a
                          href={`/apis/${api.slug}`}
                          className="font-semibold text-blue-700 hover:underline"
                        >
                          Consulter l&apos;API →
                        </a>
                      </li>
                    ))}
                  </ul>

                  <form
                    onSubmit={handleLinkAdditionalApi}
                    className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row"
                  >
                    <select
                      value={apiToLinkSlug}
                      onChange={(e) => setApiToLinkSlug(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
                    >
                      {API_CATALOG.map((api) => (
                        <option key={api.slug} value={api.slug}>
                          {api.name} ({api.protocol} · {api.version})
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="whitespace-nowrap rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                    >
                      + Associer cette API
                    </button>
                  </form>
                </section>
              </div>
            )}

            {/* ONGLET 3 : APERÇUS & CAPTURES */}
            {detailTab === 'screenshots' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {selectedProject.screenshots.map((sc) => (
                    <article
                      key={sc.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                      <ScreenshotMockup screenType={sc.screenType} title={sc.title} />
                      <div className="p-4">
                        <h3 className="font-display text-sm font-semibold text-slate-900">
                          {sc.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600">{sc.caption}</p>
                      </div>
                    </article>
                  ))}
                </div>

                <form
                  onSubmit={handleAddScreenshot}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Ajouter un aperçu d&apos;écran
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={screenTitle}
                      onChange={(e) => setScreenTitle(e.target.value)}
                      placeholder="Titre de la capture (ex: Écran de paiement)"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    <select
                      value={screenType}
                      onChange={(e) =>
                        setScreenType(e.target.value as ProjectScreenshot['screenType'])
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
                    >
                      <option value="dashboard">Interface Web / Dashboard</option>
                      <option value="api-flow">Schéma de flux API</option>
                      <option value="mobile">Écran Mobile</option>
                      <option value="cli">Sortie Terminal / CLI</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={screenCaption}
                    onChange={(e) => setScreenCaption(e.target.value)}
                    placeholder="Légende explicative..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Ajouter l&apos;aperçu
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ONGLET 4 : TESTEURS & CONTRIBUTEURS */}
            {detailTab === 'testers' && (
              <div className="space-y-5">
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Testeurs &amp; Contributeurs actifs
                  </h2>
                  {selectedProject.testers.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500">
                      Aucun testeur inscrit pour le moment. Soyez le premier à tester ce projet !
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-slate-100">
                      {selectedProject.testers.map((t) => (
                        <li
                          key={t.id}
                          className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar
                              initials={t.developer.initials}
                              name={t.developer.name}
                              tone={t.developer.avatarTone}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900">
                                {t.developer.name}{' '}
                                <span className="font-normal text-slate-400">
                                  {t.developer.handle}
                                </span>
                              </p>
                              <p className="truncate text-slate-600">{t.role}</p>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-blue-700">
                            {t.environment}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <form
                  onSubmit={handleJoinAsTester}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Participer aux tests du projet
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={testerRole}
                      onChange={(e) => setTesterRole(e.target.value)}
                      placeholder="Ce que vous testez (ex: Parcours mobile, Charge API)..."
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    <select
                      value={testerEnv}
                      onChange={(e) => setTesterEnv(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
                    >
                      <option value="Staging / Sandbox">Staging / Sandbox</option>
                      <option value="Production / Démo">Production / Démo</option>
                      <option value="Binaire / Package">Binaire / Package</option>
                    </select>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rejoindre la liste des testeurs</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Barre latérale droite : Résumé API associées & Liens rapides */}
          <aside className="space-y-5 lg:col-span-4">
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                API associées ({selectedProject.linkedApis.length})
              </h2>
              {selectedProject.linkedApis.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">Aucune API liée.</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {selectedProject.linkedApis.map((api) => (
                    <li
                      key={api.slug}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{api.name}</p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {api.protocol} · {api.version}
                        </p>
                      </div>
                      <a
                        href={`/apis/${api.slug}`}
                        className="shrink-0 font-semibold text-blue-700 hover:underline"
                      >
                        Ouvrir →
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Liens de test rapides
                </h2>
                <button
                  type="button"
                  onClick={() => setDetailTab('links')}
                  className="text-xs font-medium text-blue-700 hover:underline"
                >
                  Gérer
                </button>
              </div>
              {selectedProject.testLinks.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  Ajoutez un lien de test dans l&apos;onglet dédié.
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5 text-xs">
                  {selectedProject.testLinks.map((tl) => (
                    <li
                      key={tl.id}
                      className="border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <a
                        href={tl.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                      >
                        <span>{tl.label}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <p className="mt-0.5 text-[11px] text-slate-500">{tl.environment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VUE 1 : CATALOGUE INTERACTIF DES PROJETS SANGISA
  // =========================================================================
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête de la page projets */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Projets &amp; Réalisations techniques
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Explorez les applications développées par la communauté, suivez leur évolution, consultez les problèmes rencontrés et accédez aux liens de test.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Présenter un projet</span>
        </button>
      </div>

      {/* Barre de recherche, filtres et tri */}
      <div className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un projet, une technologie, une API ou un auteur..."
              aria-label="Rechercher un projet"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Trier :</span>
            <select
              aria-label="Trier les projets"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProjectSort)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-800"
            >
              <option value="recent">Récents</option>
              <option value="stars">Plus étoilés</option>
              <option value="active">Plus de publications</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-1 overflow-x-auto text-xs font-medium">
            {(
              [
                { id: 'all', label: 'Tous les projets' },
                { id: 'with-api', label: 'Avec API associée' },
                { id: 'in-progress', label: 'En cours' },
                { id: 'completed', label: 'Terminés' },
                { id: 'abandoned', label: 'Abandonnés' },
                { id: 'mine', label: 'Mes projets' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 transition-colors ${
                  filter === item.id
                    ? 'bg-slate-900 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 tabular-nums">
            {filteredProjects.length} réalisation{filteredProjects.length > 1 ? 's' : ''}
          </span>
        </div>

        {/* Filtre rapide par technologie sans pilules */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-xs">
          <span className="font-medium text-slate-500">Technologies :</span>
          <button
            type="button"
            onClick={() => setSelectedTech(null)}
            className={`${
              selectedTech === null
                ? 'font-semibold text-blue-700'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Toutes
          </button>
          {allTechTags.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => setSelectedTech(selectedTech === t.name ? null : t.name)}
              className={`tabular-nums ${
                selectedTech === t.name
                  ? 'font-semibold text-blue-700 underline'
                  : 'text-slate-600 hover:text-blue-700'
              }`}
            >
              #{t.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grille 2 colonnes de fiches projets */}
      {filteredProjects.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            Aucun projet ne correspond à ces filtres
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSelectedTech(null);
              setSearchQuery('');
            }}
            className="mt-3 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredProjects.map((project) => {
            const theme = PREVIEW_THEMES[project.previewTone];
            const isStarred = Boolean(starredIds[project.id]);
            const latestPub = project.publications[0];
            const openProblems = project.publications.filter(
              (pub) => pub.kind === 'Problème rencontré' && !pub.resolved
            ).length;

            return (
              <article
                key={project.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
              >
                <div>
                  {/* Aperçu visuel architectural sobre */}
                  <div
                    className={`relative flex h-36 flex-col justify-between bg-gradient-to-br ${theme.bg} p-5 text-white`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-white/80">{project.category}</span>
                      <span className="font-mono text-white/90">{project.status}</span>
                    </div>
                    <div>
                      <p className={`font-mono text-xs ${theme.accent}`}>
                        {project.technologies.join(' · ')}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-white">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProjectId(project.id);
                            setDetailTab('publications');
                          }}
                          className="text-left hover:underline focus:outline-none"
                        >
                          {project.name}
                        </button>
                      </h2>
                    </div>
                  </div>

                  {/* Description, dernière publication et API associées */}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar
                          initials={project.author.initials}
                          name={project.author.name}
                          tone={project.author.avatarTone}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {project.author.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {project.updatedAt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleFollowProject(project.id)}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                            project.following
                              ? 'border-blue-200 bg-blue-50 text-blue-700'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {project.following ? 'Suivi' : 'Suivre'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStarProject(project.id)}
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium tabular-nums transition-colors ${
                            isStarred
                              ? 'border-orange-200 bg-orange-50 text-orange-700 font-semibold'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <Star className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                          <span>{project.stars}</span>
                        </button>
                      </div>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
                      {project.description}
                    </p>

                    {/* Aperçu de la dernière publication du projet (évolution / problème / test) */}
                    {latestPub && (
                      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-blue-700">
                            Journal : {latestPub.kind}
                            {latestPub.versionTag ? ` · ${latestPub.versionTag}` : ''}
                          </span>
                          <span className="text-slate-400">{latestPub.createdAt}</span>
                        </div>
                        <p className="mt-1 truncate font-medium text-slate-900">
                          {latestPub.title}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                          {project.publications.length} publication
                          {project.publications.length > 1 ? 's' : ''} ·{' '}
                          {project.testLinks.length} lien
                          {project.testLinks.length > 1 ? 's' : ''} de test
                          {openProblems > 0 && (
                            <span className="font-semibold text-rose-700">
                              {' '}
                              · {openProblems} problème{openProblems > 1 ? 's' : ''} ouvert
                              {openProblems > 1 ? 's' : ''}
                            </span>
                          )}
                        </p>
                      </div>
                    )}

                    {project.linkedApis.length > 0 && (
                      <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs">
                        <span className="inline-flex items-center gap-2 text-slate-600 min-w-0">
                          <Webhook className="h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
                          <span className="truncate">
                            API :{' '}
                            <strong className="font-semibold text-slate-900">
                              {project.linkedApis.map((a) => a.name).join(', ')}
                            </strong>
                          </span>
                        </span>
                        <a
                          href={`/apis/${project.linkedApis[0].slug}`}
                          className="shrink-0 font-semibold text-blue-700 hover:underline"
                        >
                          API →
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pied de carte avec liens GitHub, Démo et Fiche complète */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs font-medium">
                  <div className="flex items-center gap-4">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-900"
                    >
                      <FolderGit2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-700"
                    >
                      <span>Démo</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(project.id);
                      setDetailTab('publications');
                    }}
                    className="whitespace-nowrap font-semibold text-blue-700 hover:underline"
                  >
                    Publications &amp; Tests →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal : Présenter un nouveau projet */}
      {isCreateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Présenter un projet"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Présenter une réalisation technique
                </h2>
                <p className="text-xs text-slate-500">
                  Ajoutez votre projet, associez ses API Sangisa et publiez ses évolutions ou liens de test.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Nom du projet
                  </label>
                  <input
                    id="proj-name"
                    type="text"
                    required
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    placeholder="Ex: Biloko Pay Mobile"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="proj-cat"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Catégorie
                    </label>
                    <select
                      id="proj-cat"
                      value={createCategory}
                      onChange={(e) => setCreateCategory(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900"
                    >
                      {PROJECT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="proj-status"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Statut
                    </label>
                    <select
                      id="proj-status"
                      value={createStatus}
                      onChange={(e) =>
                        setCreateStatus(e.target.value as ProjectItem['status'])
                      }
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900"
                    >
                      <option value="En cours">En cours</option>
                      <option value="Terminé">Terminé</option>
                      <option value="Abandonné">Abandonné</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="proj-desc"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Présentation &amp; objectif du projet
                </label>
                <textarea
                  id="proj-desc"
                  rows={3}
                  required
                  value={createDescription}
                  onChange={(e) => setCreateDescription(e.target.value)}
                  placeholder="Problème résolu, architecture et fonctionnalités clés..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-techs"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Technologies utilisées (séparées par des virgules)
                </label>
                <input
                  id="proj-techs"
                  type="text"
                  value={createTechs}
                  onChange={(e) => setCreateTechs(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-git"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Lien GitHub
                  </label>
                  <input
                    id="proj-git"
                    type="url"
                    value={createGithub}
                    onChange={(e) => setCreateGithub(e.target.value)}
                    placeholder="https://github.com/..."
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="proj-demo"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Lien de démonstration / test
                  </label>
                  <input
                    id="proj-demo"
                    type="url"
                    value={createDemo}
                    onChange={(e) => setCreateDemo(e.target.value)}
                    placeholder="https://demo.monprojet.dev"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Associer une ou plusieurs API Sangisa
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {API_CATALOG.slice(0, 6).map((api) => {
                    const checked = createApiSlugs.includes(api.slug);
                    return (
                      <label
                        key={api.slug}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                          checked
                            ? 'border-blue-600 bg-blue-50/70 font-semibold text-blue-900'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            setCreateApiSlugs((prev) =>
                              e.target.checked
                                ? [...prev, api.slug]
                                : prev.filter((s) => s !== api.slug)
                            );
                          }}
                          className="rounded border-slate-300 text-blue-700"
                        />
                        <span className="truncate">
                          {api.name} ({api.protocol})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">Couleur de bannière</p>
                <div className="mt-1.5 flex items-center gap-2 text-xs">
                  {(['blue', 'orange', 'emerald', 'slate'] as const).map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setCreateTone(tone)}
                      className={`rounded-md border px-3 py-1 capitalize ${
                        createTone === tone
                          ? 'border-blue-600 bg-blue-50 font-semibold text-blue-700'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Publier le projet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
