'use client';

import Link from "next/link";
import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Info,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import {
  COMPENSATION_MODELS,
  MISSION_CATEGORIES,
  PARTICIPATION_MODES,
  WORK_MODES,
  formatShortDate,
} from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
import type {
  CompensationModel,
  ExperienceLevel,
  Mission,
  MissionCategory,
  MissionMilestone,
  ParticipationMode,
  WorkMode,
} from '@/types/opportunities';

const STEP_LABELS = [
  'Informations générales',
  'Participation',
  'Réalisation',
  'Rémunération',
  'Calendrier',
  'Prévisualisation',
];

export function CreateMissionWorkspace() {
  const { profile, organizations, upsertMission, currentUserId, notify } =
    useOpportunitiesStore();

  const [step, setStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [publishedMission, setPublishedMission] = useState<Mission | null>(null);

  // Étape 1 : Informations générales
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MissionCategory>('Prestation professionnelle');
  const [description, setDescription] = useState('');
  const [domain, setDomain] = useState('Ingénierie logicielle');
  const [creatorType, setCreatorType] = useState<'organisation' | 'particulier'>(
    'organisation',
  );
  const [organizationId, setOrganizationId] = useState(organizations[0]?.id ?? '');
  const [location, setLocation] = useState('Kinshasa / Télétravail');
  const [workMode, setWorkMode] = useState<WorkMode>('Télétravail');

  // Étape 2 : Participation
  const [participationMode, setParticipationMode] =
    useState<ParticipationMode>('Attribution');
  const [participationFormat, setParticipationFormat] = useState<
    'Individuelle' | 'Collective' | 'Individuelle ou collective'
  >('Individuelle');
  const [maxParticipants, setMaxParticipants] = useState(25);
  const [skillsText, setSkillsText] = useState('TypeScript, Architecture API, Documentation');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Confirmé');
  const [technologiesText, setTechnologiesText] = useState('Node.js, PostgreSQL');

  // Étape 3 : Réalisation
  const [objectives, setObjectives] = useState('');
  const [problemToSolve, setProblemToSolve] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [deliverablesText, setDeliverablesText] = useState(
    'Code source documenté\nRapport de tests',
  );
  const [acceptanceText, setAcceptanceText] = useState(
    'Conformité au cahier des charges\nValidation lors de la revue finale',
  );
  const [attachmentsText, setAttachmentsText] = useState('Brief_technique.pdf');

  // Étape 4 : Rémunération
  const [compensationModel, setCompensationModel] =
    useState<CompensationModel>('Prix fixe');
  const [amountValue, setAmountValue] = useState('2500');
  const [amountMaxValue, setAmountMaxValue] = useState('3500');
  const [currency, setCurrency] = useState('USD');
  const [estimatedUnits, setEstimatedUnits] = useState('10');
  const [equityShare, setEquityShare] = useState('8 %');
  const [otherTerms, setOtherTerms] = useState('Prime forfaitaire par livrable validé');
  const [milestones, setMilestones] = useState<MissionMilestone[]>([
    { id: 'ms-1', title: 'Cadrage & maquette', percentage: 40, amount: '1 000 $' },
    { id: 'ms-2', title: 'Livraison finale', percentage: 60, amount: '1 500 $' },
  ]);

  // Étape 5 : Calendrier
  const [startDate, setStartDate] = useState('2026-12-01');
  const [participationDeadline, setParticipationDeadline] = useState('2026-12-12');
  const [deliveryDeadline, setDeliveryDeadline] = useState('2027-01-10');
  const [estimatedDuration, setEstimatedDuration] = useState('4 semaines');

  const computeBudgetDisplay = (): { label: string; numeric: number } => {
    const num = Number(amountValue) || 0;
    const sym = currency === 'EUR' ? '€' : '$';
    switch (compensationModel) {
      case 'Bénévole':
        return { label: 'Bénévolat (non rémunéré)', numeric: 0 };
      case 'Prix fixe':
        return { label: `${num.toLocaleString('fr-FR')} ${sym}`, numeric: num };
      case 'Récompense':
        return { label: `${num.toLocaleString('fr-FR')} ${sym} (prix)`, numeric: num };
      case 'Budget négociable':
        return {
          label: `${num.toLocaleString('fr-FR')} ${sym} – ${(
            Number(amountMaxValue) || num
          ).toLocaleString('fr-FR')} ${sym}`,
          numeric: num,
        };
      case 'Tarif horaire':
        return {
          label: `${num} ${sym} / heure (~${estimatedUnits} h)`,
          numeric: num * (Number(estimatedUnits) || 1),
        };
      case 'Tarif journalier':
        return {
          label: `${num} ${sym} / jour (~${estimatedUnits} j)`,
          numeric: num * (Number(estimatedUnits) || 1),
        };
      case 'Paiement par étapes':
        return {
          label: `${num.toLocaleString('fr-FR')} ${sym} (${milestones.length} jalons)`,
          numeric: num,
        };
      case 'Participation au capital':
        return { label: `Equity (${equityShare})`, numeric: 0 };
      case 'Autre':
      default:
        return { label: otherTerms || 'À définir', numeric: num };
    }
  };

  const validateCurrentStep = (): boolean => {
    setErrorMsg('');
    if (step === 0) {
      if (!title.trim() || title.trim().length < 5) {
        setErrorMsg('Veuillez saisir un titre clair (au moins 5 caractères).');
        return false;
      }
      if (!description.trim() || description.trim().length < 20) {
        setErrorMsg('Veuillez renseigner une description d’au moins 20 caractères.');
        return false;
      }
      if (!location.trim()) {
        setErrorMsg('Veuillez indiquer une localisation.');
        return false;
      }
    }
    if (step === 1) {
      if (!skillsText.trim()) {
        setErrorMsg('Ajoutez au moins une compétence recherchée.');
        return false;
      }
      if (maxParticipants < 1) {
        setErrorMsg('Le nombre de participants doit être supérieur à 0.');
        return false;
      }
    }
    if (step === 2) {
      if (!objectives.trim() || !specifications.trim()) {
        setErrorMsg('Les objectifs et le cahier des charges sont obligatoires.');
        return false;
      }
    }
    if (step === 3 && compensationModel !== 'Bénévole') {
      if (
        compensationModel !== 'Participation au capital' &&
        compensationModel !== 'Autre' &&
        (Number(amountValue) <= 0 || Number.isNaN(Number(amountValue)))
      ) {
        setErrorMsg('Veuillez indiquer un montant financier valide.');
        return false;
      }
    }
    if (step === 4) {
      if (!startDate || !participationDeadline || !deliveryDeadline) {
        setErrorMsg('Veuillez compléter toutes les dates du calendrier.');
        return false;
      }
    }
    return true;
  };

  const buildMissionObject = (isDraft: boolean): Mission => {
    const selectedOrg =
      creatorType === 'organisation'
        ? organizations.find((o) => o.id === organizationId)
        : undefined;
    const budget = computeBudgetDisplay();
    const today = new Date().toISOString().slice(0, 10);

    return {
      id: `mis-${Date.now()}`,
      title: title.trim() || 'Nouvelle mission sans titre',
      category,
      domain,
      shortDescription: description.trim().slice(0, 165),
      detailedDescription: description.trim(),
      contextAndObjectives: objectives.trim() || description.trim(),
      problemToSolve: problemToSolve.trim() || 'Besoin détaillé dans le cahier des charges.',
      specifications: specifications.trim() || description.trim(),
      deliverables: deliverablesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      acceptanceCriteria: acceptanceText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      participationConditions:
        compensationModel === 'Bénévole'
          ? 'Participation bénévole ouverte selon les compétences requises.'
          : 'Candidature conforme aux livrables et au calendrier indiqué.',
      creatorId: currentUserId,
      creatorName: selectedOrg ? selectedOrg.name : profile.fullName,
      creatorRole: selectedOrg ? 'Organisation partenaire' : profile.profession,
      creatorInitials: selectedOrg ? selectedOrg.monogram : profile.initials,
      creatorTone: selectedOrg ? selectedOrg.tone : profile.avatarTone,
      organizationId: selectedOrg?.id,
      organizationName: selectedOrg?.name,
      isIndividualCreator: creatorType === 'particulier',
      isOwner: true,
      location: location.trim(),
      workMode,
      participationMode,
      participationFormat,
      maxParticipants,
      participantsCount: 0,
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: technologiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experienceLevel,
      compensationModel,
      budgetLabel: budget.label,
      budgetAmountNumeric: budget.numeric,
      currency,
      milestones: compensationModel === 'Paiement par étapes' ? milestones : undefined,
      startDate,
      participationDeadline,
      deliveryDeadline,
      estimatedDuration,
      publishedAt: today,
      status: isDraft ? 'Brouillon' : 'Ouverte',
      popularityScore: 60,
      attachments: attachmentsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name, idx) => ({
          id: `att-new-${idx}`,
          name,
          size: '480 Ko',
          type: 'Document',
        })),
    };
  };

  const handleSaveDraft = () => {
    const draft = buildMissionObject(true);
    upsertMission(draft, true);
    notify('Brouillon sauvegardé localement dans Mes publications');
  };

  const handlePublish = () => {
    const created = buildMissionObject(false);
    upsertMission(created, false);
    setPublishedMission(created);
  };

  if (publishedMission) {
    return (
      <OpportunitiesShell activeSection="missions">
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            Mission publiée avec succès
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            « {publishedMission.title} » est désormais ouverte aux participants et
            disponible dans votre tableau de gestion.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/opportunites/missions/${publishedMission.id}`}
              className="rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Consulter la mission
            </Link>
            <Link
              href={`/opportunites/missions/${publishedMission.id}/gestion`}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Ouvrir le tableau de gestion
            </Link>
            <Link
              href="/opportunites/missions"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Retour aux missions
            </Link>
          </div>
        </div>
      </OpportunitiesShell>
    );
  }

  const progressPct = Math.round(((step + 1) / STEP_LABELS.length) * 100);
  const budgetPreview = computeBudgetDisplay();

  return (
    <OpportunitiesShell activeSection="missions">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/opportunites/missions"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retour aux missions</span>
            </Link>
            <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
              Créer une nouvelle mission
            </h1>
          </div>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sauvegarder le brouillon</span>
          </button>
        </div>

        {/* Barre de progression 6 étapes */}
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
                className={`truncate rounded-lg px-2 py-1 text-left text-[11px] font-medium transition-colors ${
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

        {/* Corps du formulaire multiétapes */}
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
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                1. Informations générales
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Titre de la mission *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex : Défi conception tableau de bord logistique"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Catégorie *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MissionCategory)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    {MISSION_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Domaine *
                  </label>
                  <input
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="Ex : Fintech, Design, Juridique..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Description complète *
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Présentez le besoin, le périmètre et le résultat attendu..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Publiée par
                  </label>
                  <select
                    value={creatorType}
                    onChange={(e) =>
                      setCreatorType(e.target.value as 'organisation' | 'particulier')
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    <option value="organisation">Organisation</option>
                    <option value="particulier">Particulier ({profile.fullName})</option>
                  </select>
                </div>

                {creatorType === 'organisation' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Organisation
                    </label>
                    <select
                      value={organizationId}
                      onChange={(e) => setOrganizationId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                    >
                      {organizations.map((org) => (
                        <option key={org.id} value={org.id}>
                          {org.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Localisation *
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Mode de travail
                  </label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    {WORK_MODES.map((wm) => (
                      <option key={wm} value={wm}>
                        {wm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                2. Paramètres de participation
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Mode de participation
                  </label>
                  <select
                    value={participationMode}
                    onChange={(e) =>
                      setParticipationMode(e.target.value as ParticipationMode)
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    {PARTICIPATION_MODES.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Participation individuelle ou collective
                  </label>
                  <select
                    value={participationFormat}
                    onChange={(e) =>
                      setParticipationFormat(
                        e.target.value as
                          | 'Individuelle'
                          | 'Collective'
                          | 'Individuelle ou collective',
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Individuelle">Individuelle</option>
                    <option value="Collective">Collective (en équipe)</option>
                    <option value="Individuelle ou collective">
                      Individuelle ou collective
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Nombre maximum de participants
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={maxParticipants}
                    onChange={(e) => setMaxParticipants(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Niveau d’expérience
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Tous niveaux">Tous niveaux</option>
                    <option value="Junior">Junior</option>
                    <option value="Intermédiaire">Intermédiaire</option>
                    <option value="Confirmé">Confirmé</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Compétences recherchées (séparées par virgule) *
                  </label>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Technologies & outils (séparés par virgule)
                  </label>
                  <input
                    type="text"
                    value={technologiesText}
                    onChange={(e) => setTechnologiesText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                3. Réalisation & cahier des charges
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Objectifs de la mission *
                </label>
                <textarea
                  rows={2}
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                  placeholder="Résultats mesurables attendus à l’issue de la mission..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Problème à résoudre
                </label>
                <textarea
                  rows={2}
                  value={problemToSolve}
                  onChange={(e) => setProblemToSolve(e.target.value)}
                  placeholder="Contexte du blocage ou de l’opportunité..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Cahier des charges détaillé *
                </label>
                <textarea
                  rows={3}
                  value={specifications}
                  onChange={(e) => setSpecifications(e.target.value)}
                  placeholder="Contraintes techniques, fonctionnelles, formats..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Livrables attendus (1 par ligne)
                  </label>
                  <textarea
                    rows={3}
                    value={deliverablesText}
                    onChange={(e) => setDeliverablesText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Critères d’acceptation (1 par ligne)
                  </label>
                  <textarea
                    rows={3}
                    value={acceptanceText}
                    onChange={(e) => setAcceptanceText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Pièces jointes simulées (noms séparés par virgule)
                </label>
                <input
                  type="text"
                  value={attachmentsText}
                  onChange={(e) => setAttachmentsText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                4. Modèle de rémunération
              </h2>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {COMPENSATION_MODELS.map((model) => (
                  <button
                    key={model}
                    type="button"
                    onClick={() => setCompensationModel(model)}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                      compensationModel === model
                        ? 'border-blue-700 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {model}
                  </button>
                ))}
              </div>

              {compensationModel === 'Bénévole' ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                  <p className="inline-flex items-center gap-2 font-bold">
                    <Info className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    Mission bénévole — aucune rémunération financière
                  </p>
                  <p className="mt-1 text-emerald-800">
                    Les champs financiers sont masqués. La fiche affichera explicitement
                    qu’il s’agit d’une contribution bénévole non rémunérée.
                  </p>
                </div>
              ) : compensationModel === 'Participation au capital' ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <label className="block text-xs font-semibold text-slate-700">
                    Fourchette de participation au capital (Equity)
                  </label>
                  <input
                    type="text"
                    value={equityShare}
                    onChange={(e) => setEquityShare(e.target.value)}
                    placeholder="Ex : 5 % à 10 %"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              ) : compensationModel === 'Autre' ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <label className="block text-xs font-semibold text-slate-700">
                    Précisez le format de rétribution
                  </label>
                  <input
                    type="text"
                    value={otherTerms}
                    onChange={(e) => setOtherTerms(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              ) : (
                <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {compensationModel === 'Budget négociable'
                          ? 'Budget minimum'
                          : compensationModel === 'Tarif horaire'
                            ? 'Taux horaire'
                            : compensationModel === 'Tarif journalier'
                              ? 'Tarif journalier (TJM)'
                              : 'Montant total'}
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={amountValue}
                        onChange={(e) => setAmountValue(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    {compensationModel === 'Budget négociable' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Budget maximum
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={amountMaxValue}
                          onChange={(e) => setAmountMaxValue(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    )}

                    {(compensationModel === 'Tarif horaire' ||
                      compensationModel === 'Tarif journalier') && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          {compensationModel === 'Tarif horaire'
                            ? 'Volume d’heures estimé'
                            : 'Nombre de jours estimé'}
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={estimatedUnits}
                          onChange={(e) => setEstimatedUnits(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Devise
                      </label>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>
                  </div>

                  {compensationModel === 'Paiement par étapes' && (
                    <div className="border-t border-slate-200 pt-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-800">
                          Jalons de paiement
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setMilestones((prev) => [
                              ...prev,
                              {
                                id: `ms-${Date.now()}`,
                                title: `Jalon ${prev.length + 1}`,
                                percentage: 20,
                                amount: '500 $',
                              },
                            ])
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Ajouter un jalon
                        </button>
                      </div>
                      <div className="mt-2 space-y-2">
                        {milestones.map((ms, idx) => (
                          <div
                            key={ms.id}
                            className="grid grid-cols-12 items-center gap-2"
                          >
                            <input
                              type="text"
                              value={ms.title}
                              onChange={(e) =>
                                setMilestones((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, title: e.target.value } : item,
                                  ),
                                )
                              }
                              className="col-span-6 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="number"
                              value={ms.percentage}
                              onChange={(e) =>
                                setMilestones((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, percentage: Number(e.target.value) }
                                      : item,
                                  ),
                                )
                              }
                              className="col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={ms.amount}
                              onChange={(e) =>
                                setMilestones((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, amount: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                              className="col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setMilestones((prev) => prev.filter((_, i) => i !== idx))
                              }
                              aria-label="Supprimer le jalon"
                              className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                5. Calendrier prévisionnel
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Date de début *
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Date limite de participation *
                  </label>
                  <input
                    type="date"
                    value={participationDeadline}
                    onChange={(e) => setParticipationDeadline(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Date limite de livraison *
                  </label>
                  <input
                    type="date"
                    value={deliveryDeadline}
                    onChange={(e) => setDeliveryDeadline(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Durée estimée
                  </label>
                  <input
                    type="text"
                    value={estimatedDuration}
                    onChange={(e) => setEstimatedDuration(e.target.value)}
                    placeholder="Ex : 4 semaines"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-blue-700">
                <Eye className="h-4 w-4" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  6. Prévisualisation avant publication
                </h2>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                <p className="text-xs font-medium text-slate-500">
                  <span className="font-semibold text-blue-700">{category}</span>
                  {' · '}
                  {participationMode}
                  {' · '}
                  {workMode}
                  {' · '}
                  {location}
                </p>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-700">{description}</p>
                <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-3 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-slate-500">Rémunération :</span>
                    <p className="font-mono font-bold text-slate-900">
                      {budgetPreview.label}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Format & max :</span>
                    <p className="font-semibold text-slate-900">
                      {participationFormat} ({maxParticipants} max)
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Limite participation :</span>
                    <p className="font-semibold text-slate-900">
                      {formatShortDate(participationDeadline)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pied de navigation du formulaire */}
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
                  if (validateCurrentStep()) {
                    setStep((s) => s + 1);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <span>Suivant</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePublish}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Publier la mission</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </OpportunitiesShell>
  );
}
