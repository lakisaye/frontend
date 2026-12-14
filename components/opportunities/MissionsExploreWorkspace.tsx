'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { MissionCard } from '@/components/opportunities/OpportunityCards';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import {
  COMPENSATION_MODELS,
  MISSION_CATEGORIES,
  PARTICIPATION_MODES,
  WORK_MODES,
  filterAndSortMissions,
} from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';

const PAGE_SIZE = 6;

export function MissionsExploreWorkspace() {
  const {
    missions,
    participations,
    favoriteMissionIds,
    profile,
    currentUserId,
    toggleFavoriteMission,
  } = useOpportunitiesStore();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [skill, setSkill] = useState('');
  const [compensation, setCompensation] = useState('all');
  const [budgetRange, setBudgetRange] = useState<
    'all' | 'volunteer' | 'under2000' | '2000to4000' | 'over4000'
  >('all');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState('all');
  const [participationMode, setParticipationMode] = useState('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'recent' | 'popular'>('relevance');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const participatedIds = useMemo(
    () =>
      new Set(
        participations
          .filter((p) => p.userId === currentUserId)
          .map((p) => p.missionId),
      ),
    [participations, currentUserId],
  );

  const filteredMissions = useMemo(
    () =>
      filterAndSortMissions(missions, {
        query,
        category,
        skill,
        compensation,
        budgetRange,
        location,
        workMode,
        participationMode,
        sortBy,
        userSkills: profile.skills,
      }),
    [
      missions,
      query,
      category,
      skill,
      compensation,
      budgetRange,
      location,
      workMode,
      participationMode,
      sortBy,
      profile.skills,
    ],
  );

  const displayedMissions = filteredMissions.slice(0, visibleCount);
  const hasMore = visibleCount < filteredMissions.length;

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setSkill('');
    setCompensation('all');
    setBudgetRange('all');
    setLocation('');
    setWorkMode('all');
    setParticipationMode('all');
    setSortBy('relevance');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <OpportunitiesShell activeSection="missions">
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700">
              Place de marché des missions & défis
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Missions & Collaborations
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Trouvez des défis techniques, prestations rémunérées, projets collaboratifs
              ou initiatives bénévoles.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/opportunites/activites?tab=publications"
              className="whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Gérer mes missions
            </Link>
            <Link
              href="/opportunites/missions/nouvelle"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Créer une mission</span>
            </Link>
          </div>
        </div>

        {/* Barre de recherche & Filtres combinables */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Rechercher par titre, technologie, domaine ou organisation..."
                aria-label="Rechercher une mission"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="mission-sort">
                Trier par
              </label>
              <select
                id="mission-sort"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'relevance' | 'recent' | 'popular')
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="relevance">Tri : Pertinence</option>
                <option value="recent">Tri : Plus récentes</option>
                <option value="popular">Tri : Popularité</option>
              </select>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Réinitialiser</span>
              </button>
            </div>
          </div>

          {/* Raccourcis Catégories interactives */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                category === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Toutes
            </button>
            {MISSION_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grille de filtres avancés */}
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Compétence
              </label>
              <input
                type="text"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                placeholder="Ex : Python, Figma, RGPD"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Rémunération
              </label>
              <select
                value={compensation}
                onChange={(e) => setCompensation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="all">Tous modèles</option>
                {COMPENSATION_MODELS.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Budget
              </label>
              <select
                value={budgetRange}
                onChange={(e) =>
                  setBudgetRange(
                    e.target.value as
                      | 'all'
                      | 'volunteer'
                      | 'under2000'
                      | '2000to4000'
                      | 'over4000',
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="all">Tous budgets</option>
                <option value="volunteer">Bénévole (0 $)</option>
                <option value="under2000">Moins de 2 000 $</option>
                <option value="2000to4000">2 000 $ – 4 000 $</option>
                <option value="over4000">Plus de 4 000 $</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Localisation
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex : Kinshasa, Dakar..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Mode de travail
              </label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="all">Tous modes</option>
                {WORK_MODES.map((wm) => (
                  <option key={wm} value={wm}>
                    {wm}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Participation
              </label>
              <select
                value={participationMode}
                onChange={(e) => setParticipationMode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="all">Tous modes</option>
                {PARTICIPATION_MODES.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Compteur & Résultats */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <p className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {filteredMissions.length}
            </span>{' '}
            mission{filteredMissions.length > 1 ? 's' : ''} trouvée
            {filteredMissions.length > 1 ? 's' : ''}
          </p>
          <p className="font-mono text-[11px] tabular-nums">
            Affichées : {displayedMissions.length} / {filteredMissions.length}
          </p>
        </div>

        {displayedMissions.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-display text-base font-bold text-slate-900">
              Aucune mission ne correspond à vos critères
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Élargissez vos filtres ou réinitialisez la recherche pour explorer toutes
              les missions actives.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {displayedMissions.map((mission) => (
                <MissionCard
                  key={mission.id}
                  mission={mission}
                  isFavorite={favoriteMissionIds.includes(mission.id)}
                  onToggleFavorite={toggleFavoriteMission}
                  hasParticipated={participatedIds.has(mission.id)}
                />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 hover:border-blue-300 hover:text-blue-700"
                >
                  Charger plus de missions (
                  {filteredMissions.length - displayedMissions.length} restante
                  {filteredMissions.length - displayedMissions.length > 1 ? 's' : ''})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </OpportunitiesShell>
  );
}
