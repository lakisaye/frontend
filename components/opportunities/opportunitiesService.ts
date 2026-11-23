import type {
  ApplicationStage,
  CompensationModel,
  ContractType,
  JobOffer,
  Mission,
  MissionCategory,
  MissionStatus,
  ParticipationMode,
  ProfessionalProfile,
  WorkMode,
} from '@/types/opportunities';

export const MISSION_CATEGORIES: MissionCategory[] = [
  'Défi technique',
  'Prestation professionnelle',
  'Projet',
  'Expertise',
  'Collaboration',
  'Bénévolat',
];

export const PARTICIPATION_MODES: ParticipationMode[] = [
  'Compétition',
  'Attribution',
  'Collaboration',
  'Contribution ouverte',
];

export const COMPENSATION_MODELS: CompensationModel[] = [
  'Prix fixe',
  'Récompense',
  'Budget négociable',
  'Tarif horaire',
  'Tarif journalier',
  'Paiement par étapes',
  'Bénévole',
  'Participation au capital',
  'Autre',
];

export const WORK_MODES: WorkMode[] = ['Télétravail', 'Hybride', 'Présentiel'];

export const MISSION_STATUSES: MissionStatus[] = [
  'Brouillon',
  'Ouverte',
  'En cours',
  'En évaluation',
  'Terminée',
  'Suspendue',
];

export const CONTRACT_TYPES: ContractType[] = [
  'CDI',
  'CDD',
  'Stage',
  'Intérim',
  'Freelance',
  'Temps plein',
  'Temps partiel',
  'Alternance',
  'Consultant',
  'Autre',
];

export const APPLICATION_STAGES: ApplicationStage[] = [
  'Reçues',
  'Présélectionnées',
  'Test technique',
  'Entretien',
  'Sélection finale',
  'Rejetées',
];

export interface ProfileCompletionSummary {
  percentage: number;
  completedChecks: number;
  totalChecks: number;
  missingItems: string[];
}

