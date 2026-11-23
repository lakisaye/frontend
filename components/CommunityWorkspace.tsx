'use client';

import React, { useMemo, useState } from 'react';
import {
  Bug,
  Eye,
  Heart,
  HelpCircle,
  Layers,
  Lightbulb,
  MessageSquare,
  Plus,
  Users,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { CollectivesSection } from '@/components/community/CollectivesSection';
import { QaWorkspace } from '@/components/community/QaWorkspace';
import {
  COMMUNITY_DISCUSSIONS,
  TECHNOLOGY_COLLECTIVES,
  type DiscussionItem,
  type DiscussionKind,
  type TechnologyCollective,
} from '@/data/sangisaData';

type CommunitySpace = 'collectives' | 'qa';
type FeedTab = 'all' | 'following' | 'unanswered' | 'resolved' | 'popular';

/**
 * Espace Communauté Sangisa (données statiques interactives) :
 * - Collectifs technologiques (hébergent Discussions internes, Q&R du collectif, Ressources, Membres et Admin)
 * - Questions & Réponses publiques (espace Q&R ouvert à toute la communauté avec écosystème complet)
 */
export function CommunityWorkspace() {
  const [communitySpace, setCommunitySpace] = useState<CommunitySpace>('collectives');
  const [selectedCollectiveId, setSelectedCollectiveId] = useState<string | null>(null);

  const [collectives, setCollectives] = useState<TechnologyCollective[]>(TECHNOLOGY_COLLECTIVES);
  const [publicQuestions, setPublicQuestions] = useState<DiscussionItem[]>(COMMUNITY_DISCUSSIONS);

  const [selectedKind, setSelectedKind] = useState<'all' | DiscussionKind>('all');
  const [activeTab, setActiveTab] = useState<FeedTab>('all');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [isPublicQaComposerOpen, setIsPublicQaComposerOpen] = useState(false);

  const allTechnologies = useMemo(() => {
    const counts = new Map<string, number>();
    publicQuestions.forEach((q) => {
      q.technologies.forEach((t) => {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      });
    });
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [publicQuestions]);

  const popularQuestions = useMemo(
    () => [...publicQuestions].sort((a, b) => b.votes - a.votes).slice(0, 3),
    [publicQuestions]
  );

  const toggleJoinCollective = (id: string) => {
    setCollectives((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (c.joinMode === 'approval' && !c.joined) {
          return { ...c, pendingApproval: !c.pendingApproval };
        }
        const nextJoined = !c.joined;
        const nextCount = Math.max(0, c.membersCount + (nextJoined ? 1 : -1));
        return {
          ...c,
          joined: nextJoined,
          pendingApproval: false,
          membersCount: nextCount,
          members: `${nextCount.toLocaleString('fr-FR')} membres`,
        };
      })
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête du module Communauté */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Communauté &amp; Collectifs technologiques
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Rejoignez des collectifs spécialisés (discussions, Q&amp;R internes et ressources) ou participez aux Questions &amp; Réponses publiques.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setCommunitySpace('qa');
              setActiveQuestionId(null);
              setIsPublicQaComposerOpen(true);
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Poser une question publique</span>
          </button>
        </div>
      </div>

      {/* Navigation des 2 espaces publics du module Communauté */}
      <nav
        aria-label="Espaces du module Communauté"
        className="mt-6 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 text-xs font-medium"
      >
        <button
          type="button"
          onClick={() => setCommunitySpace('collectives')}
          className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 transition-colors ${
            communitySpace === 'collectives'
              ? 'bg-blue-700 font-semibold text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>
            Collectifs technologiques ({collectives.filter((c) => !c.archived).length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCommunitySpace('qa');
            setActiveQuestionId(null);
          }}
          className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 transition-colors ${
            communitySpace === 'qa'
              ? 'bg-blue-700 font-semibold text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          <span>Questions &amp; Réponses publiques ({publicQuestions.length})</span>
        </button>
      </nav>

      {/* ESPACE 1 : COLLECTIFS TECHNOLOGIQUES (Discussions, Q&R du collectif, Ressources) */}
      {communitySpace === 'collectives' && (
        <div className="mt-6">
          <CollectivesSection
            collectives={collectives}
            onUpdateCollectives={setCollectives}
            selectedCollectiveId={selectedCollectiveId}
            onSelectCollectiveId={setSelectedCollectiveId}
          />
        </div>
      )}

      {/* ESPACE 2 : QUESTIONS & RÉPONSES PUBLIQUES */}
      {communitySpace === 'qa' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Colonne gauche : Filtres Q&R publiques & Technologies */}
          <aside aria-label="Filtres Questions & Réponses" className="space-y-6 lg:col-span-3">
            <nav className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="px-3 pb-2 text-xs font-semibold text-slate-500">
                Catégories Q&amp;R publiques
              </p>
              <ul className="space-y-1 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKind('all');
                      setActiveQuestionId(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                      selectedKind === 'all'
                        ? 'bg-blue-700 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <HelpCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Toutes les questions</span>
                    </span>
                    <span className="tabular-nums">{publicQuestions.length}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKind('question');
                      setActiveQuestionId(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                      selectedKind === 'question'
                        ? 'bg-blue-700 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      <span>Questions techniques</span>
                    </span>
                    <span className="tabular-nums">
                      {publicQuestions.filter((q) => q.kind === 'question').length}
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKind('bug');
                      setActiveQuestionId(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                      selectedKind === 'bug'
                        ? 'bg-blue-700 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Bug className="h-4 w-4" aria-hidden="true" />
                      <span>Signalements de bugs</span>
                    </span>
                    <span className="tabular-nums">
                      {publicQuestions.filter((q) => q.kind === 'bug').length}
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKind('improvement');
                      setActiveQuestionId(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                      selectedKind === 'improvement'
                        ? 'bg-blue-700 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Lightbulb className="h-4 w-4" aria-hidden="true" />
                      <span>Améliorations</span>
                    </span>
                    <span className="tabular-nums">
                      {publicQuestions.filter((q) => q.kind === 'improvement').length}
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKind('collaboration');
                      setActiveQuestionId(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                      selectedKind === 'collaboration'
                        ? 'bg-blue-700 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Users className="h-4 w-4" aria-hidden="true" />
                      <span>Collaborateurs</span>
                    </span>
                    <span className="tabular-nums">
                      {publicQuestions.filter((q) => q.kind === 'collaboration').length}
                    </span>
                  </button>
                </li>
              </ul>
            </nav>

            {/* Filtre par technologie */}
            <section className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xs font-semibold text-slate-900">
                  Technologies publiques
                </h2>
                {selectedTech && (
                  <button
                    type="button"
                    onClick={() => setSelectedTech(null)}
                    className="text-xs font-medium text-blue-700 hover:underline"
                  >
                    Réinitialiser
                  </button>
                )}
              </div>

              <ul className="mt-3 space-y-1 text-xs tabular-nums">
                {allTechnologies.map((tech) => {
                  const isSelected = selectedTech === tech.name;
                  return (
                    <li key={tech.name}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTech(isSelected ? null : tech.name);
                          setActiveQuestionId(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left transition-colors ${
                          isSelected
                            ? 'bg-blue-50 font-semibold text-blue-700'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span>#{tech.name}</span>
                        <span className="text-slate-400">{tech.count}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </aside>

          {/* Colonne centrale : Moteur Q&R publiques + Écosystème complet */}
          <div className="lg:col-span-6">
            <QaWorkspace
              scope="public"
              items={publicQuestions}
              onChangeItems={setPublicQuestions}
              selectedTech={selectedTech}
              onSelectTech={(t) => {
                setSelectedTech(t);
                setActiveQuestionId(null);
              }}
              activeTab={activeTab}
              onChangeTab={setActiveTab}
              selectedKind={selectedKind}
              onChangeKind={setSelectedKind}
              activeQuestionId={activeQuestionId}
              onChangeActiveQuestionId={setActiveQuestionId}
              isComposerOpenExternal={isPublicQaComposerOpen}
              onSetComposerOpenExternal={setIsPublicQaComposerOpen}
            />
          </div>

          {/* Colonne droite : Questions populaires + Accès aux Collectifs */}
          <aside
            aria-label="Questions populaires et collectifs"
            className="space-y-6 lg:col-span-3"
          >
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Questions populaires
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setActiveQuestionId(null);
                    setActiveTab('popular');
                  }}
                  className="text-xs font-medium text-blue-700 hover:underline"
                >
                  Tout voir
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {popularQuestions.map((pq) => (
                  <article
                    key={pq.id}
                    className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="font-medium text-slate-800 truncate">
                        {pq.author.name}
                      </span>
                      <span className="shrink-0">{pq.createdAt}</span>
                    </div>
                    <h3 className="mt-1 text-xs font-semibold leading-snug text-slate-900">
                      <button
                        type="button"
                        onClick={() => setActiveQuestionId(pq.id)}
                        className="text-left hover:text-blue-700"
                      >
                        {pq.title}
                      </button>
                    </h3>
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      {pq.technologies.map((t) => `#${t}`).join(' · ')}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Heart className="h-3 w-3 text-orange-500" aria-hidden="true" />
                          {pq.votes}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" aria-hidden="true" />
                          {pq.repliesList.length}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        {pq.views}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Collectifs technologiques
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCollectiveId(null);
                    setCommunitySpace('collectives');
                  }}
                  className="text-xs font-medium text-blue-700 hover:underline"
                >
                  Tout voir
                </button>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Retrouvez les <strong>Discussions</strong>, les <strong>Q&amp;R internes</strong> et les <strong>Ressources</strong> au sein de chaque collectif.
              </p>

              <ul className="mt-4 space-y-3.5">
                {collectives.slice(0, 4).map((col) => (
                  <li
                    key={col.id}
                    className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar
                        initials={col.monogram}
                        name={col.name}
                        tone={col.tone}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCollectiveId(col.id);
                            setCommunitySpace('collectives');
                          }}
                          className="block truncate text-left text-xs font-semibold text-slate-900 hover:text-blue-700"
                        >
                          {col.name}
                        </button>
                        <p className="truncate text-[11px] text-slate-500 tabular-nums">
                          {col.members} · {col.accessLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleJoinCollective(col.id)}
                      className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        col.joined
                          ? 'border border-slate-200 bg-slate-50 text-slate-700'
                          : col.pendingApproval
                          ? 'border border-amber-200 bg-amber-50 text-amber-800'
                          : 'bg-blue-700 text-white hover:bg-blue-800'
                      }`}
                    >
                      {col.joined
                        ? 'Membre'
                        : col.pendingApproval
                        ? 'En attente'
                        : col.joinMode === 'approval'
                        ? 'Demander'
                        : 'Rejoindre'}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
