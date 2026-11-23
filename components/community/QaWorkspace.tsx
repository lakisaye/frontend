'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  Bug,
  CheckCircle2,
  Code2,
  Eye,
  Globe,
  HelpCircle,
  Lightbulb,
  Lock,
  MessageSquare,
  Plus,
  Search,
  Send,
  Sparkles,
  Terminal,
  ThumbsUp,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import {
  CURRENT_USER,
  SUGGESTED_DEVELOPERS,
  type DiscussionItem,
  type DiscussionKind,
} from '@/data/sangisaData';

type FeedTab = 'all' | 'following' | 'unanswered' | 'resolved' | 'popular';
type EcosystemTab = 'answers' | 'collaborators' | 'improvements';

const ALL_MEMBERS = [CURRENT_USER, ...SUGGESTED_DEVELOPERS];

const QA_KIND_LABELS: Record<DiscussionKind, string> = {
  question: 'Question technique',
  discussion: 'Question architecturale',
  collaboration: 'Appel à collaborateurs',
  improvement: 'Proposition d’amélioration',
  bug: 'Signalement de bug',
};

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

interface QaWorkspaceProps {
  scope: 'public' | 'collective';
  collectiveName?: string;
  collectiveVisibility?: 'Public' | 'Privé';
  collectiveTech?: string;
  canParticipate?: boolean;
  onRequestJoin?: () => void;
  items: DiscussionItem[];
  onChangeItems: (updater: (prev: DiscussionItem[]) => DiscussionItem[]) => void;
  selectedTech?: string | null;
  onSelectTech?: (tech: string | null) => void;
  activeTab?: FeedTab;
  onChangeTab?: (tab: FeedTab) => void;
  selectedKind?: 'all' | DiscussionKind;
  onChangeKind?: (kind: 'all' | DiscussionKind) => void;
  activeQuestionId?: string | null;
  onChangeActiveQuestionId?: (id: string | null) => void;
  isComposerOpenExternal?: boolean;
  onSetComposerOpenExternal?: (open: boolean) => void;
}

/**
 * Moteur de Questions & Réponses (Logique Problème -> Solution + Écosystème)
 * Utilisé aussi bien pour les Q&R publiques de Sangisa que pour les Q&R internes d'un collectif.
 */
