'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import { Kanban, Plus, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { JobCard } from '@/components/opportunities/OpportunityCards';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import {
  CONTRACT_TYPES,
  WORK_MODES,
  filterAndSortJobs,
} from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';

const PAGE_SIZE = 6;

export function JobsExploreWorkspace() {
  const {
    jobs,
    applications,
    favoriteJobIds,
    profile,
    currentUserId,
    toggleFavoriteJob,
  } = useOpportunitiesStore();

  const [query, setQuery] = useState('');
  const [contractType, setContractType] = useState('all');
  const [domain, setDomain] = useState('all');
  const [skill, setSkill] = useState('');
  const [experience, setExperience] = useState<'all' | 'junior' | 'mid' | 'senior'>('all');
  const [location, setLocation] = useState('');
  const [salaryMin, setSalaryMin] = useState<'all' | '1000' | '2000' | '3000'>('all');
  const [workMode, setWorkMode] = useState('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'recent'>('relevance');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const domains = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.domain))).sort(),
    [jobs],
  );

  const appliedJobIds = useMemo(
    () =>
      new Set(
        applications
          .filter((a) => a.applicantId === currentUserId)
          .map((a) => a.jobId),
      ),
    [applications, currentUserId],
  );

  const filteredJobs = useMemo(
    () =>
      filterAndSortJobs(jobs, {
        query,
        contractType,
        domain,
        skill,
        experience,
        location,
        salaryMin,
        workMode,
        sortBy,
        userSkills: profile.skills,
      }),
    [
      jobs,
      query,
      contractType,
      domain,
      skill,
      experience,
      location,
      salaryMin,
      workMode,
      sortBy,
      profile.skills,
    ],
  );

  const displayedJobs = filteredJobs.slice(0, visibleCount);
  const hasMore = visibleCount < filteredJobs.length;

  const resetFilters = () => {
    setQuery('');
    setContractType('all');
    setDomain('all');
    setSkill('');
    setExperience('all');
    setLocation('');
    setSalaryMin('all');
    setWorkMode('all');
    setSortBy('relevance');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <OpportunitiesShell activeSection="jobs">
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700">
              Marché de l’emploi & Recrutement
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Offres d’emploi
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Postes techniques et métiers dans tous les secteurs : CDI, CDD, stages,
              alternances, freelances et consultants.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/opportunites/recrutement"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Kanban className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Espace recruteur</span>
            </Link>
            <Link
              href="/opportunites/emplois/nouvelle"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publier une offre</span>
            </Link>
          </div>
        </div>

        {/* Barre de recherche & Filtres */}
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
                placeholder="Rechercher un intitulé de poste, entreprise, secteur ou compétence..."
                aria-label="Rechercher une offre d’emploi"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Trier les offres"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'relevance' | 'recent')}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="relevance">Tri : Pertinence</option>
                <option value="recent">Tri : Date de publication</option>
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

          {/* Contrats interactifs */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setContractType('all');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                contractType === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tous contrats
            </button>
            {CONTRACT_TYPES.map((ct) => (
              <button
                key={ct}
                type="button"
                onClick={() => {
                  setContractType(ct);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  contractType === ct
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {ct}
              </button>
            ))}
          </div>

          {/* Filtres combinables */}
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Domaine
              </label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="all">Tous domaines</option>
                {domains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Compétence
              </label>
              <input
                type="text"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                placeholder="Ex : TypeScript, Paie, Figma"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Expérience
              </label>
              <select
                value={experience}
                onChange={(e) =>
                  setExperience(e.target.value as 'all' | 'junior' | 'mid' | 'senior')
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="all">Tous niveaux</option>
                <option value="junior">Junior (0–1 an)</option>
                <option value="mid">Intermédiaire (2–3 ans)</option>
                <option value="senior">Confirmé / Senior (4+ ans)</option>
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
                placeholder="Ex : Kigali, Abidjan..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Salaire minimum
              </label>
              <select
                value={salaryMin}
                onChange={(e) =>
                  setSalaryMin(e.target.value as 'all' | '1000' | '2000' | '3000')
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="all">Indifférent</option>
                <option value="1000">1 000 $+ / mois</option>
                <option value="2000">2 000 $+ / mois</option>
                <option value="3000">3 000 $+ / mois</option>
              </select>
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
          </div>
        </section>

        {/* Compteur */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <p className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {filteredJobs.length}
            </span>{' '}
            offre{filteredJobs.length > 1 ? 's' : ''} trouvée
            {filteredJobs.length > 1 ? 's' : ''}
          </p>
          <p className="font-mono text-[11px] tabular-nums">
            Affichées : {displayedJobs.length} / {filteredJobs.length}
          </p>
        </div>

        {displayedJobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-display text-base font-bold text-slate-900">
              Aucune offre ne correspond à ces critères
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Modifiez un filtre ou réinitialisez votre recherche pour voir toutes les
              opportunités d’emploi.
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
              {displayedJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isFavorite={favoriteJobIds.includes(job.id)}
                  onToggleFavorite={toggleFavoriteJob}
                  hasApplied={appliedJobIds.has(job.id)}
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
                  Afficher plus d’offres (
                  {filteredJobs.length - displayedJobs.length} restante
                  {filteredJobs.length - displayedJobs.length > 1 ? 's' : ''})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </OpportunitiesShell>
  );
}
