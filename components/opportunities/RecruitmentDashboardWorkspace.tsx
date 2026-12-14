'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  FileText,
  Kanban,
  Plus,
  Save,
  Table,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import {
  APPLICATION_STAGES,
  formatShortDate,
  getApplicationStageBadgeClass,
} from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
import type { ApplicationStage, InterviewSchedule, JobApplication } from '@/types/opportunities';

export function RecruitmentDashboardWorkspace() {
  const {
    jobs,
    applications,
    moveApplicationStage,
    updateRecruiterNote,
    scheduleInterview,
  } = useOpportunitiesStore();

  const recruiterJobs = useMemo(
    () => jobs.filter((j) => j.isOwner || applications.some((a) => a.jobId === j.id)),
    [jobs, applications],
  );

  const [selectedJobId, setSelectedJobId] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [interviewModalApp, setInterviewModalApp] = useState<JobApplication | null>(null);

  // Formulaire entretien
  const [intDate, setIntDate] = useState('2026-12-02');
  const [intTime, setIntTime] = useState('11:00');
  const [intType, setIntType] = useState<InterviewSchedule['type']>('Visioconférence');
  const [intLocation, setIntLocation] = useState(
    'https://meet.sangisa.example.com/entretien-candidat',
  );
  const [intInstructions, setIntInstructions] = useState(
    'Prévoir 45 minutes : présentation du parcours suivie d’une étude de cas technique.',
  );

  const filteredApplications = useMemo(
    () =>
      selectedJobId === 'all'
        ? applications
        : applications.filter((a) => a.jobId === selectedJobId),
    [applications, selectedJobId],
  );

  const activeCandidate = useMemo(
    () => applications.find((a) => a.id === activeCandidateId) ?? null,
    [applications, activeCandidateId],
  );

  const openCandidateSheet = (app: JobApplication) => {
    setActiveCandidateId(app.id);
    setNoteDraft(app.recruiterNotes);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewModalApp) return;
    scheduleInterview(interviewModalApp.id, {
      date: intDate,
      time: intTime,
      type: intType,
      locationOrLink: intLocation,
      instructions: intInstructions,
    });
    setInterviewModalApp(null);
  };

  const countByStage = (stage: ApplicationStage) =>
    filteredApplications.filter((a) => a.stage === stage).length;

  const activeOffersCount = jobs.filter((j) => j.isOwner && j.status === 'Publiée').length;

  return (
    <OpportunitiesShell activeSection="recruitment">
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700">
              ATS & Suivi des candidats
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Tableau de gestion du recrutement
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Faites évoluer vos candidats d’une étape à l’autre, consultez leurs dossiers
              et programmez vos entretiens.
            </p>
          </div>
          <Link
            href="/opportunites/emplois/nouvelle"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nouvelle offre</span>
          </Link>
        </div>

        {/* KPIs Recrutement */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Candidatures', value: filteredApplications.length },
            { label: 'Présélections', value: countByStage('Présélectionnées') },
            { label: 'Tests techniques', value: countByStage('Test technique') },
            { label: 'Entretiens', value: countByStage('Entretien') },
            { label: 'Candidats retenus', value: countByStage('Sélection finale') },
            { label: 'Offres actives', value: activeOffersCount },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <p className="text-xs text-slate-500">{kpi.label}</p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {kpi.value}
              </p>
            </div>
          ))}
        </section>

        {/* Contrôles filtre par offre + bascule Kanban / Tableau */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="recruiter-job-filter" className="text-xs font-semibold text-slate-700">
              Filtrer par offre :
            </label>
            <select
              id="recruiter-job-filter"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option value="all">Toutes les offres ({applications.length})</option>
              {recruiterJobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kanban</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tableau</span>
            </button>
          </div>
        </div>

        {/* Vue Kanban 6 colonnes */}
        {viewMode === 'kanban' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-6">
            {APPLICATION_STAGES.map((stage) => {
              const stageApps = filteredApplications.filter((a) => a.stage === stage);
              return (
                <div
                  key={stage}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-slate-100/70 p-3"
                >
                  <div className="flex items-center justify-between px-1 pb-2.5">
                    <h2 className="text-xs font-bold text-slate-900">{stage}</h2>
                    <span className="font-mono text-xs font-bold text-slate-600 tabular-nums">
                      {stageApps.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {stageApps.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-4 text-center text-[11px] text-slate-400">
                        Aucun candidat
                      </div>
                    ) : (
                      stageApps.map((app) => {
                        const job = jobs.find((j) => j.id === app.jobId);
                        return (
                          <div
                            key={app.id}
                            className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                          >
                            <button
                              type="button"
                              onClick={() => openCandidateSheet(app)}
                              className="flex w-full items-start gap-2.5 text-left"
                            >
                              <Avatar
                                initials={app.applicantInitials}
                                name={app.applicantName}
                                tone={app.applicantTone}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-slate-900 hover:text-blue-700">
                                  {app.applicantName}
                                </p>
                                <p className="truncate text-[11px] text-slate-500">
                                  {app.applicantProfession}
                                </p>
                              </div>
                            </button>

                            <p className="mt-2 line-clamp-1 text-[11px] font-medium text-slate-600">
                              {job?.title}
                            </p>

                            {app.interview && (
                              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                                <Calendar className="h-3 w-3" aria-hidden="true" />
                                {app.interview.date} · {app.interview.time}
                              </p>
                            )}

                            <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
                              <select
                                aria-label={`Changer l’étape de ${app.applicantName}`}
                                value={app.stage}
                                onChange={(e) =>
                                  moveApplicationStage(
                                    app.id,
                                    e.target.value as ApplicationStage,
                                  )
                                }
                                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-800"
                              >
                                {APPLICATION_STAGES.map((st) => (
                                  <option key={st} value={st}>
                                    → {st}
                                  </option>
                                ))}
                              </select>

                              <div className="flex items-center justify-between gap-1">
                                <button
                                  type="button"
                                  onClick={() => openCandidateSheet(app)}
                                  className="text-[11px] font-semibold text-blue-700 hover:underline"
                                >
                                  Fiche
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setInterviewModalApp(app)}
                                  className="text-[11px] font-semibold text-slate-600 hover:text-slate-900"
                                >
                                  Entretien
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Vue Tableau */
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Candidat</th>
                  <th className="px-4 py-3 font-semibold">Poste</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Étape</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApplications.map((app) => {
                  const job = jobs.find((j) => j.id === app.jobId);
                  return (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            initials={app.applicantInitials}
                            name={app.applicantName}
                            tone={app.applicantTone}
                            size="sm"
                          />
                          <div>
                            <p className="font-bold text-slate-900">
                              {app.applicantName}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {app.applicantProfession}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-700">
                        {job?.title}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-500 tabular-nums">
                        {formatShortDate(app.appliedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Étape pour ${app.applicantName}`}
                          value={app.stage}
                          onChange={(e) =>
                            moveApplicationStage(
                              app.id,
                              e.target.value as ApplicationStage,
                            )
                          }
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${getApplicationStageBadgeClass(
                            app.stage,
                          )}`}
                        >
                          {APPLICATION_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => openCandidateSheet(app)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Dossier
                          </button>
                          <button
                            type="button"
                            onClick={() => setInterviewModalApp(app)}
                            className="rounded-lg bg-blue-700 px-2.5 py-1 font-semibold text-white hover:bg-blue-800"
                          >
                            Entretien
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Fiche Candidat détaillée */}
      {activeCandidate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="candidate-sheet-title"
          className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/50"
        >
          <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <Avatar
                  initials={activeCandidate.applicantInitials}
                  name={activeCandidate.applicantName}
                  tone={activeCandidate.applicantTone}
                  size="lg"
                />
                <div>
                  <h2
                    id="candidate-sheet-title"
                    className="font-display text-lg font-bold text-slate-900"
                  >
                    {activeCandidate.applicantName}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {activeCandidate.applicantProfession}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {activeCandidate.applicantExperience}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCandidateId(null)}
                aria-label="Fermer la fiche"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-xs">
              {/* Étape & Action entretien */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div>
                  <span className="text-slate-500">Étape actuelle :</span>
                  <select
                    value={activeCandidate.stage}
                    onChange={(e) =>
                      moveApplicationStage(
                        activeCandidate.id,
                        e.target.value as ApplicationStage,
                      )
                    }
                    className="ml-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-900"
                  >
                    {APPLICATION_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setInterviewModalApp(activeCandidate)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3 py-1.5 font-semibold text-white hover:bg-blue-800"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Programmer un entretien</span>
                </button>
              </div>

              {/* Compétences */}
              <div>
                <p className="font-bold text-slate-900">Compétences</p>
                <p className="mt-1 text-slate-700">
                  {activeCandidate.applicantSkills.join(' · ')}
                </p>
              </div>

              {/* CV & Portfolio */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">CV joint</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-blue-700">
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeCandidate.cvName}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">Portfolio</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-blue-700">
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeCandidate.portfolioUrl || 'Non renseigné'}
                  </p>
                </div>
              </div>

              {/* Lettre de motivation */}
              <div>
                <p className="font-bold text-slate-900">Lettre de motivation</p>
                <p className="mt-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 leading-relaxed text-slate-700">
                  {activeCandidate.coverLetter || 'Aucune lettre jointe.'}
                </p>
              </div>

              {/* Notes privées recruteur */}
              <div>
                <label className="block font-bold text-slate-900">
                  Notes privées du recruteur
                </label>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Ajoutez vos observations d’entretien ou impressions..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => updateRecruiterNote(activeCandidate.id, noteDraft)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Enregistrer la note</span>
                </button>
              </div>

              {/* Entretien programmé */}
              {activeCandidate.interview && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                  <p className="font-bold text-amber-900">Entretien programmé</p>
                  <p className="mt-1 text-amber-800">
                    {activeCandidate.interview.type} ·{' '}
                    {activeCandidate.interview.date} à {activeCandidate.interview.time}
                  </p>
                  <p className="mt-0.5 text-[11px] text-amber-800">
                    Lieu / Lien : {activeCandidate.interview.locationOrLink}
                  </p>
                  <p className="mt-1 text-[11px] text-amber-700">
                    {activeCandidate.interview.instructions}
                  </p>
                </div>
              )}

              {/* Historique */}
              <div>
                <p className="font-bold text-slate-900">Historique de candidature</p>
                <ul className="mt-2 space-y-2 border-t border-slate-100 pt-2">
                  {activeCandidate.history.map((h) => (
                    <li key={h.id} className="flex justify-between gap-2 text-[11px]">
                      <span className="text-slate-700">
                        <span className="font-semibold text-slate-900">{h.stage} : </span>
                        {h.note}
                      </span>
                      <span className="shrink-0 font-mono text-slate-400 tabular-nums">
                        {formatShortDate(h.date)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modale Programmer un entretien */}
      {interviewModalApp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-interview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="schedule-interview-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Programmer un entretien — {interviewModalApp.applicantName}
              </h2>
              <button
                type="button"
                onClick={() => setInterviewModalApp(null)}
                aria-label="Fermer"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={intDate}
                    onChange={(e) => setIntDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Heure *
                  </label>
                  <input
                    type="time"
                    required
                    value={intTime}
                    onChange={(e) => setIntTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Type d’entretien
                </label>
                <select
                  value={intType}
                  onChange={(e) =>
                    setIntType(e.target.value as InterviewSchedule['type'])
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  <option value="Visioconférence">Visioconférence</option>
                  <option value="Présentiel">Présentiel</option>
                  <option value="Téléphonique">Téléphonique</option>
                  <option value="Test technique en direct">
                    Test technique en direct
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Lieu ou lien de connexion *
                </label>
                <input
                  type="text"
                  required
                  value={intLocation}
                  onChange={(e) => setIntLocation(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Instructions pour le candidat
                </label>
                <textarea
                  rows={3}
                  value={intInstructions}
                  onChange={(e) => setIntInstructions(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInterviewModalApp(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Confirmer l’entretien
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OpportunitiesShell>
  );
}