export function QaWorkspace({
  scope,
  collectiveName,
  collectiveVisibility = 'Public',
  collectiveTech,
  canParticipate = true,
  onRequestJoin,
  items,
  onChangeItems,
  selectedTech: selectedTechProp,
  onSelectTech: onSelectTechProp,
  activeTab: activeTabProp,
  onChangeTab: onChangeTabProp,
  selectedKind: selectedKindProp,
  onChangeKind: onChangeKindProp,
  activeQuestionId: activeQuestionIdProp,
  onChangeActiveQuestionId: onChangeActiveQuestionIdProp,
  isComposerOpenExternal,
  onSetComposerOpenExternal,
}: QaWorkspaceProps) {
  const [internalTech, setInternalTech] = useState<string | null>(null);
  const [internalTab, setInternalTab] = useState<FeedTab>('all');
  const [internalKind, setInternalKind] = useState<'all' | DiscussionKind>('all');
  const [internalActiveId, setInternalActiveId] = useState<string | null>(null);
  const [internalComposerOpen, setInternalComposerOpen] = useState(false);

  const selectedTech = selectedTechProp !== undefined ? selectedTechProp : internalTech;
  const setSelectedTech = onSelectTechProp ?? setInternalTech;

  const activeTab = activeTabProp !== undefined ? activeTabProp : internalTab;
  const setActiveTab = onChangeTabProp ?? setInternalTab;

  const selectedKind = selectedKindProp !== undefined ? selectedKindProp : internalKind;
  const setSelectedKind = onChangeKindProp ?? setInternalKind;

  const activeId = activeQuestionIdProp !== undefined ? activeQuestionIdProp : internalActiveId;
  const setActiveId = onChangeActiveQuestionIdProp ?? setInternalActiveId;

  const isComposerOpen =
    isComposerOpenExternal !== undefined ? isComposerOpenExternal : internalComposerOpen;
  const setIsComposerOpen = onSetComposerOpenExternal ?? setInternalComposerOpen;

  const [searchQuery, setSearchQuery] = useState('');
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});
  const [votedReplyIds, setVotedReplyIds] = useState<Record<string, boolean>>({});
  const [ecosystemTab, setEcosystemTab] = useState<EcosystemTab>('answers');

  // Formulaire de réponse / solution
  const [replyText, setReplyText] = useState('');
  const [replyCode, setReplyCode] = useState('');
  const [showReplyCodeInput, setShowReplyCodeInput] = useState(false);
  const [markAsSolution, setMarkAsSolution] = useState(true);

  // Formulaire collaborateur
  const [collabRole, setCollabRole] = useState('');

  // Formulaire amélioration / signalement de bug
  const [ecoKind, setEcoKind] = useState<'improvement' | 'bug'>('improvement');
  const [ecoTitle, setEcoTitle] = useState('');
  const [ecoDescription, setEcoDescription] = useState('');

  // Formulaire nouvelle question
  const [newKind, setNewKind] = useState<DiscussionKind>('question');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newTechs, setNewTechs] = useState(collectiveTech || 'Django REST, OpenAPI');
  const [newCode, setNewCode] = useState('');

  const activeQuestion = useMemo(
    () => items.find((q) => q.id === activeId) ?? null,
    [items, activeId]
  );

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = items.filter((item) => {
      if (selectedKind !== 'all' && item.kind !== selectedKind) return false;
      if (activeTab === 'following' && !item.following) return false;
      if (activeTab === 'unanswered' && item.repliesList.length > 0) return false;
      if (activeTab === 'resolved' && !item.resolved) return false;
      if (selectedTech && !item.technologies.includes(selectedTech)) return false;

      if (query) {
        const haystack = [
          item.title,
          item.excerpt,
          item.fullBody,
          item.author.name,
          item.author.handle,
          ...item.technologies,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    if (activeTab === 'popular') {
      return [...list].sort((a, b) => b.votes - a.votes);
    }
    return list;
  }, [items, selectedKind, activeTab, selectedTech, searchQuery]);

  const toggleVoteQuestion = (id: string) => {
    if (!canParticipate) return;
    const already = Boolean(votedIds[id]);
    setVotedIds((prev) => ({ ...prev, [id]: !already }));
    onChangeItems((prev) =>
      prev.map((q) => (q.id === id ? { ...q, votes: q.votes + (already ? -1 : 1) } : q))
    );
  };

  const toggleFollowQuestion = (id: string) => {
    onChangeItems((prev) =>
      prev.map((q) => (q.id === id ? { ...q, following: !q.following } : q))
    );
  };

  const openEcosystem = (id: string, tab: EcosystemTab = 'answers') => {
    setActiveId(id);
    setEcosystemTab(tab);
  };

  const handleToggleReplyVote = (questionId: string, replyId: string) => {
    if (!canParticipate) return;
    const already = Boolean(votedReplyIds[replyId]);
    setVotedReplyIds((prev) => ({ ...prev, [replyId]: !already }));
    onChangeItems((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              repliesList: q.repliesList.map((r) =>
                r.id === replyId ? { ...r, votes: r.votes + (already ? -1 : 1) } : r
              ),
            }
          : q
      )
    );
  };

  const handleAcceptReply = (questionId: string, replyId: string, authorName: string) => {
    if (!canParticipate) return;
    onChangeItems((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        const target = q.repliesList.find((r) => r.id === replyId);
        const willAccept = target ? !target.isAccepted : true;
        return {
          ...q,
          resolved: willAccept,
          acceptedBy: willAccept ? authorName : undefined,
          repliesList: q.repliesList.map((r) => ({
            ...r,
            isAccepted: r.id === replyId ? willAccept : false,
          })),
        };
      })
    );
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canParticipate || !activeQuestion || !replyText.trim()) return;

    const newReply = {
      id: `rep-${Date.now()}`,
      author: CURRENT_USER,
      createdAt: "À l'instant",
      content: replyText.trim(),
      codeSnippet: replyCode.trim()
        ? {
            filename: 'solution_snippet.txt',
            language: collectiveTech || 'Code',
            code: replyCode.trim(),
          }
        : undefined,
      votes: 1,
      isAccepted: false,
      isSolution: markAsSolution,
    };

    onChangeItems((prev) =>
      prev.map((q) =>
        q.id === activeQuestion.id
          ? {
              ...q,
              replies: q.replies + 1,
              repliesList: [...q.repliesList, newReply],
            }
          : q
      )
    );
    setReplyText('');
    setReplyCode('');
    setShowReplyCodeInput(false);
  };

  const handleJoinAsCollaborator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canParticipate || !activeQuestion) return;
    const roleText = collabRole.trim() || 'Contribution code & tests API';

    onChangeItems((prev) =>
      prev.map((q) =>
        q.id === activeQuestion.id
          ? {
              ...q,
              collaboratorsList: [
                ...q.collaboratorsList,
                {
                  id: `collab-${Date.now()}`,
                  developer: CURRENT_USER,
                  role: roleText,
                  availability: 'Disponible immédiatement',
                },
              ],
            }
          : q
      )
    );
    setCollabRole('');
  };

  const handleInviteMember = (memberHandle: string, memberName: string) => {
    if (!canParticipate || !activeQuestion) return;
    const member = ALL_MEMBERS.find((m) => m.handle === memberHandle);
    if (!member) return;
    if (activeQuestion.collaboratorsList.some((c) => c.developer.id === member.id)) return;

    onChangeItems((prev) =>
      prev.map((q) =>
        q.id === activeQuestion.id
          ? {
              ...q,
              collaboratorsList: [
                ...q.collaboratorsList,
                {
                  id: `collab-${Date.now()}`,
                  developer: member,
                  role: `Identifié par ${CURRENT_USER.name} (${memberName})`,
                  availability: 'Invitation envoyée',
                },
              ],
            }
          : q
      )
    );
  };

  const handleAddEcosystemItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canParticipate || !activeQuestion || !ecoTitle.trim()) return;

    onChangeItems((prev) =>
      prev.map((q) =>
        q.id === activeQuestion.id
          ? {
              ...q,
              ecosystemItems: [
                {
                  id: `eco-${Date.now()}`,
                  kind: ecoKind,
                  title: ecoTitle.trim(),
                  description:
                    ecoDescription.trim() ||
                    'Détail ajouté depuis l’écosystème de la question.',
                  author: CURRENT_USER,
                  createdAt: "À l'instant",
                  severityOrImpact:
                    ecoKind === 'bug'
                      ? 'Bug signalé · À vérifier'
                      : 'Amélioration proposée',
                },
                ...q.ecosystemItems,
              ],
            }
          : q
      )
    );
    setEcoTitle('');
    setEcoDescription('');
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canParticipate || !newTitle.trim() || !newBody.trim()) return;

    const parsedTechs = newTechs
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const created: DiscussionItem = {
      id: `qa-${Date.now()}`,
      kind: newKind,
      kindLabel: QA_KIND_LABELS[newKind],
      title: newTitle.trim(),
      excerpt: newBody.trim().slice(0, 160),
      fullBody: newBody.trim(),
      codeSnippet: newCode.trim()
        ? {
            filename: 'extrait_code.txt',
            language: parsedTechs[0] || 'Code',
            code: newCode.trim(),
          }
        : undefined,
      author: CURRENT_USER,
      createdAt: "À l'instant",
      technologies: parsedTechs.length > 0 ? parsedTechs : ['Architecture'],
      votes: 1,
      replies: 0,
      views: '1',
      resolved: false,
      following: true,
      repliesList: [],
      collaboratorsList: [
        {
          id: `collab-init-${Date.now()}`,
          developer: CURRENT_USER,
          role: 'Auteur de la question',
          availability: 'Actif',
        },
      ],
      ecosystemItems: [],
    };

    onChangeItems((prev) => [created, ...prev]);
    setNewTitle('');
    setNewBody('');
    setNewCode('');
    setIsComposerOpen(false);
    setActiveId(created.id);
    setEcosystemTab('answers');
  };

  return (
    <div className="space-y-4">
      {/* Bandeau de distinction explicite entre Q&R du collectif et Q&R publiques */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          {scope === 'collective' ? (
            collectiveVisibility === 'Privé' ? (
              <Lock className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            ) : (
              <HelpCircle className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
            )
          ) : (
            <Globe className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">
              {scope === 'collective'
                ? `Questions & Réponses du collectif · ${collectiveName}`
                : 'Questions & Réponses publiques · Sangisa'}
            </p>
            <p className="text-slate-500">
              {scope === 'collective'
                ? `Espace Q&R rattaché uniquement à ce collectif (${collectiveVisibility}) — distinct des Q&R publiques générales.`
                : 'Questions techniques ouvertes à toute la communauté Sangisa (statut résolu, réponses acceptées, collaborateurs et bugs).'}
            </p>
          </div>
        </div>

        {canParticipate ? (
          <button
            type="button"
            onClick={() => setIsComposerOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Poser une question</span>
          </button>
        ) : (
          onRequestJoin && (
            <button
              type="button"
              onClick={onRequestJoin}
              className="whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Rejoindre pour poser / répondre
            </button>
          )
        )}
      </div>

      {!activeQuestion ? (
        <div className="space-y-4">
          {/* Barre recherche & onglets spécifiques Q&R */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  scope === 'collective'
                    ? `Rechercher une question technique dans ${collectiveName}...`
                    : 'Rechercher une question publique, un extrait, un membre (@...) ou une techno...'
                }
                aria-label="Rechercher dans les Questions & Réponses"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-1 overflow-x-auto text-xs font-medium">
                {(
                  [
                    { id: 'all', label: 'Toutes' },
                    { id: 'unanswered', label: 'Sans réponse' },
                    { id: 'resolved', label: 'Résolues' },
                    { id: 'popular', label: 'Populaires' },
                    { id: 'following', label: 'Suivies' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 transition-colors ${
                      activeTab === tab.id
                        ? 'bg-slate-900 font-semibold text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {selectedTech && (
                <button
                  type="button"
                  onClick={() => setSelectedTech(null)}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Filtre #{selectedTech} ×
                </button>
              )}
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="font-display text-base font-semibold text-slate-900">
                Aucune question trouvée pour ces critères
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Modifiez les filtres ou posez une question technique avec extrait de code.
              </p>
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedKind('all');
                    setActiveTab('all');
                    setSelectedTech(null);
                    setSearchQuery('');
                  }}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Réinitialiser
                </button>
                {canParticipate && (
                  <button
                    type="button"
                    onClick={() => setIsComposerOpen(true)}
                    className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Poser une question
                  </button>
                )}
              </div>
            </div>
          ) : (
            filteredQuestions.map((item) => {
              const isVoted = Boolean(votedIds[item.id]);
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        initials={item.author.initials}
                        name={item.author.name}
                        tone={item.author.avatarTone}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs">
                          <span className="font-semibold text-slate-900">
                            {item.author.name}
                          </span>
                          <span className="text-slate-400">{item.author.handle}</span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="text-slate-500">{item.createdAt}</span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
                          <span className="font-medium text-blue-700">{item.kindLabel}</span>
                          <span aria-hidden="true">·</span>
                          {item.resolved ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Résolue
                            </span>
                          ) : (
                            <span className="font-medium text-orange-600">
                              Ouverte · En attente de solution
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFollowQuestion(item.id)}
                      className={`whitespace-nowrap shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        item.following
                          ? 'border-blue-200 bg-blue-50 text-blue-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {item.following ? 'Suivie' : 'Suivre'}
                    </button>
                  </div>

                  <h2 className="mt-3.5 font-display text-lg font-semibold leading-snug text-slate-900">
                    <button
                      type="button"
                      onClick={() => openEcosystem(item.id, 'answers')}
                      className="text-left hover:text-blue-700 focus:outline-none"
                    >
                      {item.title}
                    </button>
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {renderTextWithMentions(item.excerpt)}
                  </p>

                  {item.codeSnippet && (
                    <div className="mt-4 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
                      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <Terminal className="h-3 w-3 text-orange-400" aria-hidden="true" />
                          {item.codeSnippet.filename}
                        </span>
                        <span className="font-mono">{item.codeSnippet.language}</span>
                      </div>
                      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                        <code>{item.codeSnippet.code}</code>
                      </pre>
                    </div>
                  )}

                  <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
                    {item.technologies.map((tech) => (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => setSelectedTech(tech)}
                        className="hover:text-blue-700 transition-colors"
                      >
                        #{tech}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs text-slate-600 tabular-nums">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => toggleVoteQuestion(item.id)}
                        disabled={!canParticipate}
                        className={`inline-flex items-center gap-1.5 transition-colors ${
                          isVoted ? 'font-semibold text-blue-700' : 'hover:text-blue-700'
                        } disabled:opacity-60`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.votes} utiles</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEcosystem(item.id, 'answers')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900"
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.repliesList.length} réponses</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEcosystem(item.id, 'collaborators')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900"
                        title="Collaborateurs"
                      >
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.collaboratorsList.length}</span>
                      </button>

                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.views}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEcosystem(item.id, 'answers')}
                      className="whitespace-nowrap font-semibold text-blue-700 hover:underline"
                    >
                      Ouvrir l&apos;écosystème Q&amp;R →
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      ) : (
        /* VUE ÉCOSYSTÈME COMPLET DE LA QUESTION */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Retour aux questions</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFollowQuestion(activeQuestion.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeQuestion.following
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {activeQuestion.following ? 'Question suivie' : 'Suivre'}
              </button>
              {canParticipate && (
                <button
                  type="button"
                  onClick={() => {
                    setEcoKind('bug');
                    setEcosystemTab('improvements');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Bug className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Signaler un bug</span>
                </button>
              )}
            </div>
          </div>

          <article className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar
                  initials={activeQuestion.author.initials}
                  name={activeQuestion.author.name}
                  tone={activeQuestion.author.avatarTone}
                  size="md"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 text-xs">
                    <span className="font-semibold text-slate-900">
                      {activeQuestion.author.name}
                    </span>
                    <span className="text-slate-400">{activeQuestion.author.handle}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-500">{activeQuestion.createdAt}</span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-blue-700">
                    {activeQuestion.kindLabel} ·{' '}
                    {scope === 'collective' ? `Collectif ${collectiveName}` : 'Public Sangisa'}
                  </p>
                </div>
              </div>

              {activeQuestion.resolved ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Résolue
                </span>
              ) : (
                <span className="text-xs font-semibold text-orange-600">Ouverte</span>
              )}
            </div>

            <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
              {activeQuestion.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {renderTextWithMentions(activeQuestion.fullBody)}
            </p>

            {activeQuestion.codeSnippet && (
              <div className="mt-4 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
                <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Terminal className="h-3 w-3 text-orange-400" aria-hidden="true" />
                    {activeQuestion.codeSnippet.filename}
                  </span>
                  <span className="font-mono">{activeQuestion.codeSnippet.language}</span>
                </div>
                <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                  <code>{activeQuestion.codeSnippet.code}</code>
                </pre>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 tabular-nums">
              <div className="flex flex-wrap items-center gap-3">
                {activeQuestion.technologies.map((tech) => (
                  <span key={tech} className="font-medium text-slate-600">
                    #{tech}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => toggleVoteQuestion(activeQuestion.id)}
                disabled={!canParticipate}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-semibold transition-colors ${
                  votedIds[activeQuestion.id]
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{activeQuestion.votes} votes utiles</span>
              </button>
            </div>
          </article>

          {/* Onglets de l'écosystème de la question */}
          <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setEcosystemTab('answers')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                ecosystemTab === 'answers'
                  ? 'bg-blue-700 font-semibold text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Réponses &amp; Solutions ({activeQuestion.repliesList.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setEcosystemTab('collaborators')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                ecosystemTab === 'collaborators'
                  ? 'bg-blue-700 font-semibold text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Collaborateurs ({activeQuestion.collaboratorsList.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setEcosystemTab('improvements')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                ecosystemTab === 'improvements'
                  ? 'bg-blue-700 font-semibold text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Améliorations &amp; Bugs ({activeQuestion.ecosystemItems.length})</span>
            </button>
          </div>

          {ecosystemTab === 'answers' && (
            <div className="space-y-4">
              {activeQuestion.repliesList.map((reply) => {
                const isReplyVoted = Boolean(votedReplyIds[reply.id]);
                return (
                  <article
                    key={reply.id}
                    className={`rounded-xl border p-5 ${
                      reply.isAccepted
                        ? 'border-emerald-300 bg-emerald-50/30'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          initials={reply.author.initials}
                          name={reply.author.name}
                          tone={reply.author.avatarTone}
                          size="sm"
                        />
                        <div className="text-xs">
                          <span className="font-semibold text-slate-900">
                            {reply.author.name}
                          </span>{' '}
                          <span className="text-slate-400">{reply.author.handle}</span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span className="text-slate-500">{reply.createdAt}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        {reply.isSolution && (
                          <span className="font-medium text-blue-700">Solution proposée</span>
                        )}
                        {reply.isAccepted && (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Réponse acceptée
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-800">
                      {renderTextWithMentions(reply.content)}
                    </p>

                    {reply.codeSnippet && (
                      <div className="mt-3 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-1.5 text-[11px] text-slate-400 font-mono">
                          <span>{reply.codeSnippet.filename}</span>
                          <span>{reply.codeSnippet.language}</span>
                        </div>
                        <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                          <code>{reply.codeSnippet.code}</code>
                        </pre>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs tabular-nums">
                      <button
                        type="button"
                        onClick={() => handleToggleReplyVote(activeQuestion.id, reply.id)}
                        disabled={!canParticipate}
                        className={`inline-flex items-center gap-1.5 font-medium ${
                          isReplyVoted
                            ? 'text-blue-700 font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{reply.votes} utile</span>
                      </button>

                      {canParticipate && (
                        <button
                          type="button"
                          onClick={() =>
                            handleAcceptReply(
                              activeQuestion.id,
                              reply.id,
                              reply.author.name
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-colors ${
                            reply.isAccepted
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {reply.isAccepted
                              ? 'Solution acceptée'
                              : 'Accepter cette réponse'}
                          </span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}

              {canParticipate ? (
                <form
                  onSubmit={handleSubmitReply}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-slate-900">
                      Publier une réponse ou une solution
                    </h3>
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={markAsSolution}
                        onChange={(e) => setMarkAsSolution(e.target.checked)}
                        className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                      <span>Marquer comme solution technique</span>
                    </label>
                  </div>

                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Expliquez votre solution et identifiez un membre avec @ (ex: @aminadiallo)..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <AtSign className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Identifier :</span>
                    </span>
                    {SUGGESTED_DEVELOPERS.map((dev) => (
                      <button
                        key={dev.id}
                        type="button"
                        onClick={() =>
                          setReplyText((prev) =>
                            prev ? `${prev.trim()} ${dev.handle} ` : `${dev.handle} `
                          )
                        }
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
                      >
                        {dev.handle}
                      </button>
                    ))}
                  </div>

                  {showReplyCodeInput && (
                    <textarea
                      rows={4}
                      value={replyCode}
                      onChange={(e) => setReplyCode(e.target.value)}
                      placeholder="Collez un extrait de code ou un exemple de configuration..."
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                    />
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setShowReplyCodeInput((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      <Code2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      <span>
                        {showReplyCodeInput
                          ? 'Masquer le bloc code'
                          : 'Ajouter un extrait de code'}
                      </span>
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Publier la réponse</span>
                    </button>
                  </div>
                </form>
              ) : (
                onRequestJoin && (
                  <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-600">
                      Rejoignez ce collectif pour proposer une solution ou accepter une réponse.
                    </p>
                    <button
                      type="button"
                      onClick={onRequestJoin}
                      className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Rejoindre le collectif
                    </button>
                  </div>
                )
              )}
            </div>
          )}

          {ecosystemTab === 'collaborators' && (
            <div className="space-y-4">
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Développeurs mobilisés sur cette question
                </h3>
                {activeQuestion.collaboratorsList.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">
                    Aucun collaborateur mobilisé pour le moment.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {activeQuestion.collaboratorsList.map((collab) => (
                      <li
                        key={collab.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar
                            initials={collab.developer.initials}
                            name={collab.developer.name}
                            tone={collab.developer.avatarTone}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-slate-900">
                              {collab.developer.name}{' '}
                              <span className="font-normal text-slate-400">
                                {collab.developer.handle}
                              </span>
                            </p>
                            <p className="truncate text-xs text-slate-600">{collab.role}</p>
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] font-medium text-emerald-700">
                          {collab.availability}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {canParticipate && (
                <form
                  onSubmit={handleJoinAsCollaborator}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Rejoindre ou inviter des collaborateurs
                  </h3>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={collabRole}
                      onChange={(e) => setCollabRole(e.target.value)}
                      placeholder="Votre rôle proposé (ex: Tests OpenAPI, Indexation SQL)..."
                      className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="whitespace-nowrap rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Proposer ma collaboration
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-xs text-slate-500">Identifier un membre :</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {SUGGESTED_DEVELOPERS.map((dev) => (
                        <button
                          key={dev.id}
                          type="button"
                          onClick={() => handleInviteMember(dev.handle, dev.name)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {dev.name} ({dev.handle})
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {ecosystemTab === 'improvements' && (
            <div className="space-y-4">
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Améliorations proposées &amp; Bugs signalés
                </h3>

                {activeQuestion.ecosystemItems.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">
                    Aucun signalement de bug ni proposition d&apos;amélioration pour le moment.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {activeQuestion.ecosystemItems.map((eco) => (
                      <li key={eco.id} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold ${
                              eco.kind === 'bug' ? 'text-rose-700' : 'text-orange-600'
                            }`}
                          >
                            {eco.kind === 'bug' ? (
                              <Bug className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {eco.kind === 'bug' ? 'Bug signalé' : 'Amélioration'}
                            </span>
                          </span>
                          <span className="text-slate-500">{eco.severityOrImpact}</span>
                        </div>
                        <h4 className="mt-1 font-display text-sm font-semibold text-slate-900">
                          {eco.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {eco.description}
                        </p>
                        <p className="mt-1.5 text-[11px] text-slate-400">
                          Par {eco.author.name} · {eco.createdAt}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {canParticipate && (
                <form
                  onSubmit={handleAddEcosystemItem}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-slate-900">
                      Contribuer à l&apos;écosystème de cette question
                    </h3>
                    <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setEcoKind('improvement')}
                        className={`rounded-md px-2.5 py-1 ${
                          ecoKind === 'improvement'
                            ? 'bg-white font-semibold text-slate-900 shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        Amélioration
                      </button>
                      <button
                        type="button"
                        onClick={() => setEcoKind('bug')}
                        className={`rounded-md px-2.5 py-1 ${
                          ecoKind === 'bug'
                            ? 'bg-white font-semibold text-rose-700 shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        Signaler un bug
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={ecoTitle}
                    onChange={(e) => setEcoTitle(e.target.value)}
                    placeholder={
                      ecoKind === 'bug'
                        ? 'Résumé du bug constaté...'
                        : 'Titre de votre proposition d’amélioration...'
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={ecoDescription}
                    onChange={(e) => setEcoDescription(e.target.value)}
                    placeholder="Étapes de reproduction, impact ou solution envisagée..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      {ecoKind === 'bug'
                        ? 'Enregistrer le signalement'
                        : 'Publier l’amélioration'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal de création d'une question Q&R */}
      {isComposerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Poser une question technique"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {scope === 'collective'
                    ? `Poser une question dans ${collectiveName}`
                    : 'Poser une question publique sur Sangisa'}
                </h2>
                <p className="text-xs text-slate-500">
                  {scope === 'collective'
                    ? `Visible uniquement dans l'espace Q&R de ${collectiveName} (${collectiveVisibility}).`
                    : 'Visible publiquement dans le module Questions & Réponses de Sangisa.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateQuestion} className="mt-4 space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700">Nature du sujet Q&amp;R</p>
                <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                  {(
                    ['question', 'bug', 'improvement', 'collaboration'] as DiscussionKind[]
                  ).map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setNewKind(kind)}
                      className={`rounded-md px-3 py-1.5 transition-colors ${
                        newKind === kind
                          ? 'bg-blue-700 font-semibold text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {QA_KIND_LABELS[kind]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor={`qa-title-${scope}`}
                  className="block text-xs font-semibold text-slate-700"
                >
                  Intitulé du problème ou de la question
                </label>
                <input
                  id={`qa-title-${scope}`}
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex: Problème de sérialisation imbriquée avec Django REST Framework..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor={`qa-body-${scope}`}
                  className="block text-xs font-semibold text-slate-700"
                >
                  Contexte technique &amp; mentions (@membre)
                </label>
                <textarea
                  id={`qa-body-${scope}`}
                  rows={4}
                  required
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Expliquez le comportement attendu, les erreurs reçues ou le besoin de collaboration..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`qa-techs-${scope}`}
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Technologies (séparées par des virgules)
                  </label>
                  <input
                    id={`qa-techs-${scope}`}
                    type="text"
                    value={newTechs}
                    onChange={(e) => setNewTechs(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-slate-700">
                    Identifier des membres
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {SUGGESTED_DEVELOPERS.map((dev) => (
                      <button
                        key={dev.id}
                        type="button"
                        onClick={() =>
                          setNewBody((prev) =>
                            prev ? `${prev.trim()} ${dev.handle} ` : `${dev.handle} `
                          )
                        }
                        className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
                      >
                        {dev.handle}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`qa-code-${scope}`}
                  className="block text-xs font-semibold text-slate-700"
                >
                  Extrait de code reproductible (facultatif)
                </label>
                <textarea
                  id={`qa-code-${scope}`}
                  rows={3}
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="# Optionnel : collez l'extrait de code ou la requête..."
                  className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  {scope === 'collective'
                    ? `Publier dans ${collectiveName}`
                    : 'Publier en Q&R publique'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