export function computeProfileCompletion(
  profile: ProfessionalProfile,
): ProfileCompletionSummary {
  const checks: { label: string; done: boolean }[] = [
    { label: 'Profession & titre', done: Boolean(profile.profession.trim()) },
    { label: 'Présentation personnelle', done: profile.bio.trim().length >= 30 },
    { label: 'Localisation & disponibilité', done: Boolean(profile.location.trim()) },
    { label: 'Au moins 3 compétences', done: profile.skills.length >= 3 },
    { label: 'Expérience professionnelle', done: profile.experiences.length >= 1 },
    { label: 'Formation académique', done: profile.education.length >= 1 },
    { label: 'Certifications ou langues', done: profile.certifications.length >= 1 || profile.languages.length >= 1 },
    { label: 'Réalisation dans le portfolio', done: profile.portfolio.length >= 1 },
    { label: 'CV téléversé', done: profile.cvs.length >= 1 },
    { label: 'Liens professionnels', done: profile.links.length >= 1 },
  ];

  const completedChecks = checks.filter((c) => c.done).length;
  const totalChecks = checks.length;
  const percentage = Math.round((completedChecks / totalChecks) * 100);
  const missingItems = checks.filter((c) => !c.done).map((c) => c.label);

  return { percentage, completedChecks, totalChecks, missingItems };
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getMissionStatusBadgeClass(status: MissionStatus): string {
  switch (status) {
    case 'Ouverte':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'En cours':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'En évaluation':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Terminée':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'Suspendue':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'Brouillon':
    default:
      return 'bg-slate-50 text-slate-600 border-slate-200';
  }
}

export function getApplicationStageBadgeClass(stage: ApplicationStage): string {
  switch (stage) {
    case 'Reçues':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'Présélectionnées':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Test technique':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'Entretien':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Sélection finale':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Rejetées':
      return 'bg-rose-50 text-rose-700 border-rose-200';
  }
}

export interface MissionFilterParams {
  query: string;
  category: string;
  skill: string;
  compensation: string;
  budgetRange: 'all' | 'volunteer' | 'under2000' | '2000to4000' | 'over4000';
  location: string;
  workMode: string;
  participationMode: string;
  sortBy: 'relevance' | 'recent' | 'popular';
  userSkills?: string[];
}

export function filterAndSortMissions(
  missions: Mission[],
  filters: MissionFilterParams,
): Mission[] {
  const q = filters.query.trim().toLowerCase();
  const loc = filters.location.trim().toLowerCase();
  const skillFilter = filters.skill.trim().toLowerCase();

  const filtered = missions.filter((m) => {
    if (m.status === 'Brouillon') return false;
    if (filters.category !== 'all' && m.category !== filters.category) return false;
    if (filters.compensation !== 'all' && m.compensationModel !== filters.compensation)
      return false;
    if (filters.workMode !== 'all' && m.workMode !== filters.workMode) return false;
    if (
      filters.participationMode !== 'all' &&
      m.participationMode !== filters.participationMode
    ) {
      return false;
    }

    if (filters.budgetRange === 'volunteer' && m.compensationModel !== 'Bénévole')
      return false;
    if (
      filters.budgetRange === 'under2000' &&
      (m.budgetAmountNumeric <= 0 || m.budgetAmountNumeric >= 2000)
    )
      return false;
    if (
      filters.budgetRange === '2000to4000' &&
      (m.budgetAmountNumeric < 2000 || m.budgetAmountNumeric > 4000)
    )
      return false;
    if (filters.budgetRange === 'over4000' && m.budgetAmountNumeric <= 4000) return false;

    if (loc && !m.location.toLowerCase().includes(loc)) return false;

    if (
      skillFilter &&
      !m.skills.some((s) => s.toLowerCase().includes(skillFilter)) &&
      !m.technologies.some((t) => t.toLowerCase().includes(skillFilter))
    ) {
      return false;
    }

    if (q) {
      const haystack = [
        m.title,
        m.shortDescription,
        m.domain,
        m.creatorName,
        m.organizationName ?? '',
        m.location,
        ...m.skills,
        ...m.technologies,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const userSkillsLower = (filters.userSkills ?? []).map((s) => s.toLowerCase());

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'recent') {
      return b.publishedAt.localeCompare(a.publishedAt);
    }
    if (filters.sortBy === 'popular') {
      return b.participantsCount - a.participantsCount || b.popularityScore - a.popularityScore;
    }
    // Relevance: skill match + popularity + recency
    const scoreMission = (m: Mission) => {
      const skillMatches = m.skills.filter((s) =>
        userSkillsLower.some((us) => s.toLowerCase().includes(us) || us.includes(s.toLowerCase())),
      ).length;
      return skillMatches * 25 + m.popularityScore;
    };
    return scoreMission(b) - scoreMission(a);
  });
}

export interface JobFilterParams {
  query: string;
  contractType: string;
  domain: string;
  skill: string;
  experience: 'all' | 'junior' | 'mid' | 'senior';
  location: string;
  salaryMin: 'all' | '1000' | '2000' | '3000';
  workMode: string;
  sortBy: 'relevance' | 'recent';
  userSkills?: string[];
}

export function filterAndSortJobs(
  jobs: JobOffer[],
  filters: JobFilterParams,
): JobOffer[] {
  const q = filters.query.trim().toLowerCase();
  const loc = filters.location.trim().toLowerCase();
  const skillFilter = filters.skill.trim().toLowerCase();

  const filtered = jobs.filter((j) => {
    if (j.status !== 'Publiée') return false;
    if (filters.contractType !== 'all' && j.contractType !== filters.contractType)
      return false;
    if (filters.domain !== 'all' && j.domain !== filters.domain) return false;
    if (filters.workMode !== 'all' && j.workMode !== filters.workMode) return false;

    if (filters.experience === 'junior' && j.experienceYearsMin > 1) return false;
    if (
      filters.experience === 'mid' &&
      (j.experienceYearsMin < 2 || j.experienceYearsMin > 3)
    )
      return false;
    if (filters.experience === 'senior' && j.experienceYearsMin < 4) return false;

    if (filters.salaryMin !== 'all') {
      const minWanted = Number(filters.salaryMin);
      if (j.salaryMaxNumeric < minWanted) return false;
    }

    if (loc && !j.location.toLowerCase().includes(loc)) return false;

    if (
      skillFilter &&
      !j.requiredSkills.some((s) => s.toLowerCase().includes(skillFilter)) &&
      !j.optionalSkills.some((s) => s.toLowerCase().includes(skillFilter))
    ) {
      return false;
    }

    if (q) {
      const haystack = [
        j.title,
        j.shortSummary,
        j.organizationName,
        j.domain,
        j.sector,
        j.location,
        j.contractType,
        ...j.requiredSkills,
        ...j.optionalSkills,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const userSkillsLower = (filters.userSkills ?? []).map((s) => s.toLowerCase());

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'recent') {
      return b.publishedAt.localeCompare(a.publishedAt);
    }
    const scoreJob = (j: JobOffer) => {
      const matches = j.requiredSkills.filter((s) =>
        userSkillsLower.some((us) => s.toLowerCase().includes(us) || us.includes(s.toLowerCase())),
      ).length;
      return matches * 20 + j.applicantsCount;
    };
    return scoreJob(b) - scoreJob(a);
  });
}

export function getParticipationModeDescription(mode: ParticipationMode): string {
  switch (mode) {
    case 'Compétition':
      return 'Plusieurs participants ou équipes soumettent leurs réalisations. Le créateur évalue et désigne un ou plusieurs gagnants.';
    case 'Attribution':
      return 'Les prestataires intéressés envoient une proposition commerciale et méthodologique. Le créateur retient un prestataire.';
    case 'Collaboration':
      return 'Les participants rejoignent une équipe pluridisciplinaire pour co-construire le projet ensemble.';
    case 'Contribution ouverte':
      return 'Contribution libre sans sélection préalable : rejoignez l’espace et déposez vos réalisations directement.';
  }
}
