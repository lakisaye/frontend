export type MissionCategory =
  | 'Défi technique'
  | 'Prestation professionnelle'
  | 'Projet'
  | 'Expertise'
  | 'Collaboration'
  | 'Bénévolat';

export type ParticipationMode =
  | 'Compétition'
  | 'Attribution'
  | 'Collaboration'
  | 'Contribution ouverte';

export type CompensationModel =
  | 'Prix fixe'
  | 'Récompense'
  | 'Budget négociable'
  | 'Tarif horaire'
  | 'Tarif journalier'
  | 'Paiement par étapes'
  | 'Bénévole'
  | 'Participation au capital'
  | 'Autre';

export type WorkMode = 'Télétravail' | 'Hybride' | 'Présentiel';

export type MissionStatus =
  | 'Brouillon'
  | 'Ouverte'
  | 'En cours'
  | 'En évaluation'
  | 'Terminée'
  | 'Suspendue';

export type ExperienceLevel = 'Junior' | 'Intermédiaire' | 'Confirmé' | 'Expert' | 'Tous niveaux';

export type ContractType =
  | 'CDI'
  | 'CDD'
  | 'Stage'
  | 'Intérim'
  | 'Freelance'
  | 'Temps plein'
  | 'Temps partiel'
  | 'Alternance'
  | 'Consultant'
  | 'Autre';

export type ApplicationStage =
  | 'Reçues'
  | 'Présélectionnées'
  | 'Test technique'
  | 'Entretien'
  | 'Sélection finale'
  | 'Rejetées';

export type NotificationType =
  | 'Nouvelle participation'
  | 'Nouvelle proposition'
  | 'Invitation à une équipe'
  | 'Nouvelle soumission'
  | 'Sélection comme gagnant'
  | 'Nouvelle candidature'
  | 'Changement de statut'
  | 'Invitation à un entretien'
  | 'Publication validée';

export type AvatarTone = 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'amber';

export interface ProfessionalUser {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarTone: AvatarTone;
  profession: string;
  domain: string;
  organization?: string;
  location: string;
  experienceYears: number;
  availability: 'Disponible immédiatement' | 'À l’écoute' | 'Indisponible';
  skills: string[];
  bio: string;
}

export interface Organization {
  id: string;
  name: string;
  monogram: string;
  tone: AvatarTone;
  sector: string;
  location: string;
  size: string;
  verified: boolean;
  description: string;
  website: string;
  followersCount: number;
}

export interface MissionAttachment {
  id: string;
  name: string;
  size: string;
  type: string;
}

export interface MissionMilestone {
  id: string;
  title: string;
  percentage: number;
  amount: string;
}

export interface Mission {
  id: string;
  title: string;
  category: MissionCategory;
  domain: string;
  shortDescription: string;
  detailedDescription: string;
  contextAndObjectives: string;
  problemToSolve: string;
  specifications: string;
  deliverables: string[];
  acceptanceCriteria: string[];
  participationConditions: string;
  creatorId: string;
  creatorName: string;
  creatorRole: string;
  creatorInitials: string;
  creatorTone: AvatarTone;
  organizationId?: string;
  organizationName?: string;
  isIndividualCreator: boolean;
  isOwner?: boolean;
  location: string;
  workMode: WorkMode;
  participationMode: ParticipationMode;
  participationFormat: 'Individuelle' | 'Collective' | 'Individuelle ou collective';
  maxParticipants: number;
  participantsCount: number;
  skills: string[];
  technologies: string[];
  experienceLevel: ExperienceLevel;
  compensationModel: CompensationModel;
  budgetLabel: string;
  budgetAmountNumeric: number;
  currency: string;
  milestones?: MissionMilestone[];
  startDate: string;
  participationDeadline: string;
  deliveryDeadline: string;
  estimatedDuration: string;
  publishedAt: string;
  status: MissionStatus;
  popularityScore: number;
  attachments: MissionAttachment[];
}

export interface MissionParticipation {
  id: string;
  missionId: string;
  userId: string;
  userName: string;
  userInitials: string;
  userTone: AvatarTone;
  userProfession: string;
  joinedAt: string;
  status: 'Active' | 'Soumise' | 'Évaluée' | 'Retenue';
  teamId?: string;
}

export interface MissionProposal {
  id: string;
  missionId: string;
  userId: string;
  userName: string;
  userInitials: string;
  userTone: AvatarTone;
  userProfession: string;
  proposedAmount: string;
  estimatedDelay: string;
  coverMessage: string;
  methodology: string;
  submittedAt: string;
  status: 'En attente' | 'Retenue' | 'Refusée';
}

