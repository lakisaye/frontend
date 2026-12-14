'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  Flag,
  GraduationCap,
  Kanban,
  MapPin,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { JobCard } from '@/components/opportunities/OpportunityCards';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import { formatShortDate } from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';

interface JobDetailWorkspaceProps {
  jobId: string;
}

export function JobDetailWorkspace({ jobId }: JobDetailWorkspaceProps) {
  const {
    jobs,
    organizations,
    applications,
    profile,
    favoriteJobIds,
    followedOrganizationIds,
    reportedJobIds,
    currentUserId,
    toggleFavoriteJob,
    toggleFollowOrganization,
    applyToJob,
    reportJob,
    notify,
  } = useOpportunitiesStore();

  const job = useMemo(
    () => jobs.find((j) => j.id === jobId) ?? jobs[0],
    [jobs, jobId],
  );

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [applyStep, setApplyStep] = useState<'form' | 'preview' | 'confirmed'>('form');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Offre expirée ou informations erronées');

  // Formulaire de candidature
  const [cvMode, setCvMode] = useState<'existing' | 'upload'>('existing');
  const [selectedCvName, setSelectedCvName] = useState(
    profile.cvs[0]?.name ?? 'CV_Profil_Sangisa.pdf',
  );
  const [uploadedCvName, setUploadedCvName] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState(profile.links[0]?.url ?? '');
  const [extraDocsText, setExtraDocsText] = useState('');
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});

  if (!job) {
    return (
      <OpportunitiesShell activeSection="jobs">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            Offre introuvable
          </p>
          <Link
            href="/opportunites/emplois"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Retour aux offres d’emploi
          </Link>
        </div>
      </OpportunitiesShell>
    );
  }

  const org = organizations.find((o) => o.id === job.organizationId);
  const isFavorite = favoriteJobIds.includes(job.id);
  const isFollowingOrg = org ? followedOrganizationIds.includes(org.id) : false;
  const isReported = reportedJobIds.includes(job.id);
  const existingApplication = applications.find(
    (a) => a.jobId === job.id && a.applicantId === currentUserId,
  );

  const similarJobs = jobs
    .filter((j) => j.id !== job.id && j.status === 'Publiée' && j.domain === job.domain)
    .slice(0, 3);

  const finalCvName =
    cvMode === 'upload' && uploadedCvName.trim()
      ? uploadedCvName.trim()
      : selectedCvName;

  const openApplyModal = () => {
    setApplyStep('form');
    setSelectedCvName(profile.cvs[0]?.name ?? 'CV_Profil_Sangisa.pdf');
    setApplyModalOpen(true);
  };

  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => undefined);
    }
    notify('Lien de l’offre copié dans le presse-papiers');
  };

  const handleConfirmApply = () => {
    applyToJob(job.id, {
      cvName: finalCvName,
      coverLetter,
      portfolioUrl,
      extraDocuments: extraDocsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      customAnswers: job.customQuestions.map((q) => ({
        question: q,
        answer: customAnswers[q] ?? '',
      })),
    });
    setApplyStep('confirmed');
  };

  return (
    <OpportunitiesShell activeSection="jobs">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/opportunites/emplois"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retour aux offres d’emploi</span>
          </Link>

          {job.isOwner && (
            <Link
              href="/opportunites/recrutement"
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              <Kanban className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gérer les candidatures (Recrutement)</span>
            </Link>
          )}
        </div>

        {/* En-tête Offre d'emploi */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div className="flex items-start gap-4">
              <Avatar
                initials={job.organizationMonogram}
                name={job.organizationName}
                tone={job.organizationTone}
                size="lg"
              />
              <div>
                <p className="text-xs font-medium text-slate-500">
                  <span className="font-semibold text-blue-700">{job.contractType}</span>
                  {' · '}
                  <span>{job.workMode}</span>
                  {' · '}
                  <span>{job.domain}</span>
                </p>
                <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                  {job.title}
                </h1>
                <p className="mt-1.5 text-sm font-medium text-slate-700">
                  {job.organizationName} · {job.department} · {job.location}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {existingApplication ? (
                <Link
                  href="/opportunites/activites?tab=candidatures"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Candidature : {existingApplication.stage}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={openApplyModal}
                  className="whitespace-nowrap shrink-0 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
                >
                  Postuler à cette offre
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleFavoriteJob(job.id, job.title)}
                aria-pressed={isFavorite}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  isFavorite
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Bookmark
                  className="h-3.5 w-3.5"
                  fill={isFavorite ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>{isFavorite ? 'Favori' : 'Favoris'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Partager</span>
              </button>

              <button
                type="button"
                disabled={isReported}
                onClick={() => setReportModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-500 hover:text-rose-700 disabled:opacity-50"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isReported ? 'Signalée' : 'Signaler'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Grille 2 colonnes */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Description du poste
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {job.description}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Responsabilités principales
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {(job.objectives.length > 0 || job.dailyTasks.length > 0) && (
                <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  {job.objectives.length > 0 && (
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        Objectifs clés
                      </h3>
                      <ul className="mt-2 space-y-1 text-xs text-slate-700">
                        {job.objectives.map((o, i) => (
                          <li key={i}>• {o}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {job.dailyTasks.length > 0 && (
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        Tâches quotidiennes
                      </h3>
                      <ul className="mt-2 space-y-1 text-xs text-slate-700">
                        {job.dailyTasks.map((t, i) => (
                          <li key={i}>• {t}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div className="border-t border-slate-100 pt-5">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Profil recherché & compétences
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {job.soughtProfile}
                </p>

                <div className="mt-3 space-y-2 text-xs text-slate-700">
                  <p>
                    <span className="font-semibold text-slate-900">
                      Compétences obligatoires :{' '}
                    </span>
                    {job.requiredSkills.join(' · ')}
                  </p>
                  {job.optionalSkills.length > 0 && (
                    <p>
                      <span className="font-semibold text-slate-900">
                        Compétences facultatives :{' '}
                      </span>
                      {job.optionalSkills.join(' · ')}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold text-slate-900">Expérience requise : </span>
                    {job.experienceRequired}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Formation : </span>
                    {job.educationRequired}
                  </p>
                  {job.languages.length > 0 && (
                    <p>
                      <span className="font-semibold text-slate-900">Langues : </span>
                      {job.languages.join(' · ')}
                    </p>
                  )}
                </div>
              </div>

              {job.benefits.length > 0 && (
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Avantages & conditions
                  </h3>
                  <ul className="mt-2 space-y-1 text-xs text-slate-700">
                    {job.benefits.map((b, i) => (
                      <li key={i}>• {b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            {/* Synthèse contrat & rémunération */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Informations clés
              </h2>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Type de contrat</dt>
                  <dd className="font-semibold text-slate-900">{job.contractType}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Temps de travail</dt>
                  <dd className="font-medium text-slate-900">{job.workingTime}</dd>
                </div>
                {job.contractDuration && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Durée</dt>
                    <dd className="font-medium text-slate-900">{job.contractDuration}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Rémunération</dt>
                  <dd className="font-mono font-bold text-blue-700 tabular-nums">
                    {job.salaryRangeLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Localisation</dt>
                  <dd className="inline-flex items-center gap-1 font-medium text-slate-900">
                    <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    {job.location}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Prise de fonction</dt>
                  <dd className="inline-flex items-center gap-1 font-medium text-slate-900">
                    <Calendar className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    {formatShortDate(job.startDate)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Date limite</dt>
                  <dd className="font-semibold text-amber-700">
                    {formatShortDate(job.deadline)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-900">
                  Documents demandés
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                  {job.requestedDocuments.cv && <li>• Curriculum Vitae (CV)</li>}
                  {job.requestedDocuments.coverLetter && (
                    <li>• Lettre de motivation</li>
                  )}
                  {job.requestedDocuments.portfolio && (
                    <li>• Portfolio / Réalisations</li>
                  )}
                  {job.requestedDocuments.otherDocs.map((doc, idx) => (
                    <li key={idx}>• {doc}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Organisation */}
            {org && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      initials={org.monogram}
                      name={org.name}
                      tone={org.tone}
                      size="md"
                    />
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {org.name}
                      </p>
                      <p className="text-[11px] text-slate-500">{org.sector}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFollowOrganization(org.id, org.name)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      isFollowingOrg
                        ? 'border border-blue-200 bg-blue-50 text-blue-700'
                        : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isFollowingOrg ? 'Suivie' : 'Suivre'}
                  </button>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {org.description}
                </p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {org.size}
                  </span>
                  <span className="font-mono tabular-nums">
                    {org.followersCount} abonnés
                  </span>
                </div>
              </section>
            )}
          </aside>
        </div>

        {/* Offres similaires */}
        {similarJobs.length > 0 && (
          <section className="pt-2">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Offres similaires
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {similarJobs.map((sim) => (
                <JobCard
                  key={sim.id}
                  job={sim}
                  isFavorite={favoriteJobIds.includes(sim.id)}
                  onToggleFavorite={toggleFavoriteJob}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Modale de Candidature interactive */}
      {applyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold text-blue-700">
                  {job.organizationName} · {job.contractType}
                </p>
                <h2
                  id="apply-modal-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  Postuler : {job.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {applyStep === 'form' && (
              <div className="mt-4 space-y-4">
                {/* Sélection ou upload CV */}
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Curriculum Vitae (CV) *
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCvMode('existing')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        cvMode === 'existing'
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Choisir un CV enregistré
                    </button>
                    <button
                      type="button"
                      onClick={() => setCvMode('upload')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        cvMode === 'upload'
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Téléverser un nouveau CV
                    </button>
                  </div>

                  {cvMode === 'existing' ? (
                    <select
                      value={selectedCvName}
                      onChange={(e) => setSelectedCvName(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    >
                      {profile.cvs.map((cv) => (
                        <option key={cv.id} value={cv.name}>
                          {cv.name} ({cv.size} · maj {cv.updatedAt})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setUploadedCvName(file.name);
                        }}
                        className="block w-full text-xs text-slate-600"
                      />
                      <input
                        type="text"
                        value={uploadedCvName}
                        onChange={(e) => setUploadedCvName(e.target.value)}
                        placeholder="Ou saisissez le nom du fichier CV simulé (ex : CV_2026_v2.pdf)"
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                  )}
                </div>

                {/* Lettre de motivation */}
                <div>
                  <label className="block text-xs font-semibold text-slate-800">
                    Lettre de motivation{' '}
                    {job.requestedDocuments.coverLetter ? '*' : '(optionnel)'}
                  </label>
                  <textarea
                    rows={4}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Expliquez pourquoi votre parcours correspond à ce poste..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-800">
                      Lien Portfolio / GitHub
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800">
                      Documents complémentaires
                    </label>
                    <input
                      type="text"
                      value={extraDocsText}
                      onChange={(e) => setExtraDocsText(e.target.value)}
                      placeholder="Ex : Diplome.pdf, Lettre_recommandation.pdf"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Questions personnalisées */}
                {job.customQuestions.length > 0 && (
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <p className="text-xs font-bold text-slate-900">
                      Questions du recruteur
                    </p>
                    {job.customQuestions.map((q, idx) => (
                      <div key={idx}>
                        <label className="block text-xs font-medium text-slate-700">
                          {q}
                        </label>
                        <textarea
                          rows={2}
                          value={customAnswers[q] ?? ''}
                          onChange={(e) =>
                            setCustomAnswers((prev) => ({ ...prev, [q]: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setApplyModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!finalCvName) return;
                      if (job.requestedDocuments.coverLetter && !coverLetter.trim()) {
                        notify('Veuillez renseigner une lettre de motivation.', 'warning');
                        return;
                      }
                      setApplyStep('preview');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Prévisualiser la candidature</span>
                  </button>
                </div>
              </div>
            )}

            {applyStep === 'preview' && (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                  <p>
                    <span className="font-semibold text-slate-900">Candidat : </span>
                    {profile.fullName} ({profile.profession})
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">CV joint : </span>
                    <span className="font-mono">{finalCvName}</span>
                  </p>
                  {portfolioUrl && (
                    <p>
                      <span className="font-semibold text-slate-900">Portfolio : </span>
                      {portfolioUrl}
                    </p>
                  )}
                  <div>
                    <span className="font-semibold text-slate-900">
                      Lettre de motivation :
                    </span>
                    <p className="mt-1 whitespace-pre-line text-slate-700">
                      {coverLetter || 'Non renseignée'}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setApplyStep('form')}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmApply}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Confirmer l’envoi</span>
                  </button>
                </div>
              </div>
            )}

            {applyStep === 'confirmed' && (
              <div className="mt-5 py-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                  Candidature envoyée !
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Votre dossier a été transmis à {job.organizationName} et ajouté à votre
                  espace « Mes candidatures ».
                </p>
                <div className="mt-5 flex justify-center gap-2">
                  <Link
                    href="/opportunites/activites?tab=candidatures"
                    className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Suivre mes candidatures
                  </Link>
                  <button
                    type="button"
                    onClick={() => setApplyModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modale Signalement */}
      {reportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-job-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center gap-2 text-rose-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              <h2 id="report-job-title" className="font-display text-base font-bold">
                Signaler cette offre d’emploi
              </h2>
            </div>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option>Offre expirée ou informations erronées</option>
              <option>Conditions contractuelles ambiguës</option>
              <option>Contenu discriminatoire ou abusif</option>
            </select>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  reportJob(job.id, reportReason);
                  setReportModalOpen(false);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </OpportunitiesShell>
  );
}
