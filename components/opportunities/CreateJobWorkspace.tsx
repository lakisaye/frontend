'use client';

import Link from "next/link";
import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import {
  CONTRACT_TYPES,
  WORK_MODES,
  formatShortDate,
} from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
import type { ContractType, JobOffer, WorkMode } from '@/types/opportunities';

const STEP_LABELS = [
  'Informations générales',
  'Conditions contractuelles',
  'Description du poste',
  'Profil recherché',
  'Candidature',
  'Publication',
];

export function CreateJobWorkspace() {
  const { organizations, upsertJobOffer, notify } = useOpportunitiesStore();

  const [step, setStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [publishedJob, setPublishedJob] = useState<JobOffer | null>(null);

  // Étape 1 : Informations générales
  const [title, setTitle] = useState('');
  const [organizationId, setOrganizationId] = useState(organizations[0]?.id ?? '');
  const [department, setDepartment] = useState('Ingénierie & Produit');
  const [domain, setDomain] = useState('Ingénierie logicielle');
  const [sector, setSector] = useState('Tech & Services');
  const [positionsCount, setPositionsCount] = useState(1);
  const [location, setLocation] = useState('Kinshasa, RDC');

  // Étape 2 : Conditions contractuelles
  const [contractType, setContractType] = useState<ContractType>('CDI');
  const [workMode, setWorkMode] = useState<WorkMode>('Hybride');
  const [workingTime, setWorkingTime] = useState('Temps plein (40h)');
  const [contractDuration, setContractDuration] = useState('');
  const [startDate, setStartDate] = useState('2027-01-05');
  const [salaryMin, setSalaryMin] = useState('2400');
  const [salaryMax, setSalaryMax] = useState('3400');
  const [currency, setCurrency] = useState('USD');
  const [benefitsText, setBenefitsText] = useState(
    'Assurance santé famille\nTélétravail flexible\nBudget formation annuel',
  );
  const [deadline, setDeadline] = useState('2026-12-30');

  // Étape 3 : Description du poste
  const [presentation, setPresentation] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState(
    'Piloter la conception et la mise en production\nCollaborer avec les équipes produit et métiers',
  );
  const [objectivesText, setObjectivesText] = useState(
    'Livrer la feuille de route T1 2027 dans le respect des standards qualité',
  );
  const [dailyTasksText, setDailyTasksText] = useState(
    'Développement, revues par les pairs et coordination hebdomadaire',
  );

  // Étape 4 : Profil recherché
  const [experienceRequired, setExperienceRequired] = useState('3 à 5 ans');
  const [experienceYearsMin, setExperienceYearsMin] = useState(3);
  const [educationRequired, setEducationRequired] = useState(
    'Bac+4/5 ou expérience équivalente',
  );
  const [requiredSkillsText, setRequiredSkillsText] = useState(
    'TypeScript, Architecture API, Gestion de projet',
  );
  const [optionalSkillsText, setOptionalSkillsText] = useState('Docker, GraphQL');
  const [languagesText, setLanguagesText] = useState('Français (courant), Anglais (technique)');
  const [certificationsText, setCertificationsText] = useState('');

  // Étape 5 : Candidature
  const [requireCv, setRequireCv] = useState(true);
  const [requireCoverLetter, setRequireCoverLetter] = useState(true);
  const [requirePortfolio, setRequirePortfolio] = useState(false);
  const [otherDocsText, setOtherDocsText] = useState('');
  const [customQuestions, setCustomQuestions] = useState<string[]>([
    'Quelle réalisation récente illustre le mieux votre candidature ?',
  ]);
  const [newQuestionInput, setNewQuestionInput] = useState('');

  const validateStep = (): boolean => {
    setErrorMsg('');
    if (step === 0) {
      if (!title.trim() || title.trim().length < 5) {
        setErrorMsg('Veuillez saisir un intitulé de poste clair (min. 5 caractères).');
        return false;
      }
      if (!location.trim() || !department.trim()) {
        setErrorMsg('Le département et la localisation sont requis.');
        return false;
      }
    }
    if (step === 1) {
      if (!startDate || !deadline) {
        setErrorMsg('Veuillez renseigner la date de prise de fonction et la clôture.');
        return false;
      }
    }
    if (step === 2) {
      if (!presentation.trim() || presentation.trim().length < 20) {
        setErrorMsg('Veuillez rédiger une présentation du poste (min. 20 caractères).');
        return false;
      }
    }
    if (step === 3) {
      if (!requiredSkillsText.trim()) {
        setErrorMsg('Veuillez indiquer au moins une compétence obligatoire.');
        return false;
      }
    }
    return true;
  };

  const buildJobObject = (isDraft: boolean): JobOffer => {
    const org = organizations.find((o) => o.id === organizationId) ?? organizations[0];
    const min = Number(salaryMin) || 0;
    const max = Number(salaryMax) || min;
    const sym = currency === 'EUR' ? '€' : '$';
    const salaryRangeLabel =
      min > 0
        ? `${min.toLocaleString('fr-FR')} ${sym} – ${max.toLocaleString('fr-FR')} ${sym} / mois`
        : 'Selon profil';

    return {
      id: `job-${Date.now()}`,
      title: title.trim() || 'Offre sans titre',
      organizationId: org.id,
      organizationName: org.name,
      organizationMonogram: org.monogram,
      organizationTone: org.tone,
      department: department.trim(),
      domain,
      sector: sector.trim(),
      positionsCount,
      location: location.trim(),
      contractType,
      workMode,
      workingTime,
      contractDuration: contractDuration.trim() || undefined,
      startDate,
      salaryRangeLabel,
      salaryMinNumeric: min,
      salaryMaxNumeric: max,
      currency,
      experienceRequired,
      experienceYearsMin,
      educationRequired,
      requiredSkills: requiredSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      optionalSkills: optionalSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      languages: languagesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      certifications: certificationsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      shortSummary: presentation.trim().slice(0, 160),
      description: presentation.trim(),
      responsibilities: responsibilitiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      objectives: objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      dailyTasks: dailyTasksText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      soughtProfile: `${experienceRequired} d’expérience · ${educationRequired}`,
      benefits: benefitsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      requestedDocuments: {
        cv: requireCv,
        coverLetter: requireCoverLetter,
        portfolio: requirePortfolio,
        otherDocs: otherDocsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      customQuestions,
      publishedAt: new Date().toISOString().slice(0, 10),
      deadline,
      status: isDraft ? 'Brouillon' : 'Publiée',
      isOwner: true,
      applicantsCount: 0,
    };
  };

  if (publishedJob) {
    return (
      <OpportunitiesShell activeSection="jobs">
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            Offre d’emploi publiée !
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            « {publishedJob.title} » est en ligne. Les candidatures reçues apparaîtront
            directement dans votre tableau de recrutement.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/opportunites/emplois/${publishedJob.id}`}
              className="rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Voir l’offre publiée
            </Link>
            <Link
              href="/opportunites/recrutement"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Ouvrir le tableau de recrutement
            </Link>
          </div>
        </div>
      </OpportunitiesShell>
    );
  }

  const progressPct = Math.round(((step + 1) / STEP_LABELS.length) * 100);

  return (
    <OpportunitiesShell activeSection="jobs">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/opportunites/emplois"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retour aux offres d’emploi</span>
            </Link>
            <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
              Publier une offre d’emploi
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              upsertJobOffer(buildJobObject(true), true);
              notify('Brouillon sauvegardé dans Mes publications');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Enregistrer en brouillon</span>
          </button>
        </div>

        {/* Barre de progression */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900">
              Étape {step + 1} sur {STEP_LABELS.length} : {STEP_LABELS[step]}
            </span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">
              {progressPct}%
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-700 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {STEP_LABELS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => idx <= step && setStep(idx)}
                className={`truncate rounded-lg px-2 py-1 text-left text-[11px] font-medium ${
                  idx === step
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : idx < step
                      ? 'text-emerald-700 hover:bg-slate-50'
                      : 'text-slate-400 cursor-not-allowed'
                }`}
              >
                {idx + 1}. {label}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
            >
              {errorMsg}
            </div>
          )}

          {step === 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">
                1. Informations générales
              </h2>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Intitulé du poste *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex : Chef de Produit Paiements Mobiles"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Organisation
                </label>
                <select
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Département *
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Domaine métier
                </label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Secteur
                </label>
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nombre de postes
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={positionsCount}
                  onChange={(e) => setPositionsCount(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Localisation *
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">
                2. Conditions contractuelles
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Type de contrat
                </label>
                <select
                  value={contractType}
                  onChange={(e) => setContractType(e.target.value as ContractType)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  {CONTRACT_TYPES.map((ct) => (
                    <option key={ct} value={ct}>
                      {ct}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mode de travail
                </label>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  {WORK_MODES.map((wm) => (
                    <option key={wm} value={wm}>
                      {wm}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Temps de travail
                </label>
                <input
                  type="text"
                  value={workingTime}
                  onChange={(e) => setWorkingTime(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Durée (si CDD / Stage / Mission)
                </label>
                <input
                  type="text"
                  value={contractDuration}
                  onChange={(e) => setContractDuration(e.target.value)}
                  placeholder="Ex : 12 mois"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Date de prise de fonction *
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Date limite de candidature *
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Salaire min
                  </label>
                  <input
                    type="number"
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Salaire max
                  </label>
                  <input
                    type="number"
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Devise
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Avantages (1 par ligne)
                </label>
                <textarea
                  rows={3}
                  value={benefitsText}
                  onChange={(e) => setBenefitsText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                3. Description du poste
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Présentation du poste & contexte *
                </label>
                <textarea
                  rows={4}
                  value={presentation}
                  onChange={(e) => setPresentation(e.target.value)}
                  placeholder="Décrivez l’équipe, les enjeux et l’impact du poste..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Responsabilités (1 par ligne)
                </label>
                <textarea
                  rows={3}
                  value={responsibilitiesText}
                  onChange={(e) => setResponsibilitiesText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Objectifs (1 par ligne)
                  </label>
                  <textarea
                    rows={3}
                    value={objectivesText}
                    onChange={(e) => setObjectivesText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Tâches quotidiennes (1 par ligne)
                  </label>
                  <textarea
                    rows={3}
                    value={dailyTasksText}
                    onChange={(e) => setDailyTasksText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">
                4. Profil recherché
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Expérience libellée
                </label>
                <input
                  type="text"
                  value={experienceRequired}
                  onChange={(e) => setExperienceRequired(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Années d’expérience minimum
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={experienceYearsMin}
                  onChange={(e) => setExperienceYearsMin(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Formation
                </label>
                <input
                  type="text"
                  value={educationRequired}
                  onChange={(e) => setEducationRequired(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Compétences obligatoires (séparées par virgule) *
                </label>
                <input
                  type="text"
                  value={requiredSkillsText}
                  onChange={(e) => setRequiredSkillsText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Compétences facultatives
                </label>
                <input
                  type="text"
                  value={optionalSkillsText}
                  onChange={(e) => setOptionalSkillsText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Langues
                </label>
                <input
                  type="text"
                  value={languagesText}
                  onChange={(e) => setLanguagesText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Certifications souhaitées (optionnel)
                </label>
                <input
                  type="text"
                  value={certificationsText}
                  onChange={(e) => setCertificationsText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                5. Paramètres de candidature
              </h2>
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={requireCv}
                    onChange={(e) => setRequireCv(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700"
                  />
                  CV requis
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={requireCoverLetter}
                    onChange={(e) => setRequireCoverLetter(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700"
                  />
                  Lettre de motivation requise
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={requirePortfolio}
                    onChange={(e) => setRequirePortfolio(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700"
                  />
                  Portfolio demandé
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Autres documents demandés (séparés par virgule)
                </label>
                <input
                  type="text"
                  value={otherDocsText}
                  onChange={(e) => setOtherDocsText(e.target.value)}
                  placeholder="Ex : Attestation de diplôme, Références"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-800">
                  Questions personnalisées posées aux candidats
                </p>
                <div className="mt-2 space-y-2">
                  {customQuestions.map((q, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span>{q}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomQuestions((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Supprimer la question"
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newQuestionInput}
                    onChange={(e) => setNewQuestionInput(e.target.value)}
                    placeholder="Ajouter une question personnalisée..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newQuestionInput.trim()) return;
                      setCustomQuestions((prev) => [...prev, newQuestionInput.trim()]);
                      setNewQuestionInput('');
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Ajouter
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-blue-700">
                <Eye className="h-4 w-4" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  6. Prévisualisation de l’offre
                </h2>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2 text-xs">
                <p className="font-semibold text-blue-700">
                  {contractType} · {workMode} · {location}
                </p>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {title}
                </h3>
                <p className="text-slate-700">{presentation}</p>
                <p className="pt-2 font-mono font-semibold text-slate-900">
                  Salaire : {salaryMin} – {salaryMax} {currency} / mois · Clôture{' '}
                  {formatShortDate(deadline)}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => {
                setErrorMsg('');
                setStep((s) => Math.max(0, s - 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Précédent</span>
            </button>

            {step < STEP_LABELS.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  if (validateStep()) setStep((s) => s + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <span>Suivant</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const created = buildJobObject(false);
                  upsertJobOffer(created, false);
                  setPublishedJob(created);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Publier l’offre</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </OpportunitiesShell>
  );
}