export interface MissionSubmission {
  id: string;
  missionId: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorTone: AvatarTone;
  teamId?: string;
  teamName?: string;
  title: string;
  description: string;
  files: string[];
  githubUrl?: string;
  demoUrl?: string;
  figmaUrl?: string;
  documents: string[];
  submittedAt: string;
  updatedAt?: string;
  status: 'Soumise' | 'En révision' | 'Correction demandée' | 'Évaluée' | 'Gagnante' | 'Refusée';
  score?: number;
  evaluatorComment?: string;
}

export interface TeamInvitation {
  id: string;
  teamId: string;
  teamName: string;
  missionId: string;
  missionTitle: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  toUserProfession: string;
  direction: 'received' | 'sent';
  status: 'En attente' | 'Acceptée' | 'Refusée';
  sentAt: string;
}

export interface MissionTeam {
  id: string;
  name: string;
  description: string;
  missionId: string;
  leaderId: string;
  memberIds: string[];
  createdAt: string;
  openToJoin: boolean;
}

export interface MissionQuestion {
  id: string;
  missionId: string;
  authorName: string;
  authorInitials: string;
  authorTone: AvatarTone;
  authorRole: string;
  question: string;
  createdAt: string;
  answer?: {
    authorName: string;
    content: string;
    answeredAt: string;
  };
}

export interface MissionActivityItem {
  id: string;
  missionId: string;
  actorName: string;
  action: string;
  createdAt: string;
}

export interface JobOffer {
  id: string;
  title: string;
  organizationId: string;
  organizationName: string;
  organizationMonogram: string;
  organizationTone: AvatarTone;
  department: string;
  domain: string;
  sector: string;
  positionsCount: number;
  location: string;
  contractType: ContractType;
  workMode: WorkMode;
  workingTime: string;
  contractDuration?: string;
  startDate: string;
  salaryRangeLabel: string;
  salaryMinNumeric: number;
  salaryMaxNumeric: number;
  currency: string;
  experienceRequired: string;
  experienceYearsMin: number;
  educationRequired: string;
  requiredSkills: string[];
  optionalSkills: string[];
  languages: string[];
  certifications: string[];
  shortSummary: string;
  description: string;
  responsibilities: string[];
  objectives: string[];
  dailyTasks: string[];
  soughtProfile: string;
  benefits: string[];
  requestedDocuments: {
    cv: boolean;
    coverLetter: boolean;
    portfolio: boolean;
    otherDocs: string[];
  };
  customQuestions: string[];
  publishedAt: string;
  deadline: string;
  status: 'Publiée' | 'Brouillon' | 'Clôturée';
  isOwner?: boolean;
  applicantsCount: number;
}

export interface InterviewSchedule {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  candidateName: string;
  date: string;
  time: string;
  type: 'Visioconférence' | 'Présentiel' | 'Téléphonique' | 'Test technique en direct';
  locationOrLink: string;
  instructions: string;
  createdAt: string;
}

export interface ApplicationHistoryEntry {
  id: string;
  stage: ApplicationStage;
  note: string;
  date: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  applicantId: string;
  applicantName: string;
  applicantInitials: string;
  applicantTone: AvatarTone;
  applicantProfession: string;
  applicantExperience: string;
  applicantSkills: string[];
  cvName: string;
  coverLetter: string;
  portfolioUrl?: string;
  extraDocuments: string[];
  customAnswers: { question: string; answer: string }[];
  stage: ApplicationStage;
  appliedAt: string;
  recruiterNotes: string;
  history: ApplicationHistoryEntry[];
  interview?: InterviewSchedule;
}

export interface SavedCv {
  id: string;
  name: string;
  updatedAt: string;
  size: string;
  isDefault: boolean;
}

export interface ProfileExperience {
  id: string;
  title: string;
  organization: string;
  location: string;
  period: string;
  description: string;
}

export interface ProfileEducation {
  id: string;
  degree: string;
  institution: string;
  period: string;
}

export interface ProfileCertification {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface ProfileProject {
  id: string;
  name: string;
  role: string;
  summary: string;
  url?: string;
}

export interface ProfessionalProfile {
  fullName: string;
  initials: string;
  avatarTone: AvatarTone;
  profession: string;
  headline: string;
  bio: string;
  availability: 'Disponible immédiatement' | 'Ouvert aux opportunités' | 'En poste — veille active';
  location: string;
  skills: string[];
  languages: { name: string; level: string }[];
  experiences: ProfileExperience[];
  education: ProfileEducation[];
  certifications: ProfileCertification[];
  portfolio: ProfileProject[];
  links: { label: string; url: string }[];
  cvs: SavedCv[];
}

export interface OpportunityNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  targetHref: string;
}
