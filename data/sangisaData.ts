// Données statiques d'espace réservé pour le prototype visuel de Sangisa

export interface DeveloperLanguageStat {
  name: string;
  category: 'Langage' | 'Framework' | 'Base & Infra';
  percentage: number;
  tone: 'blue' | 'orange' | 'emerald' | 'slate';
}

export interface DeveloperExperience {
  id: string;
  title: string;
  organization: string;
  location: string;
  period: string;
  summary: string;
}

export interface DeveloperEducation {
  id: string;
  degree: string;
  school: string;
  period: string;
}

export interface Developer {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarTone: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'amber';
  bannerTone?: 'blue' | 'orange' | 'emerald' | 'slate';
  role: string;
  organization: string;
  location?: string;
  bio: string;
  followers: string;
  following: string;
  followersCount?: number;
  followingCount?: number;
  apisCount: number;
  projectsCount: number;
  isFollowing?: boolean;
  specialties?: string[];
  skills: string[];
  languagesAndFrameworks?: DeveloperLanguageStat[];
  experiences?: DeveloperExperience[];
  education?: DeveloperEducation[];
  highlights?: {
    topPostTitle: string;
    topPostMetric: string;
    bestProjectName: string;
    bestProjectMetric: string;
    featuredApiName: string;
    featuredApiSlug: string;
    featuredApiMetric: string;
  };
  impactStats?: {
    endpointsPublished: number;
    apiSubscribers: string;
    acceptedAnswers: number;
    recentActivity: string;
  };
  contributionsCount?: number;
  links: { label: string; url: string }[];
}

export interface ApiItem {
  slug: string;
  name: string;
  monogram: string;
  monogramTone: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'rose';
  ownerName: string;
  ownerHandle: string;
  category: string;
  protocol: 'REST' | 'GraphQL' | 'SOAP';
  visibility: 'Public' | 'Privé';
  status: 'Active' | 'En développement' | 'Dépréciée';
  version: string;
  authMethod: string;
  baseUrl: string;
  hasOpenApi: boolean;
  hasDemo: boolean;
  stack: string;
  description: string;
  latency: string;
  uptime: string;
  subscribers: string;
  saved?: boolean;
}

export interface ApiEndpoint {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  summary: string;
  authRequired: boolean;
  requestExample?: string;
  responseExample: string;
}

export interface PostItem {
  id: string;
  type: 'api' | 'code' | 'project' | 'question' | 'classic';
  typeLabel: string;
  author: Developer;
  publishedAt: string;
  content: string;
  tags: string[];
  codeSnippet?: {
    filename: string;
    language: string;
    code: string;
  };
  embeddedApi?: {
    slug: string;
    name: string;
    protocol: string;
    version: string;
    visibility: string;
    baseUrl: string;
    description: string;
  };
  embeddedProject?: {
    name: string;
    stack: string;
    status: string;
    summary: string;
    githubUrl: string;
  };
  likes: number;
  comments: number;
  shares: number;
  saved: boolean;
}

export type DiscussionKind =
  | 'question'
  | 'discussion'
  | 'collaboration'
  | 'improvement'
  | 'bug';

export interface DiscussionReply {
  id: string;
  author: Developer;
  createdAt: string;
  content: string;
  codeSnippet?: {
    filename: string;
    language: string;
    code: string;
  };
  votes: number;
  isAccepted: boolean;
  isSolution: boolean;
}

export interface DiscussionCollaborator {
  id: string;
  developer: Developer;
  role: string;
  availability: string;
}

export interface DiscussionEcosystemItem {
  id: string;
  kind: 'improvement' | 'bug';
  title: string;
  description: string;
  author: Developer;
  createdAt: string;
  severityOrImpact: string;
}

export type CollectiveCategory =
  | 'Langages'
  | 'Frameworks'
  | 'Mobile'
  | 'Bases de données'
  | 'DevOps'
  | 'Intelligence artificielle'
  | 'Réseaux'
  | 'Architecture'
  | 'Design';

export type CollectiveJoinMode = 'public' | 'approval' | 'invite';

export type CollectiveRole = 'Créateur' | 'Administrateur' | 'Modérateur' | 'Membre';

export type CollectivePostKind =
  | 'Débat technique'
  | 'Annonce'
  | "Retour d'expérience"
  | 'Astuce'
  | 'Veille';

export interface CollectiveComment {
  id: string;
  author: Developer;
  createdAt: string;
  content: string;
}

export interface CollectivePost {
  id: string;
  kind: CollectivePostKind;
  author: Developer;
  createdAt: string;
  title: string;
  content: string;
  codeSnippet?: {
    filename: string;
    language: string;
    code: string;
  };
  likes: number;
  pinned?: boolean;
  following?: boolean;
  comments: CollectiveComment[];
}

export interface CollectiveMember {
  id: string;
  developer: Developer;
  role: CollectiveRole;
  joinedAt: string;
  bio: string;
}

export type ResourceKind =
  | 'Documentation officielle'
  | 'Tutoriel'
  | 'Lien utile'
  | 'Dépôt GitHub'
  | 'Exemple de projet'
  | 'Guide communautaire';

export interface CollectiveResource {
  id: string;
  collectiveId?: string;
  collectiveName?: string;
  kind: ResourceKind;
  title: string;
  description: string;
  url: string;
  authorName: string;
  createdAt: string;
}

export interface CollectiveJoinRequest {
  id: string;
  developer: Developer;
  message: string;
  requestedAt: string;
}

export interface TechnologyCollective {
  id: string;
  name: string;
  monogram: string;
  tone: 'blue' | 'orange' | 'emerald' | 'slate';
  technology: string;
  category: CollectiveCategory;
  coverTone: 'blue' | 'orange' | 'emerald' | 'slate';
  members: string;
  membersCount: number;
  description: string;
  createdAt: string;
  joinMode: CollectiveJoinMode;
  visibilityLabel: 'Public' | 'Privé';
  accessLabel: 'Ouvert' | 'Sur approbation' | 'Sur invitation';
  joined: boolean;
  pendingApproval?: boolean;
  invited?: boolean;
  archived?: boolean;
  rules: string[];
  posts: CollectivePost[];
  qaQuestions: DiscussionItem[];
  membersList: CollectiveMember[];
  resources: CollectiveResource[];
  pendingRequests: CollectiveJoinRequest[];
}

export interface DiscussionItem {
  id: string;
  kind: DiscussionKind;
  kindLabel: string;
  title: string;
  excerpt: string;
  fullBody: string;
  codeSnippet?: {
    filename: string;
    language: string;
    code: string;
  };
  author: Developer;
  createdAt: string;
  technologies: string[];
  votes: number;
  replies: number;
  views: string;
  resolved: boolean;
  following: boolean;
  acceptedBy?: string;
  repliesList: DiscussionReply[];
  collaboratorsList: DiscussionCollaborator[];
  ecosystemItems: DiscussionEcosystemItem[];
}

export type ProjectPublicationKind =
  | 'Évolution'
  | 'Problème rencontré'
  | 'Lien de test'
  | 'Décision technique'
  | 'Appel à testeurs';

export interface ProjectPublicationComment {
  id: string;
  author: Developer;
  createdAt: string;
  content: string;
}

export interface ProjectPublication {
  id: string;
  kind: ProjectPublicationKind;
  author: Developer;
  createdAt: string;
  title: string;
  content: string;
  versionTag?: string;
  testUrl?: string;
  resolved?: boolean;
  codeSnippet?: {
    filename: string;
    language: string;
    code: string;
  };
  likes: number;
  comments: ProjectPublicationComment[];
}

export interface ProjectTestLink {
  id: string;
  label: string;
  environment: 'Production / Démo' | 'Staging / Sandbox' | 'Documentation test' | 'Binaire / Package';
  url: string;
  notes: string;
}

export interface ProjectScreenshot {
  id: string;
  title: string;
  caption: string;
  screenType: 'dashboard' | 'api-flow' | 'mobile' | 'cli';
}

export interface ProjectTester {
  id: string;
  developer: Developer;
  role: string;
  environment: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  author: Developer;
  status: 'Terminé' | 'En cours' | 'Abandonné';
  category: string;
  description: string;
  technologies: string[];
  linkedApi?: {
    name: string;
    slug: string;
  };
  linkedApis: {
    name: string;
    slug: string;
    protocol: string;
    version: string;
  }[];
  githubUrl: string;
  demoUrl: string;
  stars: number;
  following?: boolean;
  updatedAt: string;
  previewTone: 'blue' | 'slate' | 'orange' | 'emerald';
  screenshots: ProjectScreenshot[];
  testLinks: ProjectTestLink[];
  publications: ProjectPublication[];
  testers: ProjectTester[];
}

export interface NotificationItem {
  id: string;
  group: "Aujourd'hui" | 'Cette semaine';
  kind: 'follower' | 'reaction' | 'comment' | 'discussion' | 'mention' | 'api_version';
  actorName: string;
  actorInitials: string;
  actorTone: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'amber';
  message: string;
  targetTitle?: string;
  targetHref: string;
  timeAgo: string;
  unread: boolean;
}

export const CURRENT_USER: Developer = {
  id: 'dev-1',
  name: 'Jonas Kabasele',
  handle: '@jonaskab',
  initials: 'JK',
  avatarTone: 'blue',
  bannerTone: 'blue',
  role: 'Architecte Backend & API',
  organization: 'KivuTech Labs',
  location: 'Kinshasa, RDC',
  bio: "Conception d'API financières résilientes avec Django REST Framework, PostgreSQL et OpenAPI. Passionné par l'interopérabilité Mobile Money et les outils open-source.",
  followers: '1 280',
  following: '184',
  followersCount: 1280,
  followingCount: 184,
  apisCount: 6,
  projectsCount: 14,
  specialties: [
    'Architecture API REST & OpenAPI 3.1',
    'Passerelles Mobile Money & Idempotence',
    'Systèmes distribués Python / Celery',
  ],
  skills: [
    'Microservices',
    'Webhooks HMAC-SHA256',
    'Modélisation PostgreSQL',
    'CI/CD Docker',
    'Sécurité OWASP API',
    'Tests d’intégration',
  ],
  languagesAndFrameworks: [
    { name: 'Python · Django REST', category: 'Framework', percentage: 46, tone: 'blue' },
    { name: 'TypeScript · Next.js', category: 'Framework', percentage: 28, tone: 'orange' },
    { name: 'PostgreSQL · Redis', category: 'Base & Infra', percentage: 16, tone: 'emerald' },
    { name: 'Docker · Go', category: 'Langage', percentage: 10, tone: 'slate' },
  ],
  experiences: [
    {
      id: 'exp-1',
      title: 'Lead Backend & API Architect',
      organization: 'KivuTech Labs',
      location: 'Kinshasa, RDC',
      period: '2023 — Présent',
      summary:
        'Architecture de KongoPay Mobile Money (v2.4), documentation OpenAPI 3.1 automatisée et pipelines de réconciliation idempotents.',
    },
    {
      id: 'exp-2',
      title: 'Développeur Python / Django Senior',
      organization: 'CongoFin Digital',
      location: 'Kinshasa, RDC',
      period: '2020 — 2023',
      summary:
        'Développement de services de facturation temps réel et passerelles SMS transactionnelles.',
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'Licence en Génie Logiciel & Systèmes d’Information',
      school: 'Université de Kinshasa (UNIKIN)',
      period: '2016 — 2020',
    },
  ],
  highlights: {
    topPostTitle: 'KongoPay v2.4.0 : webhooks signés HMAC-SHA256 & OpenAPI 3.1',
    topPostMetric: '84 réactions · 19 comm.',
    bestProjectName: 'KongoCheckout — SDK Paiement React & Node',
    bestProjectMetric: '238 étoiles · Open Source',
    featuredApiName: 'KongoPay Mobile Money',
    featuredApiSlug: 'kongo-pay-api',
    featuredApiMetric: '1,4k abonnés · 99,8 %',
  },
  impactStats: {
    endpointsPublished: 42,
    apiSubscribers: '1,4k',
    acceptedAnswers: 27,
    recentActivity: 'Publication v2.1.0 de KongoCheckout avec Server Actions',
  },
  contributionsCount: 418,
  links: [
    { label: 'github.com/jonaskab', url: 'https://github.com/jonaskab' },
    { label: 'linkedin.com/in/jonaskab', url: 'https://linkedin.com/in/jonaskab' },
    { label: 'jonaskabasele.dev', url: 'https://jonaskabasele.dev' },
  ],
};

export const SUGGESTED_DEVELOPERS: Developer[] = [
  {
    id: 'dev-2',
    name: 'Amina Diallo',
    handle: '@aminadiallo',
    initials: 'AD',
    avatarTone: 'orange',
    bannerTone: 'emerald',
    role: 'Ingénieure Géomatique & API',
    organization: 'DakarGeo',
    location: 'Dakar, Sénégal',
    bio: 'Cartographie urbaine, requêtes spatiales PostGIS haute performance et services de géocodage ouverts pour l’Afrique de l’Ouest.',
    followers: '2 410',
    following: '312',
    followersCount: 2410,
    followingCount: 312,
    apisCount: 4,
    projectsCount: 9,
    isFollowing: false,
    specialties: ['SIG & Géocodage PostGIS', 'API FastAPI haute performance', 'Cartographie mobile'],
    skills: ['Indexation GiST/SP-GiST', 'MapLibre GL', 'OpenData', 'GraphQL', 'Benchmark k6'],
    languagesAndFrameworks: [
      { name: 'Python · FastAPI', category: 'Framework', percentage: 44, tone: 'emerald' },
      { name: 'SQL · PostGIS', category: 'Base & Infra', percentage: 30, tone: 'blue' },
      { name: 'TypeScript · Next.js', category: 'Framework', percentage: 26, tone: 'orange' },
    ],
    experiences: [
      {
        id: 'exp-ad-1',
        title: 'Fondatrice & Lead API Géospatiale',
        organization: 'DakarGeo',
        location: 'Dakar, Sénégal',
        period: '2022 — Présent',
        summary: 'Conception d’AfriGeo Geocoder et DakarTransit OpenMap.',
      },
    ],
    education: [
      {
        id: 'edu-ad-1',
        degree: 'Master Systèmes d’Information Géographique',
        school: 'ESP Dakar',
        period: '2018 — 2020',
      },
    ],
    highlights: {
      topPostTitle: 'DakarTransit OpenMap propulsé par AfriGeo Geocoder',
      topPostMetric: '118 réactions',
      bestProjectName: 'DakarTransit OpenMap',
      bestProjectMetric: '192 étoiles',
      featuredApiName: 'AfriGeo Geocoder',
      featuredApiSlug: 'dakar-geo-routing',
      featuredApiMetric: '2,1k abonnés · 42 ms',
    },
    impactStats: {
      endpointsPublished: 28,
      apiSubscribers: '2,1k',
      acceptedAnswers: 19,
      recentActivity: 'Optimisation des index composites GiST sur AfriGeo v1.8',
    },
    contributionsCount: 364,
    links: [
      { label: 'github.com/aminadiallo', url: 'https://github.com/aminadiallo' },
      { label: 'afrigeo.io', url: 'https://afrigeo.io' },
    ],
  },
  {
    id: 'dev-3',
    name: 'Cédric Mwamba',
    handle: '@cmwamba',
    initials: 'CM',
    avatarTone: 'slate',
    bannerTone: 'slate',
    role: 'Développeur Full-Stack',
    organization: 'Lubumbashi OpenStack',
    location: 'Lubumbashi, RDC',
    bio: 'Systèmes de gestion scolaire, facturation électronique, files asynchrones Celery et passerelles SMS.',
    followers: '890',
    following: '205',
    followersCount: 890,
    followingCount: 205,
    apisCount: 3,
    projectsCount: 11,
    isFollowing: true,
    specialties: ['EdTech & ERP Scolaires', 'Django + Next.js Full-Stack', 'Traitement PDF asynchrone'],
    skills: ['Django ORM', 'Celery', 'Tailwind CSS', 'PostgreSQL', 'Laravel'],
    languagesAndFrameworks: [
      { name: 'Python · Django', category: 'Framework', percentage: 50, tone: 'blue' },
      { name: 'TypeScript · Next.js', category: 'Framework', percentage: 35, tone: 'orange' },
      { name: 'PHP · Laravel', category: 'Framework', percentage: 15, tone: 'slate' },
    ],
    experiences: [
      {
        id: 'exp-cm-1',
        title: 'Architecte Produit Kelasi',
        organization: 'Lubumbashi OpenStack',
        location: 'Lubumbashi, RDC',
        period: '2021 — Présent',
        summary: 'Pilotage de Scolarité Core API et de la plateforme Kelasi.',
      },
    ],
    education: [],
    highlights: {
      topPostTitle: 'Éliminer les requêtes N+1 avec Prefetch()',
      topPostMetric: '64 réactions',
      bestProjectName: 'Kelasi — Gestion Scolaire Intégrée',
      bestProjectMetric: '164 étoiles',
      featuredApiName: 'Scolarité Core API',
      featuredApiSlug: 'ecole-core-api',
      featuredApiMetric: '760 abonnés · 64 ms',
    },
    impactStats: {
      endpointsPublished: 24,
      apiSubscribers: '760',
      acceptedAnswers: 14,
      recentActivity: 'Migration des bulletins PDF vers Celery sur Kelasi v1.4',
    },
    contributionsCount: 295,
    links: [{ label: 'github.com/cmwamba', url: 'https://github.com/cmwamba' }],
  },
  {
    id: 'dev-4',
    name: 'Nadia Benali',
    handle: '@nbenali',
    initials: 'NB',
    avatarTone: 'emerald',
    bannerTone: 'orange',
    role: 'Lead Security & Auth',
    organization: 'MaghrebSec',
    location: 'Casablanca, Maroc',
    bio: 'Standardisation OAuth2, JWT, mTLS et audit automatique de schémas OpenAPI 3.1.',
    followers: '3 150',
    following: '140',
    followersCount: 3150,
    followingCount: 140,
    apisCount: 5,
    projectsCount: 7,
    isFollowing: false,
    specialties: ['Sécurité OAuth2 / OIDC & mTLS', 'Audit OWASP API Top 10', 'SDK & Contrats OpenAPI'],
    skills: ['Go', 'OAuth2', 'OIDC', 'PostgreSQL', 'OpenAPI 3.1', 'Docker'],
    languagesAndFrameworks: [
      { name: 'Go', category: 'Langage', percentage: 48, tone: 'emerald' },
      { name: 'Python · Security', category: 'Langage', percentage: 32, tone: 'blue' },
      { name: 'TypeScript · OpenAPI', category: 'Framework', percentage: 20, tone: 'orange' },
    ],
    experiences: [
      {
        id: 'exp-nb-1',
        title: 'Lead Security Engineer',
        organization: 'MaghrebSec',
        location: 'Casablanca, Maroc',
        period: '2021 — Présent',
        summary: 'Développement de MaghrebSec OIDC Vault et OpenAPI Guard CLI.',
      },
    ],
    education: [
      {
        id: 'edu-nb-1',
        degree: 'Ingénieur d’État en Cybersécurité',
        school: 'INPT Rabat',
        period: '2015 — 2019',
      },
    ],
    highlights: {
      topPostTitle: 'Client TypeScript typé depuis une fiche OpenAPI Sangisa',
      topPostMetric: '45 votes',
      bestProjectName: 'OpenAPI Guard CLI',
      bestProjectMetric: '315 étoiles',
      featuredApiName: 'MaghrebSec OIDC Vault',
      featuredApiSlug: 'shield-oidc-vault',
      featuredApiMetric: '99,9 % uptime · 19 ms',
    },
    impactStats: {
      endpointsPublished: 35,
      apiSubscribers: '410',
      acceptedAnswers: 38,
      recentActivity: 'Ajout des règles BOLA/IDOR sur OpenAPI Guard CLI',
    },
    contributionsCount: 512,
    links: [
      { label: 'github.com/nbenali', url: 'https://github.com/nbenali' },
      { label: 'maghrebsec.net', url: 'https://maghrebsec.net' },
    ],
  },
];

export const TRENDING_TOPICS = [
  { tag: '#DjangoREST', shares: '97k publications' },
  { tag: '#NextJS', shares: '80,5k publications' },
  { tag: '#OpenAPI', shares: '75,5k publications' },
  { tag: '#MobileMoney', shares: '72k publications' },
  { tag: '#PostgreSQL', shares: '71,9k publications' },
  { tag: '#TypeScript', shares: '28k publications' },
];

export const API_CATEGORIES = [
  { name: 'Paiement', count: 42 },
  { name: 'Géolocalisation', count: 29 },
  { name: 'Communication', count: 36 },
  { name: 'Intelligence artificielle', count: 54 },
  { name: 'Sécurité', count: 24 },
  { name: 'Éducation', count: 19 },
  { name: 'Santé', count: 16 },
  { name: 'Commerce', count: 38 },
  { name: 'Finance', count: 31 },
];

export const API_CATALOG: ApiItem[] = [
  {
    slug: 'kongo-pay-api',
    name: 'KongoPay Mobile Money',
    monogram: 'KP',
    monogramTone: 'blue',
    ownerName: 'KivuTech Labs',
    ownerHandle: '@kivutech',
    category: 'Paiement',
    protocol: 'REST',
    visibility: 'Public',
    status: 'Active',
    version: 'v2.4.0',
    authMethod: 'Bearer JWT + HMAC',
    baseUrl: 'https://api.kongopay.dev/v2',
    hasOpenApi: true,
    hasDemo: true,
    stack: 'Django REST',
    description:
      'Unifie les paiements Mobile Money (M-Pesa, Airtel Money, Orange Money) avec webhooks idempotents.',
    latency: '78 ms',
    uptime: '99,8%',
    subscribers: '1,4k',
    saved: true,
  },
  {
    slug: 'dakar-geo-routing',
    name: 'AfriGeo Geocoder',
    monogram: 'AG',
    monogramTone: 'emerald',
    ownerName: 'Amina Diallo',
    ownerHandle: '@aminadiallo',
    category: 'Géolocalisation',
    protocol: 'REST',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.8.2',
    authMethod: 'API Key',
    baseUrl: 'https://geo.afrigeo.io/v1',
    hasOpenApi: true,
    hasDemo: true,
    stack: 'FastAPI · PostGIS',
    description:
      'Géocodage d’adresses informelles, calcul d’itinéraires et découpage administratif multi-pays.',
    latency: '42 ms',
    uptime: '99,9%',
    subscribers: '2,1k',
    saved: false,
  },
  {
    slug: 'sauti-sms-gateway',
    name: 'Sauti SMS & WhatsApp',
    monogram: 'SS',
    monogramTone: 'orange',
    ownerName: 'Sauti Cloud',
    ownerHandle: '@sauticloud',
    category: 'Communication',
    protocol: 'REST',
    visibility: 'Public',
    status: 'Active',
    version: 'v3.0.1',
    authMethod: 'API Key + OAuth2',
    baseUrl: 'https://messaging.sauti.dev/v3',
    hasOpenApi: true,
    hasDemo: false,
    stack: 'Node.js · Redis',
    description:
      'Routage transactionnel OTP par SMS et modèles WhatsApp Business avec accusés de réception.',
    latency: '115 ms',
    uptime: '99,4%',
    subscribers: '980',
    saved: false,
  },
  {
    slug: 'lingala-nlp-ocr',
    name: 'BantuText NLP & OCR',
    monogram: 'BT',
    monogramTone: 'indigo',
    ownerName: 'KinAI Collective',
    ownerHandle: '@kinaicollective',
    category: 'Intelligence artificielle',
    protocol: 'GraphQL',
    visibility: 'Public',
    status: 'En développement',
    version: 'v0.9.4',
    authMethod: 'Bearer JWT',
    baseUrl: 'https://api.bantutext.org/graphql',
    hasOpenApi: false,
    hasDemo: true,
    stack: 'Python · PyTorch',
    description:
      'Extraction OCR de documents administratifs et détection multilingue français, lingala et swahili.',
    latency: '210 ms',
    uptime: '98,6%',
    subscribers: '640',
    saved: true,
  },
  {
    slug: 'shield-oidc-vault',
    name: 'MaghrebSec OIDC Vault',
    monogram: 'MS',
    monogramTone: 'slate',
    ownerName: 'Nadia Benali',
    ownerHandle: '@nbenali',
    category: 'Sécurité',
    protocol: 'REST',
    visibility: 'Privé',
    status: 'Active',
    version: 'v2.1.0',
    authMethod: 'mTLS + OAuth2',
    baseUrl: 'https://auth.maghrebsec.net/v2',
    hasOpenApi: true,
    hasDemo: false,
    stack: 'Go · PostgreSQL',
    description:
      'Validation de jetons JWT, rotation automatisée de clés JWKS et journalisation d’audit RBAC.',
    latency: '19 ms',
    uptime: '99,9%',
    subscribers: '410',
    saved: false,
  },
  {
    slug: 'ecole-core-api',
    name: 'Scolarité Core API',
    monogram: 'SC',
    monogramTone: 'blue',
    ownerName: 'Cédric Mwamba',
    ownerHandle: '@cmwamba',
    category: 'Éducation',
    protocol: 'REST',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.5.0',
    authMethod: 'JWT',
    baseUrl: 'https://api.scolarite-open.cd/v1',
    hasOpenApi: true,
    hasDemo: true,
    stack: 'Django REST',
    description:
      'Gestion des inscriptions, bulletins scolaires, frais académiques et présences par établissement.',
    latency: '64 ms',
    uptime: '99,5%',
    subscribers: '760',
    saved: false,
  },
  {
    slug: 'afya-dossier-fhir',
    name: 'Afya Care FHIR',
    monogram: 'AC',
    monogramTone: 'emerald',
    ownerName: 'Santé Numérique Lab',
    ownerHandle: '@afyacare',
    category: 'Santé',
    protocol: 'REST',
    visibility: 'Privé',
    status: 'Active',
    version: 'v2.0.0',
    authMethod: 'OAuth2 SMART',
    baseUrl: 'https://fhir.afyacare.org/r4',
    hasOpenApi: true,
    hasDemo: false,
    stack: 'Django · PostgreSQL',
    description:
      'Interopérabilité des dossiers patients et prescriptions cliniques conforme au standard HL7 FHIR.',
    latency: '89 ms',
    uptime: '99,7%',
    subscribers: '295',
    saved: false,
  },
  {
    slug: 'duka-inventory-graphql',
    name: 'Duka Stock & Commandes',
    monogram: 'DK',
    monogramTone: 'orange',
    ownerName: 'Duka Commerce',
    ownerHandle: '@dukadev',
    category: 'Commerce',
    protocol: 'GraphQL',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.3.1',
    authMethod: 'API Key',
    baseUrl: 'https://graph.duka.africa/v1',
    hasOpenApi: false,
    hasDemo: true,
    stack: 'TypeScript · NestJS',
    description:
      'Synchronisation multi-entrepôts des catalogues produits, niveaux de stock et paniers e-commerce.',
    latency: '54 ms',
    uptime: '99,6%',
    subscribers: '1,1k',
    saved: false,
  },
  {
    slug: 'cdf-fx-rates',
    name: 'CentralFX Taux & Change',
    monogram: 'FX',
    monogramTone: 'rose',
    ownerName: 'FinData Studio',
    ownerHandle: '@findata',
    category: 'Finance',
    protocol: 'SOAP',
    visibility: 'Public',
    status: 'Active',
    version: 'v4.2.0',
    authMethod: 'WS-Security / Key',
    baseUrl: 'https://rates.findata.io/soap',
    hasOpenApi: true,
    hasDemo: true,
    stack: 'Java · Spring',
    description:
      'Flux de taux de change officiels CDF, XOF, XAF, USD et EUR avec historique horodaté.',
    latency: '92 ms',
    uptime: '99,8%',
    subscribers: '830',
    saved: false,
  },
];

export const KONGO_PAY_ENDPOINTS: ApiEndpoint[] = [
  {
    id: 'ep-1',
    method: 'GET',
    path: '/payments',
    summary: 'Lister les transactions Mobile Money avec pagination par curseur',
    authRequired: true,
    responseExample: `{
  "count": 148,
  "next": "https://api.kongopay.dev/v2/payments?cursor=cD0yMDI2",
  "results": [
    {
      "id": "pay_01J9X8K2M",
      "provider": "mpesa_cd",
      "amount": "25.00",
      "currency": "USD",
      "status": "settled",
      "created_at": "2026-11-17T08:45:12Z"
    }
  ]
}`,
  },
  {
    id: 'ep-2',
    method: 'POST',
    path: '/payments/initiate',
    summary: 'Initier une demande de paiement USSD Push vers un numéro client',
    authRequired: true,
    requestExample: `{
  "provider": "airtel_money",
  "msisdn": "+243990001122",
  "amount": "45.50",
  "currency": "USD",
  "reference": "CMD-2026-8841",
  "callback_url": "https://app.exemple.cd/webhooks/kongopay"
}`,
    responseExample: `{
  "transaction_id": "pay_01J9X9Q7T",
  "status": "pending_customer_approval",
  "expires_in_seconds": 180
}`,
  },
  {
    id: 'ep-3',
    method: 'GET',
    path: '/payments/{id}',
    summary: 'Consulter le statut détaillé et la trace d’audit d’une transaction',
    authRequired: true,
    responseExample: `{
  "id": "pay_01J9X9Q7T",
  "status": "settled",
  "fees": "0.68",
  "settled_at": "2026-11-17T08:46:03Z"
}`,
  },
  {
    id: 'ep-4',
    method: 'PUT',
    path: '/webhooks/config',
    summary: 'Mettre à jour l’URL de réception et le secret de signature HMAC-SHA256',
    authRequired: true,
    requestExample: `{
  "url": "https://app.exemple.cd/webhooks/kongopay",
  "events": ["payment.settled", "payment.failed"]
}`,
    responseExample: `{
  "updated": true,
  "signing_algorithm": "HMAC-SHA256"
}`,
  },
  {
    id: 'ep-5',
    method: 'DELETE',
    path: '/tokens/{id}',
    summary: 'Révoquer immédiatement un jeton d’accès applicatif',
    authRequired: true,
    responseExample: `{
  "revoked": true,
  "token_id": "tok_8831a"
}`,
  },
];

export const FEED_POSTS: PostItem[] = [
  {
    id: 'post-1',
    type: 'api',
    typeLabel: 'Annonce API',
    author: CURRENT_USER,
    publishedAt: 'Il y a 25 min',
    content:
      "Nous publions aujourd'hui la version 2.4.0 de KongoPay Mobile Money sur Sangisa. L'importation du schéma OpenAPI 3.1 génère désormais automatiquement les exemples de webhooks signés en HMAC-SHA256 pour M-Pesa, Airtel Money et Orange Money.",
    tags: ['MobileMoney', 'OpenAPI', 'DjangoREST'],
    embeddedApi: {
      slug: 'kongo-pay-api',
      name: 'KongoPay Mobile Money',
      protocol: 'REST',
      version: 'v2.4.0',
      visibility: 'Public',
      baseUrl: 'https://api.kongopay.dev/v2',
      description:
        'Passerelle unifiée Mobile Money avec idempotence, webhooks signés et sandbox de test.',
    },
    likes: 84,
    comments: 19,
    shares: 14,
    saved: true,
  },
  {
    id: 'post-2',
    type: 'code',
    typeLabel: 'Extrait technique',
    author: SUGGESTED_DEVELOPERS[2],
    publishedAt: 'Il y a 2 h',
    content:
      "Astuce Django REST Framework : voici comment nous garantissons l'idempotence des requêtes POST critiques sur notre API de facturation scolaire avec un middleware léger adossé à Redis.",
    tags: ['Python', 'DjangoREST', 'Redis'],
    codeSnippet: {
      filename: 'idempotency_mixin.py',
      language: 'Python',
      code: `from django.core.cache import cache
from rest_framework.response import Response

class IdempotencyMixin:
    def dispatch(self, request, *args, **kwargs):
        key = request.headers.get("Idempotency-Key")
        if request.method == "POST" and key:
            cached = cache.get(f"idem:{key}")
            if cached is not None:
                return Response(cached["body"], status=cached["status"])
        return super().dispatch(request, *args, **kwargs)`,
    },
    likes: 142,
    comments: 27,
    shares: 31,
    saved: false,
  },
  {
    id: 'post-3',
    type: 'project',
    typeLabel: 'Projet',
    author: SUGGESTED_DEVELOPERS[0],
    publishedAt: 'Il y a 5 h',
    content:
      "Mise en ligne de DakarTransit OpenMap, notre tableau de bord citoyen de suivi des lignes de bus, entièrement propulsé par l'API publique AfriGeo Geocoder exposée sur Sangisa.",
    tags: ['NextJS', 'PostGIS', 'OpenData'],
    embeddedProject: {
      name: 'DakarTransit OpenMap',
      stack: 'Next.js · TypeScript · AfriGeo API',
      status: 'Terminé',
      summary:
        'Visualisation des arrêts de transport urbain et estimation des temps de trajet sans infrastructure propriétaire.',
      githubUrl: 'github.com/aminadiallo/dakartransit',
    },
    likes: 118,
    comments: 16,
    shares: 22,
    saved: false,
  },
  {
    id: 'post-4',
    type: 'question',
    typeLabel: 'Question technique',
    author: SUGGESTED_DEVELOPERS[1],
    publishedAt: 'Hier à 18:10',
    content:
      'Pour ceux qui exposent des API privées sur serveur externe avec drf-spectacular : préférez-vous filtrer les endpoints confidentiels directement au niveau du schéma OpenAPI ou maintenir deux fichiers openapi.yaml distincts ?',
    tags: ['OpenAPI', 'Sécurité', 'Django'],
    likes: 49,
    comments: 23,
    shares: 5,
    saved: false,
  },
];

export const COLLECTIVE_CATEGORIES: CollectiveCategory[] = [
  'Langages',
  'Frameworks',
  'Mobile',
  'Bases de données',
  'DevOps',
  'Intelligence artificielle',
  'Réseaux',
  'Architecture',
  'Design',
];

export const TECHNOLOGY_COLLECTIVES: TechnologyCollective[] = [
  {
    id: 'col-python',
    name: 'Python Developers',
    monogram: 'PY',
    tone: 'blue',
    technology: 'Python',
    category: 'Langages',
    coverTone: 'blue',
    members: '1 250 membres',
    membersCount: 1250,
    description: 'Entraide, programmation Python, bonnes pratiques, typage strict et projets open-source.',
    createdAt: 'Créé en mars 2025',
    joinMode: 'public',
    visibilityLabel: 'Public',
    accessLabel: 'Ouvert',
    joined: true,
    rules: [
      'Privilégier des exemples reproductibles et typés (PEP 8 / typing).',
      'Accompagner chaque question d’une trace d’erreur ou d’un extrait minimal.',
      'Respecter la bienveillance lors des revues de code entre débutants et confirmés.',
    ],
    posts: [
      {
        id: 'cp-1',
        kind: 'Astuce',
        author: CURRENT_USER,
        createdAt: 'Il y a 2 h',
        title: 'Utiliser Pydantic v2 TypeAdapter pour valider des flux JSON externes sans modèle lourd',
        content:
          'Pour valider rapidement des webhooks partenaires en Python 3.12 sans multiplier les classes intermédiaires, TypeAdapter offre des performances natives en Rust.',
        codeSnippet: {
          filename: 'validate_webhook.py',
          language: 'Python',
          code: `from pydantic import TypeAdapter

EventList = TypeAdapter(list[dict[str, str]])
payload = EventList.validate_json(raw_body)`,
        },
        likes: 42,
        pinned: true,
        comments: [
          {
            id: 'cc-1',
            author: SUGGESTED_DEVELOPERS[2],
            createdAt: 'Il y a 1 h',
            content: 'Gain mesuré de 4x sur notre parseur de journaux d’audit.',
          },
        ],
      },
      {
        id: 'cp-2',
        kind: 'Débat technique',
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Hier',
        title: 'uv vs Poetry : quel gestionnaire adoptez-vous en 2026 pour vos monorepos Python ?',
        content:
          'Partagez vos retours sur la vitesse de résolution en CI/CD et la gestion des environnements virtuels Docker avec @jonaskab et @nbenali.',
        likes: 27,
        following: true,
        comments: [
          {
            id: 'cc-py-2',
            author: CURRENT_USER,
            createdAt: 'Il y a 14 h',
            content: 'Sur KongoPay, le passage à uv a réduit nos builds GitHub Actions de 3 min à 24 s.',
          },
        ],
      },
    ],
    qaQuestions: [
      {
        id: 'col-py-qa-1',
        kind: 'question',
        kindLabel: 'Question technique',
        title: 'Comment typer un décorateur asynchrone générique en Python 3.12 sans casser ParamSpec ?',
        excerpt:
          'Avec mypy en mode strict, notre décorateur de retry pour appels HTTPX perd la signature de la coroutine décorée.',
        fullBody:
          "Nous utilisons un décorateur de retry exponentiel sur nos clients HTTPX asynchrones. Malgré ParamSpec et TypeVar, mypy signale une incompatibilité sur Coroutine[Any, Any, R]. Comment préservez-vous l'autocomplétion ?",
        codeSnippet: {
          filename: 'retry_decorator.py',
          language: 'Python',
          code: `P = ParamSpec("P")
R = TypeVar("R")

def with_retry(fn: Callable[P, Awaitable[R]]) -> Callable[P, Awaitable[R]]:
    async def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        return await fn(*args, **kwargs)
    return wrapper`,
        },
        author: SUGGESTED_DEVELOPERS[0],
        createdAt: 'Il y a 5 h',
        technologies: ['Python', 'Typing', 'Asyncio'],
        votes: 18,
        replies: 1,
        views: '310',
        resolved: true,
        following: true,
        acceptedBy: 'Jonas Kabasele',
        repliesList: [
          {
            id: 'rep-py-1',
            author: CURRENT_USER,
            createdAt: 'Il y a 3 h',
            content:
              'Ajoutez `@functools.wraps(fn)` et utilisez la nouvelle syntaxe PEP 695 (`def with_retry[**P, R](...)`) en Python 3.12+ : mypy 1.11 l’infère proprement.',
            votes: 12,
            isAccepted: true,
            isSolution: true,
          },
        ],
        collaboratorsList: [
          {
            id: 'col-py-c1',
            developer: CURRENT_USER,
            role: 'Revue Typing & mypy strict',
            availability: 'Actif dans le collectif',
          },
        ],
        ecosystemItems: [],
      },
    ],
    membersList: [
      {
        id: 'cm-1',
        developer: CURRENT_USER,
        role: 'Créateur',
        joinedAt: 'Mars 2025',
        bio: 'Architecte Backend Python & Django REST à Kinshasa.',
      },
      {
        id: 'cm-2',
        developer: SUGGESTED_DEVELOPERS[2],
        role: 'Modérateur',
        joinedAt: 'Avril 2025',
        bio: 'Sécurité applicative, OAuth2 et qualité de code.',
      },
      {
        id: 'cm-3',
        developer: SUGGESTED_DEVELOPERS[0],
        role: 'Membre',
        joinedAt: 'Juin 2025',
        bio: 'Ingénieure géomatique FastAPI & PostGIS.',
      },
    ],
    resources: [
      {
        id: 'res-py-1',
        kind: 'Documentation officielle',
        title: 'Documentation Python 3.13 & Guide Typing',
        description: 'Référence officielle du langage, asyncio et annotations de types modernes.',
        url: 'https://docs.python.org/fr/3/',
        authorName: 'Jonas Kabasele',
        createdAt: 'Mars 2025',
      },
      {
        id: 'res-py-2',
        kind: 'Guide communautaire',
        title: 'Checklist Python Backend prêt pour la production',
        description: 'Logging structuré, gestion des timeouts HTTPX et tests pytest.',
        url: 'https://github.com/jonaskab/python-prod-checklist',
        authorName: 'Nadia Benali',
        createdAt: 'Octobre 2026',
      },
    ],
    pendingRequests: [],
  },
  {
    id: 'col-django',
    name: 'Django Developers',
    monogram: 'DJ',
    tone: 'emerald',
    technology: 'Django',
    category: 'Frameworks',
    coverTone: 'emerald',
    members: '830 membres',
    membersCount: 830,
    description: 'Développement web, ORM, Django REST Framework, Celery et sécurité des API.',
    createdAt: 'Créé en avril 2025',
    joinMode: 'public',
    visibilityLabel: 'Public',
    accessLabel: 'Ouvert',
    joined: true,
    rules: [
      'Toujours préciser la version de Django et de DRF dans vos questions.',
      'Ne jamais publier de SECRET_KEY ou de jetons réels dans les extraits.',
      'Partager si possible le schéma OpenAPI ou le serializer concerné.',
    ],
    posts: [
      {
        id: 'cp-3',
        kind: "Retour d'expérience",
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Il y a 3 h',
        title: 'Retour sur l’élimination des requêtes N+1 sur Scolarité Core API avec Prefetch()',
        content:
          'Voici comment nous avons réduit la latence moyenne sous 45 ms sur nos ViewSets imbriqués avec 500 élèves chargés simultanément.',
        codeSnippet: {
          filename: 'views.py',
          language: 'Python',
          code: `queryset = Student.objects.select_related("classroom").prefetch_related(
    Prefetch("payments", queryset=Payment.objects.filter(status="settled"))
)`,
        },
        likes: 64,
        pinned: true,
        following: true,
        comments: [
          {
            id: 'cc-2',
            author: CURRENT_USER,
            createdAt: 'Il y a 2 h',
            content: 'Indispensable ! On couple ça avec django-silk en développement.',
          },
        ],
      },
      {
        id: 'cp-4',
        kind: 'Annonce',
        author: CURRENT_USER,
        createdAt: 'Hier',
        title: 'Atelier collectif samedi : générer une doc OpenAPI propre avec drf-spectacular',
        content:
          'Session réservée aux membres du collectif : passage en revue des décorateurs @extend_schema et publication sur Sangisa.',
        likes: 31,
        comments: [],
      },
    ],
    qaQuestions: [
      {
        id: 'col-dj-qa-1',
        kind: 'bug',
        kindLabel: 'Signalement de bug',
        title: 'Transaction atomic() + Celery .delay() déclenche la tâche avant le commit PostgreSQL',
        excerpt:
          'Nos workers Celery lisent parfois un enregistrement inexistant lorsque .delay() est appelé dans un bloc transaction.atomic().',
        fullBody:
          'Sur Django 5.1, lorsque nous appelons `send_receipt_email.delay(payment.id)` juste après `Payment.objects.create(...)` à l’intérieur d’un ViewSet décoré avec `@transaction.atomic`, le worker échoue aléatoirement avec `Payment.DoesNotExist`.',
        codeSnippet: {
          filename: 'settlement_service.py',
          language: 'Python',
          code: `with transaction.atomic():
    payment = Payment.objects.create(**validated_data)
    send_receipt_email.delay(payment.id)  # race condition ici`,
        },
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Il y a 4 h',
        technologies: ['Django', 'Celery', 'PostgreSQL'],
        votes: 34,
        replies: 1,
        views: '540',
        resolved: true,
        following: true,
        acceptedBy: 'Jonas Kabasele',
        repliesList: [
          {
            id: 'rep-dj-1',
            author: CURRENT_USER,
            createdAt: 'Il y a 3 h',
            content:
              'Utilisez `transaction.on_commit(lambda: send_receipt_email.delay(payment.id))` afin de n’enfiler la tâche Celery qu’une fois le COMMIT PostgreSQL validé.',
            codeSnippet: {
              filename: 'fix_on_commit.py',
              language: 'Python',
              code: `with transaction.atomic():
    payment = Payment.objects.create(**validated_data)
    transaction.on_commit(lambda: send_receipt_email.delay(payment.id))`,
            },
            votes: 28,
            isAccepted: true,
            isSolution: true,
          },
        ],
        collaboratorsList: [
          {
            id: 'col-dj-c1',
            developer: SUGGESTED_DEVELOPERS[1],
            role: 'Reproduction & tests staging',
            availability: 'Actif',
          },
        ],
        ecosystemItems: [
          {
            id: 'eco-dj-1',
            kind: 'improvement',
            title: 'Créer un helper dispatch_after_commit partagé pour le collectif',
            description: 'Éviter les oublis de transaction.on_commit dans les serializers DRF.',
            author: SUGGESTED_DEVELOPERS[2],
            createdAt: 'Il y a 2 h',
            severityOrImpact: 'Fiabilité · Django + Celery',
          },
        ],
      },
      {
        id: 'col-dj-qa-2',
        kind: 'question',
        kindLabel: 'Question technique',
        title: 'Filtrer les permissions objet par organisation sans ralentir la pagination DRF ?',
        excerpt:
          'Nous appliquons django-guardian sur 80 000 lignes mais la requête COUNT(*) de PageNumberPagination prend 600 ms.',
        fullBody:
          'Comment combinez-vous les permissions granulaires DRF avec une pagination rapide sur de gros volumes multi-tenant ?',
        author: SUGGESTED_DEVELOPERS[2],
        createdAt: 'Hier',
        technologies: ['Django REST', 'Pagination', 'Sécurité'],
        votes: 19,
        replies: 0,
        views: '220',
        resolved: false,
        following: false,
        repliesList: [],
        collaboratorsList: [],
        ecosystemItems: [],
      },
    ],
    membersList: [
      {
        id: 'cm-4',
        developer: SUGGESTED_DEVELOPERS[1],
        role: 'Créateur',
        joinedAt: 'Avril 2025',
        bio: 'Développeur Full-Stack Django & Next.js à Lubumbashi.',
      },
      {
        id: 'cm-5',
        developer: CURRENT_USER,
        role: 'Administrateur',
        joinedAt: 'Avril 2025',
        bio: 'Mainteneur KongoPay DRF & OpenAPI.',
      },
      {
        id: 'cm-6',
        developer: SUGGESTED_DEVELOPERS[2],
        role: 'Modérateur',
        joinedAt: 'Mai 2025',
        bio: 'Audit de sécurité Django & OAuth2.',
      },
    ],
    resources: [
      {
        id: 'res-dj-1',
        kind: 'Documentation officielle',
        title: 'Django REST Framework — Guide officiel',
        description: 'Serializers, permissions personnalisées, throttling et versioning.',
        url: 'https://www.django-rest-framework.org/',
        authorName: 'Cédric Mwamba',
        createdAt: 'Avril 2025',
      },
      {
        id: 'res-dj-2',
        kind: 'Dépôt GitHub',
        title: 'Starter API Django + OpenAPI + Docker',
        description: 'Modèle de démarrage prêt pour exposer une API documentée sur Sangisa.',
        url: 'https://github.com/cmwamba/drf-sangisa-starter',
        authorName: 'Jonas Kabasele',
        createdAt: 'Septembre 2026',
      },
      {
        id: 'res-dj-3',
        kind: 'Tutoriel',
        title: 'Guide drf-spectacular & OpenAPI 3.1 pour Django REST',
        description: 'Configurer l’export automatique du schéma OpenAPI pour vos endpoints.',
        url: 'https://drf-spectacular.readthedocs.io/',
        authorName: 'Jonas Kabasele',
        createdAt: 'Il y a 2 jours',
      },
    ],
    pendingRequests: [
      {
        id: 'req-1',
        developer: SUGGESTED_DEVELOPERS[0],
        message: 'Je souhaite partager nos connecteurs Django + PostGIS.',
        requestedAt: 'Il y a 2 h',
      },
    ],
  },
  {
    id: 'col-flutter',
    name: 'Flutter Community',
    monogram: 'FL',
    tone: 'blue',
    technology: 'Flutter & Dart',
    category: 'Mobile',
    coverTone: 'blue',
    members: '970 membres',
    membersCount: 970,
    description: 'Applications mobiles multiplateformes, Dart, Riverpod, widgets et intégration d’API REST.',
    createdAt: 'Créé en mai 2025',
    joinMode: 'public',
    visibilityLabel: 'Public',
    accessLabel: 'Ouvert',
    joined: false,
    rules: [
      'Indiquer la version de Flutter et la plateforme cible (Android / iOS).',
      'Partager des captures ou extraits Widget minimaux pour faciliter l’aide.',
    ],
    posts: [
      {
        id: 'cp-5',
        kind: "Retour d'expérience",
        author: SUGGESTED_DEVELOPERS[0],
        createdAt: 'Il y a 5 h',
        title: 'Consommer KongoPay API hors-ligne avec file d’attente locale Drift dans Flutter',
        content:
          'En zones à connectivité instable, nous stockons les intentions de paiement localement puis synchronisons avec clé d’idempotence dès le retour réseau.',
        likes: 39,
        pinned: true,
        comments: [],
      },
    ],
    qaQuestions: [
      {
        id: 'col-fl-qa-1',
        kind: 'question',
        kindLabel: 'Question technique',
        title: 'Rafraîchir un JWT expiré avec Dio QueuedInterceptor sans boucle infinie ?',
        excerpt:
          'Lorsque deux requêtes parallèles reçoivent un 401 simultanément, notre refresh token est consommé deux fois.',
        fullBody:
          'Dans notre app Flutter Riverpod, comment verrouillez-vous l’appel /auth/refresh dans Dio pour que les requêtes en attente reçoivent toutes le nouveau jeton ?',
        author: SUGGESTED_DEVELOPERS[0],
        createdAt: 'Hier',
        technologies: ['Flutter', 'Dio', 'JWT'],
        votes: 22,
        replies: 0,
        views: '410',
        resolved: false,
        following: false,
        repliesList: [],
        collaboratorsList: [],
        ecosystemItems: [],
      },
    ],
    membersList: [
      {
        id: 'cm-7',
        developer: SUGGESTED_DEVELOPERS[0],
        role: 'Créateur',
        joinedAt: 'Mai 2025',
        bio: 'Applications mobiles terrain et cartographie embarquée.',
      },
    ],
    resources: [
      {
        id: 'res-fl-1',
        kind: 'Tutoriel',
        title: 'Architecture Clean avec Riverpod et Dio',
        description: 'Structurer la couche réseau Flutter avec intercepteurs JWT.',
        url: 'https://docs.flutter.dev/',
        authorName: 'Amina Diallo',
        createdAt: 'Août 2026',
      },
    ],
    pendingRequests: [],
  },
  {
    id: 'col-laravel',
    name: 'Laravel Developers',
    monogram: 'LV',
    tone: 'orange',
    technology: 'Laravel & PHP',
    category: 'Frameworks',
    coverTone: 'orange',
    members: '640 membres',
    membersCount: 640,
    description: 'PHP 8.3, développement backend, Eloquent, Livewire, Sanctum et écosystème Laravel.',
    createdAt: 'Créé en juin 2025',
    joinMode: 'invite',
    visibilityLabel: 'Privé',
    accessLabel: 'Sur invitation',
    joined: false,
    invited: true,
    rules: [
      'Espace privé réservé aux membres invités ou cooptés.',
      'Les discussions, Q&R internes et ressources restent confidentielles au collectif.',
    ],
    posts: [
      {
        id: 'cp-6',
        kind: 'Astuce',
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Hier',
        title: 'Limiter les webhooks entrants avec RateLimiter::for dans Laravel 11',
        content:
          'Configuration interne de notre passerelle par IP partenaire et clé API pour protéger les files Horizon en pic de trafic.',
        likes: 22,
        comments: [],
      },
    ],
    qaQuestions: [
      {
        id: 'col-lv-qa-1',
        kind: 'question',
        kindLabel: 'Question technique',
        title: 'Isoler les tenants Eloquent via Global Scopes sans casser les jobs Horizon ?',
        excerpt:
          'Nos jobs asynchrones Laravel Horizon n’ont pas de requête HTTP et perdent le contexte tenant courant.',
        fullBody:
          'Comment propagez-vous proprement le tenant_id dans les jobs dispatchés sur Horizon dans ce collectif privé ?',
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Il y a 1 jour',
        technologies: ['Laravel 11', 'Horizon', 'Multi-tenant'],
        votes: 15,
        replies: 0,
        views: '92',
        resolved: false,
        following: false,
        repliesList: [],
        collaboratorsList: [],
        ecosystemItems: [],
      },
    ],
    membersList: [
      {
        id: 'cm-8',
        developer: SUGGESTED_DEVELOPERS[1],
        role: 'Créateur',
        joinedAt: 'Juin 2025',
        bio: 'Backend PHP/Laravel et passerelles de facturation.',
      },
    ],
    resources: [
      {
        id: 'res-lv-1',
        kind: 'Documentation officielle',
        title: 'Laravel 11 — API Resources & Sanctum',
        description: 'Créer des API REST propres et sécurisées sous Laravel.',
        url: 'https://laravel.com/docs',
        authorName: 'Cédric Mwamba',
        createdAt: 'Juillet 2026',
      },
    ],
    pendingRequests: [],
  },
  {
    id: 'col-postgres',
    name: 'PostgreSQL & PostGIS',
    monogram: 'PG',
    tone: 'slate',
    technology: 'PostgreSQL',
    category: 'Bases de données',
    coverTone: 'slate',
    members: '520 membres',
    membersCount: 520,
    description: 'Modélisation relationnelle, indexation GiST/GIN, réplication et requêtes géospatiales.',
    createdAt: 'Créé en juillet 2025',
    joinMode: 'approval',
    visibilityLabel: 'Public',
    accessLabel: 'Sur approbation',
    joined: false,
    rules: [
      'Joindre le plan EXPLAIN ANALYZE pour toute demande d’optimisation SQL.',
    ],
    posts: [
      {
        id: 'cp-7',
        kind: 'Astuce',
        author: SUGGESTED_DEVELOPERS[0],
        createdAt: 'Il y a 1 jour',
        title: 'Index partiels sur les transactions en attente pour alléger PostgreSQL',
        content:
          "Indexer uniquement WHERE status = 'pending' réduit la taille d'index de 94 % sur les tables financières.",
        likes: 51,
        comments: [],
      },
    ],
    qaQuestions: [
      {
        id: 'col-pg-qa-1',
        kind: 'question',
        kindLabel: 'Question technique',
        title: 'Choisir entre GiST et SP-GiST pour des polygones administratifs PostGIS ?',
        excerpt:
          'Nous indexons 2,4 millions de parcelles cadastrales avec des requêtes ST_Contains fréquentes.',
        fullBody:
          'Quel type d’index offre le meilleur compromis taille / latence sous PostgreSQL 16 ?',
        author: SUGGESTED_DEVELOPERS[0],
        createdAt: 'Il y a 2 jours',
        technologies: ['PostgreSQL', 'PostGIS', 'SQL'],
        votes: 24,
        replies: 0,
        views: '180',
        resolved: false,
        following: false,
        repliesList: [],
        collaboratorsList: [],
        ecosystemItems: [],
      },
    ],
    membersList: [
      {
        id: 'cm-9',
        developer: SUGGESTED_DEVELOPERS[0],
        role: 'Créateur',
        joinedAt: 'Juillet 2025',
        bio: 'PostGIS & bases haute disponibilité.',
      },
    ],
    resources: [
      {
        id: 'res-pg-1',
        kind: 'Exemple de projet',
        title: 'Modèle de schéma multi-tenant PostgreSQL RLS',
        description: 'Isolation des données par Row-Level Security.',
        url: 'https://www.postgresql.org/docs/',
        authorName: 'Amina Diallo',
        createdAt: 'Septembre 2026',
      },
    ],
    pendingRequests: [],
  },
  {
    id: 'col-devops',
    name: 'Docker & Kubernetes',
    monogram: 'DK',
    tone: 'blue',
    technology: 'Docker · K8s',
    category: 'DevOps',
    coverTone: 'blue',
    members: '740 membres',
    membersCount: 740,
    description: 'Conteneurisation, CI/CD, Linux, déploiement VPS et observabilité des API.',
    createdAt: 'Créé en août 2025',
    joinMode: 'public',
    visibilityLabel: 'Public',
    accessLabel: 'Ouvert',
    joined: false,
    rules: [
      'Partager des Dockerfiles multi-stage reproductibles et sécurisés.',
    ],
    posts: [],
    qaQuestions: [],
    membersList: [
      {
        id: 'cm-10',
        developer: SUGGESTED_DEVELOPERS[2],
        role: 'Créateur',
        joinedAt: 'Août 2025',
        bio: 'Infrastructure cloud, CI/CD et sécurité conteneurs.',
      },
    ],
    resources: [
      {
        id: 'res-do-1',
        kind: 'Guide communautaire',
        title: 'Déployer Django + Next.js derrière Traefik avec TLS automatique',
        description: 'Guide complet Docker Compose pour VPS.',
        url: 'https://docs.docker.com/',
        authorName: 'Nadia Benali',
        createdAt: 'Octobre 2026',
      },
    ],
    pendingRequests: [],
  },
  {
    id: 'col-ai',
    name: 'IA Appliquée & NLP',
    monogram: 'IA',
    tone: 'orange',
    technology: 'PyTorch · NLP',
    category: 'Intelligence artificielle',
    coverTone: 'orange',
    members: '890 membres',
    membersCount: 890,
    description: 'Machine Learning, OCR multilingue, modèles de langage et évaluation de pipelines.',
    createdAt: 'Créé en septembre 2025',
    joinMode: 'public',
    visibilityLabel: 'Public',
    accessLabel: 'Ouvert',
    joined: false,
    rules: [
      'Citer les jeux de données et métriques d’évaluation utilisés.',
    ],
    posts: [],
    qaQuestions: [],
    membersList: [
      {
        id: 'cm-11',
        developer: CURRENT_USER,
        role: 'Administrateur',
        joinedAt: 'Septembre 2025',
        bio: 'Intégration d’API IA et OCR.',
      },
    ],
    resources: [],
    pendingRequests: [],
  },
  {
    id: 'col-security',
    name: 'Réseaux & Cybersécurité',
    monogram: 'RS',
    tone: 'slate',
    technology: 'MikroTik · OAuth2',
    category: 'Réseaux',
    coverTone: 'slate',
    members: '460 membres',
    membersCount: 460,
    description: 'Administration Cisco/MikroTik, pare-feu, VPN WireGuard et sécurité des API.',
    createdAt: 'Créé en octobre 2025',
    joinMode: 'approval',
    visibilityLabel: 'Public',
    accessLabel: 'Sur approbation',
    joined: false,
    rules: [
      'Aucune diffusion de vulnérabilités non corrigées sur des systèmes tiers.',
    ],
    posts: [],
    qaQuestions: [],
    membersList: [
      {
        id: 'cm-12',
        developer: SUGGESTED_DEVELOPERS[2],
        role: 'Créateur',
        joinedAt: 'Octobre 2025',
        bio: 'Lead Security & Audit OWASP.',
      },
    ],
    resources: [],
    pendingRequests: [],
  },
  {
    id: 'col-arch',
    name: 'Clean Architecture & API',
    monogram: 'CA',
    tone: 'emerald',
    technology: 'DDD · Microservices',
    category: 'Architecture',
    coverTone: 'emerald',
    members: '610 membres',
    membersCount: 610,
    description: 'Domain-Driven Design, architecture hexagonale, découplage et contrats OpenAPI.',
    createdAt: 'Créé en novembre 2025',
    joinMode: 'public',
    visibilityLabel: 'Public',
    accessLabel: 'Ouvert',
    joined: true,
    rules: [
      'Argumenter les compromis architecturaux avec des cas d’usage concrets.',
    ],
    posts: [
      {
        id: 'cp-arch-1',
        kind: 'Veille',
        author: CURRENT_USER,
        createdAt: 'Il y a 2 jours',
        title: 'Contrats OpenAPI 3.1 et JSON Schema Draft 2020-12 en architecture hexagonale',
        content:
          'Discussion interne sur la génération automatique des DTOs TypeScript et Python à partir d’un unique contrat OpenAPI.',
        likes: 19,
        comments: [],
      },
    ],
    qaQuestions: [],
    membersList: [
      {
        id: 'cm-13',
        developer: CURRENT_USER,
        role: 'Créateur',
        joinedAt: 'Novembre 2025',
        bio: 'Architecture modulaire et systèmes de paiement.',
      },
    ],
    resources: [],
    pendingRequests: [],
  },
  {
    id: 'col-design',
    name: 'Design Systems & Figma',
    monogram: 'DS',
    tone: 'orange',
    technology: 'UI/UX · Figma',
    category: 'Design',
    coverTone: 'orange',
    members: '530 membres',
    membersCount: 530,
    description: 'Design tokens, accessibilité WCAG, prototypage Figma et composants Tailwind CSS.',
    createdAt: 'Créé en janvier 2026',
    joinMode: 'public',
    visibilityLabel: 'Public',
    accessLabel: 'Ouvert',
    joined: false,
    rules: [
      'Partager des maquettes accessibles et documentées pour l’intégration développeur.',
    ],
    posts: [],
    qaQuestions: [],
    membersList: [
      {
        id: 'cm-14',
        developer: SUGGESTED_DEVELOPERS[1],
        role: 'Modérateur',
        joinedAt: 'Janvier 2026',
        bio: 'Design Systems Tailwind & Next.js.',
      },
    ],
    resources: [],
    pendingRequests: [],
  },
];

export const COMMUNITY_DISCUSSIONS: DiscussionItem[] = [
  {
    id: 'disc-1',
    kind: 'question',
    kindLabel: 'Question technique',
    title: 'Comment structurer le versioning URL (/v1 vs header Accept) dans Django REST Framework ?',
    excerpt:
      'Nous maintenons trois versions actives de notre API de paiement et hésitons entre URLPathVersioning et AcceptHeaderVersioning pour la compatibilité OpenAPI 3.1.',
    fullBody:
      "Sur notre API KongoPay exposée sur Sangisa, plusieurs clients utilisent encore la v1 pendant que nous déployons la v2.4. Avec drf-spectacular, @aminadiallo nous a conseillé de séparer les schémas par préfixe d'URL, mais cela duplique nos routes. Quelle approche garde la meilleure lisibilité pour les développeurs externes ?",
    codeSnippet: {
      filename: 'settings.py',
      language: 'Python',
      code: `REST_FRAMEWORK = {
    "DEFAULT_VERSIONING_CLASS": "rest_framework.versioning.URLPathVersioning",
    "DEFAULT_VERSION": "v2",
    "ALLOWED_VERSIONS": ["v1", "v2"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
}`,
    },
    author: CURRENT_USER,
    createdAt: 'Il y a 3 h',
    technologies: ['Django REST', 'OpenAPI', 'Python'],
    votes: 38,
    replies: 2,
    views: '1,2k',
    resolved: true,
    following: true,
    acceptedBy: 'Nadia Benali',
    repliesList: [
      {
        id: 'rep-101',
        author: SUGGESTED_DEVELOPERS[2],
        createdAt: 'Il y a 2 h',
        content:
          "Pour une API publique découverte par des développeurs tiers, privilégiez URLPathVersioning (/v1, /v2). C'est immédiatement visible dans les logs et les exemples cURL. Vous pouvez filtrer les endpoints par version via un Preprocessing Hook dans drf-spectacular sans dupliquer vos ViewSets.",
        codeSnippet: {
          filename: 'openapi_hooks.py',
          language: 'Python',
          code: `def filter_v2_endpoints(endpoints):
    return [
        (path, path_regex, method, callback)
        for path, path_regex, method, callback in endpoints
        if path.startswith("/v2/")
    ]`,
        },
        votes: 24,
        isAccepted: true,
        isSolution: true,
      },
      {
        id: 'rep-102',
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Il y a 1 h',
        content:
          'Je confirme le point de @nbenali ! Sur Scolarité Core API, nous exposons deux URLs OpenAPI distinctes (/schema/v1/ et /schema/v2/) pour que la documentation sur Sangisa reste ultra claire.',
        votes: 11,
        isAccepted: false,
        isSolution: false,
      },
    ],
    collaboratorsList: [
      {
        id: 'collab-1',
        developer: SUGGESTED_DEVELOPERS[2],
        role: 'Revue sécurité & schémas OpenAPI 3.1',
        availability: 'Disponible cette semaine',
      },
      {
        id: 'collab-2',
        developer: SUGGESTED_DEVELOPERS[1],
        role: 'Tests de rétrocompatibilité DRF',
        availability: 'Ouvert aux PR',
      },
    ],
    ecosystemItems: [
      {
        id: 'eco-1',
        kind: 'improvement',
        title: 'Générer un changelog automatique entre deux versions OpenAPI',
        description:
          'Comparer les fichiers openapi.yaml de la v1 et v2 afin de notifier automatiquement les abonnés des champs dépréciés.',
        author: SUGGESTED_DEVELOPERS[0],
        createdAt: 'Il y a 1 h',
        severityOrImpact: 'Impact élevé · Documentation',
      },
      {
        id: 'eco-2',
        kind: 'bug',
        title: 'Collision de operationId dans drf-spectacular avec URLPathVersioning',
        description:
          'Lorsque deux routes /v1/payments et /v2/payments partagent le même ViewSet sans prefixe de basename, le générateur OpenAPI émet un avertissement.',
        author: CURRENT_USER,
        createdAt: 'Il y a 45 min',
        severityOrImpact: 'Bug mineur · Schéma YAML',
      },
    ],
  },
  {
    id: 'disc-2',
    kind: 'bug',
    kindLabel: 'Signalement de bug',
    title: 'Validation stricte des webhooks entrants Mobile Money sans bloquer les workers Celery',
    excerpt:
      'Retour d’expérience sur un timeout intermittent lors de la vérification HMAC-SHA256 et recherche d’une correction asynchrone fiable.',
    fullBody:
      "Lors des pics de trafic Mobile Money, nos workers Django mettent parfois plus de 4 secondes à répondre au webhook partenaire parce que la validation du payload et l'écriture PostgreSQL sont synchrones. @jonaskab a reproduit le bug en staging.",
    codeSnippet: {
      filename: 'webhook_view.py',
      language: 'Python',
      code: `@api_view(["POST"])
def mobile_money_webhook(request):
    signature = request.headers.get("X-KongoPay-Signature", "")
    if not verify_hmac(request.body, signature):
        return Response({"detail": "Invalid signature"}, status=401)
    process_settlement_event.delay(request.data)
    return Response({"received": True}, status=202)`,
    },
    author: SUGGESTED_DEVELOPERS[1],
    createdAt: 'Il y a 6 h',
    technologies: ['Celery', 'Redis', 'Django REST'],
    votes: 29,
    replies: 1,
    views: '840',
    resolved: true,
    following: false,
    acceptedBy: 'Jonas Kabasele',
    repliesList: [
      {
        id: 'rep-201',
        author: CURRENT_USER,
        createdAt: 'Il y a 4 h',
        content:
          "Vérifiez uniquement la signature HMAC en mémoire dans la vue DRF, puis déléguez immédiatement l'insertion et la mise à jour d'état au worker Celery. Pensez à passer le payload brut ou un event_id unique pour garder l'idempotence.",
        votes: 19,
        isAccepted: true,
        isSolution: true,
      },
    ],
    collaboratorsList: [
      {
        id: 'collab-3',
        developer: CURRENT_USER,
        role: 'Architecture Celery & Idempotence',
        availability: 'Disponible pour pair-programming',
      },
    ],
    ecosystemItems: [
      {
        id: 'eco-3',
        kind: 'bug',
        title: 'Double traitement possible si Redis redémarre pendant un retry',
        description:
          'Ajouter une contrainte UNIQUE sur transaction_reference côté PostgreSQL en complément du verrou Redis.',
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Il y a 3 h',
        severityOrImpact: 'Priorité haute · Fiabilité',
      },
    ],
  },
  {
    id: 'disc-3',
    kind: 'collaboration',
    kindLabel: 'Recherche de collaborateurs',
    title: 'Optimiser les requêtes géospatiales PostGIS pour AfriGeo Geocoder (appel à contributeurs)',
    excerpt:
      'Nos index GiST ralentissent lors de jointures avec les filtres par catégorie. Nous cherchons 2 développeurs PostgreSQL/FastAPI pour benchmarker la v1.9.',
    fullBody:
      "Nous ouvrons le chantier d'optimisation de l'API publique AfriGeo Geocoder. L'objectif est de descendre sous 30 ms sur les requêtes de proximité dans un rayon de 5 km avec filtres multi-critères. Si vous maîtrisez PostGIS ou les index partiels PostgreSQL, rejoignez l'espace collaborateurs !",
    codeSnippet: {
      filename: 'proximity_query.sql',
      language: 'SQL',
      code: `SELECT id, name, ST_Distance(geom, ST_MakePoint($1, $2)::geography) AS dist_m
FROM geo_places
WHERE category = $3
  AND ST_DWithin(geom, ST_MakePoint($1, $2)::geography, 5000)
ORDER BY dist_m ASC
LIMIT 20;`,
    },
    author: SUGGESTED_DEVELOPERS[0],
    createdAt: 'Hier',
    technologies: ['PostgreSQL', 'PostGIS', 'FastAPI'],
    votes: 21,
    replies: 1,
    views: '615',
    resolved: false,
    following: true,
    repliesList: [
      {
        id: 'rep-301',
        author: SUGGESTED_DEVELOPERS[2],
        createdAt: 'Hier à 20:15',
        content:
          '@aminadiallo Avez-vous testé un index composite GIST avec btree_gist sur (category, geom) ? Cela évite un Bitmap Heap Scan coûteux sur les grandes tables.',
        votes: 14,
        isAccepted: false,
        isSolution: true,
      },
    ],
    collaboratorsList: [
      {
        id: 'collab-4',
        developer: SUGGESTED_DEVELOPERS[0],
        role: 'Mainteneuse AfriGeo & jeu de données Dakar',
        availability: 'Porteuse du sujet',
      },
    ],
    ecosystemItems: [
      {
        id: 'eco-4',
        kind: 'improvement',
        title: 'Ajouter un benchmark k6 automatisé dans le dépôt public',
        description:
          'Mesurer le P95 avant/après chaque migration d’index PostGIS.',
        author: SUGGESTED_DEVELOPERS[0],
        createdAt: 'Hier',
        severityOrImpact: 'Amélioration · Performance',
      },
    ],
  },
  {
    id: 'disc-4',
    kind: 'improvement',
    kindLabel: 'Proposition d’amélioration',
    title: 'Générer un client TypeScript typé automatiquement depuis une fiche OpenAPI Sangisa',
    excerpt:
      'Comparatif entre openapi-typescript et orval dans un monorepo Next.js App Router, et proposition d’export direct sur les fiches API.',
    fullBody:
      "Chaque fiche API sur Sangisa dispose déjà du lien vers sa documentation OpenAPI. Je propose d'offrir aux développeurs un snippet prêt à l'emploi avec openapi-fetch afin d'intégrer n'importe quelle API communautaire en 30 secondes dans Next.js avec autocomplétion stricte.",
    author: SUGGESTED_DEVELOPERS[2],
    createdAt: 'Il y a 2 jours',
    technologies: ['TypeScript', 'Next.js', 'OpenAPI'],
    votes: 45,
    replies: 1,
    views: '2,3k',
    resolved: true,
    following: false,
    acceptedBy: 'Cédric Mwamba',
    repliesList: [
      {
        id: 'rep-401',
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Il y a 1 jour',
        content:
          "Adopté sur Kelasi ! Le combo openapi-typescript + openapi-fetch pèse moins de 6 ko et élimine 100 % des erreurs de contrat entre Django REST et Next.js.",
        votes: 22,
        isAccepted: true,
        isSolution: true,
      },
    ],
    collaboratorsList: [
      {
        id: 'collab-5',
        developer: SUGGESTED_DEVELOPERS[2],
        role: 'Spécification SDK TypeScript',
        availability: 'Disponible',
      },
    ],
    ecosystemItems: [
      {
        id: 'eco-5',
        kind: 'improvement',
        title: 'Bouton « Copier le client TypeScript » sur chaque fiche API',
        description:
          'Générer la commande npx openapi-typescript pré-remplie avec l’URL du schéma de la fiche.',
        author: SUGGESTED_DEVELOPERS[2],
        createdAt: 'Il y a 2 jours',
        severityOrImpact: 'DX · Expérience développeur',
      },
    ],
  },
];

export const DEVELOPER_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    name: 'Kelasi — Gestion Scolaire Intégrée',
    author: SUGGESTED_DEVELOPERS[1],
    status: 'En cours',
    category: 'Éducation',
    description:
      'Plateforme web complète pour la gestion des inscriptions, bulletins PDF et suivi des frais scolaires, alimentée par Scolarité Core API et KongoPay Mobile Money.',
    technologies: ['Next.js', 'Django REST', 'PostgreSQL', 'Tailwind CSS'],
    linkedApi: {
      name: 'Scolarité Core API',
      slug: 'ecole-core-api',
    },
    linkedApis: [
      {
        name: 'Scolarité Core API',
        slug: 'ecole-core-api',
        protocol: 'REST',
        version: 'v1.5.0',
      },
      {
        name: 'KongoPay Mobile Money',
        slug: 'kongo-pay-api',
        protocol: 'REST',
        version: 'v2.4.0',
      },
    ],
    githubUrl: 'https://github.com/cmwamba/kelasi-platform',
    demoUrl: 'https://kelasi-demo.example.cd',
    stars: 164,
    following: true,
    updatedAt: 'Mis à jour il y a 2 h',
    previewTone: 'blue',
    screenshots: [
      {
        id: 'sc-1',
        title: 'Tableau de bord des frais scolaires',
        caption: 'Suivi temps réel des paiements par classe et relances SMS automatisées.',
        screenType: 'dashboard',
      },
      {
        id: 'sc-2',
        title: 'Flux d’encaissement Mobile Money',
        caption: 'Réconciliation automatique entre Scolarité Core API et KongoPay.',
        screenType: 'api-flow',
      },
    ],
    testLinks: [
      {
        id: 'tl-1',
        label: 'Environnement Staging (École pilote)',
        environment: 'Staging / Sandbox',
        url: 'https://staging.kelasi-demo.example.cd',
        notes: 'Compte test directeur : demo@kelasi.cd (données fictives réinitialisées chaque nuit)',
      },
      {
        id: 'tl-2',
        label: 'Démonstration publique',
        environment: 'Production / Démo',
        url: 'https://kelasi-demo.example.cd',
        notes: 'Aperçu lecture seule des bulletins et reçus PDF',
      },
    ],
    publications: [
      {
        id: 'pp-1',
        kind: 'Évolution',
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Il y a 2 h',
        versionTag: 'v1.4.0-rc2',
        title: 'Génération asynchrone des bulletins trimestriels par lots avec Celery',
        content:
          'Nous avons migré l’export PDF de 800 élèves vers une file Celery dédiée. Le temps de réponse de l’interface passe de 14 s à 180 ms avec barre de progression en direct.',
        likes: 28,
        comments: [
          {
            id: 'ppc-1',
            author: CURRENT_USER,
            createdAt: 'Il y a 1 h',
            content:
              'Très propre ! N’oublie pas de limiter le concurrency WeasyPrint pour ne pas saturer la RAM du VPS.',
          },
        ],
      },
      {
        id: 'pp-2',
        kind: 'Problème rencontré',
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Hier',
        resolved: false,
        title: 'Décalage de fuseau horaire UTC+2 sur les reçus Mobile Money générés la nuit',
        content:
          'Lorsqu’un parent paie après 22h00 à Lubumbashi, le webhook KongoPay arrive en UTC et affiche le jour suivant sur le reçu PDF. Nous préparons un correctif avec ZoneInfo("Africa/Lubumbashi").',
        codeSnippet: {
          filename: 'receipt_formatter.py',
          language: 'Python',
          code: `paid_local = payment.settled_at.astimezone(ZoneInfo("Africa/Lubumbashi"))
context["payment_date"] = paid_local.strftime("%d/%m/%Y %H:%M")`,
        },
        likes: 15,
        comments: [
          {
            id: 'ppc-2',
            author: SUGGESTED_DEVELOPERS[2],
            createdAt: 'Il y a 18 h',
            content:
              'Pensez à stocker l’offset de l’établissement sur le modèle School pour gérer Kinshasa (UTC+1) et Lubumbashi (UTC+2) simultanément.',
          },
        ],
      },
      {
        id: 'pp-3',
        kind: 'Lien de test',
        author: SUGGESTED_DEVELOPERS[1],
        createdAt: 'Il y a 3 jours',
        testUrl: 'https://staging.kelasi-demo.example.cd/tester-paiement',
        title: 'Bac à sable ouvert : testez le parcours d’inscription + paiement fictif',
        content:
          'Vous pouvez tester la nouvelle interface d’inscription élève connectée à l’API KongoPay Sandbox. Les retours UX sur mobile sont les bienvenus !',
        likes: 19,
        comments: [],
      },
    ],
    testers: [
      {
        id: 'pt-1',
        developer: CURRENT_USER,
        role: 'Validation webhooks KongoPay',
        environment: 'Staging / Sandbox',
      },
      {
        id: 'pt-2',
        developer: SUGGESTED_DEVELOPERS[2],
        role: 'Revue sécurité multi-tenant',
        environment: 'Staging / Sandbox',
      },
    ],
  },
  {
    id: 'proj-2',
    name: 'KongoCheckout — SDK Paiement React & Node',
    author: CURRENT_USER,
    status: 'Terminé',
    category: 'Paiement',
    description:
      'Bibliothèque open-source facilitant l’intégration des paiements Mobile Money dans les applications e-commerce grâce aux endpoints KongoPay.',
    technologies: ['TypeScript', 'React', 'OpenAPI', 'Vitest'],
    linkedApi: {
      name: 'KongoPay Mobile Money',
      slug: 'kongo-pay-api',
    },
    linkedApis: [
      {
        name: 'KongoPay Mobile Money',
        slug: 'kongo-pay-api',
        protocol: 'REST',
        version: 'v2.4.0',
      },
    ],
    githubUrl: 'https://github.com/jonaskab/kongocheckout',
    demoUrl: 'https://checkout.kongopay.dev',
    stars: 238,
    following: true,
    updatedAt: 'Mis à jour aujourd’hui',
    previewTone: 'orange',
    screenshots: [
      {
        id: 'sc-3',
        title: 'Widget de paiement Mobile Money',
        caption: 'Composant React accessible avec sélection M-Pesa, Airtel Money et Orange Money.',
        screenType: 'dashboard',
      },
    ],
    testLinks: [
      {
        id: 'tl-3',
        label: 'Playground interactif SDK',
        environment: 'Production / Démo',
        url: 'https://checkout.kongopay.dev',
        notes: 'Testez les numéros sandbox +243 81 000 0001 (succès) et 0002 (échec)',
      },
      {
        id: 'tl-4',
        label: 'Package npm @kivutech/kongo-checkout@2.1.0-beta',
        environment: 'Binaire / Package',
        url: 'https://www.npmjs.com/package/kongo-checkout',
        notes: 'Version ESM + types TypeScript stricts',
      },
    ],
    publications: [
      {
        id: 'pp-4',
        kind: 'Évolution',
        author: CURRENT_USER,
        createdAt: "Aujourd'hui",
        versionTag: 'v2.1.0',
        title: 'Support natif de Next.js Server Actions et clé d’idempotence automatique',
        content:
          'Le hook useKongoCheckout génère désormais un UUIDv4 persistant par panier afin d’éviter toute double facturation lors d’un rechargement réseau.',
        likes: 41,
        comments: [],
      },
      {
        id: 'pp-5',
        kind: 'Problème rencontré',
        author: CURRENT_USER,
        createdAt: 'Il y a 4 jours',
        resolved: true,
        title: 'Résolu : erreur CORS en mode strict lors de l’envoi du header X-Idempotency-Key',
        content:
          'Certains navigateurs Safari bloquaient le preflight OPTIONS. Résolu en exposant explicitement X-Idempotency-Key dans Access-Control-Allow-Headers côté KongoPay v2.4.0.',
        likes: 23,
        comments: [],
      },
    ],
    testers: [
      {
        id: 'pt-3',
        developer: SUGGESTED_DEVELOPERS[0],
        role: 'Tests sur connexion mobile 3G',
        environment: 'Production / Démo',
      },
    ],
  },
  {
    id: 'proj-3',
    name: 'DakarTransit OpenMap',
    author: SUGGESTED_DEVELOPERS[0],
    status: 'Terminé',
    category: 'Mobilité & Cartographie',
    description:
      'Carte interactive des itinéraires de transport en commun et calculateur d’arrêts les plus proches basé sur des données communautaires.',
    technologies: ['Next.js', 'PostGIS', 'FastAPI', 'MapLibre'],
    linkedApi: {
      name: 'AfriGeo Geocoder',
      slug: 'dakar-geo-routing',
    },
    linkedApis: [
      {
        name: 'AfriGeo Geocoder',
        slug: 'dakar-geo-routing',
        protocol: 'REST',
        version: 'v1.8.2',
      },
    ],
    githubUrl: 'https://github.com/aminadiallo/dakartransit',
    demoUrl: 'https://transit.afrigeo.io',
    stars: 192,
    following: false,
    updatedAt: 'Mis à jour il y a 5 jours',
    previewTone: 'emerald',
    screenshots: [
      {
        id: 'sc-4',
        title: 'Carte vectorielle MapLibre & arrêts',
        caption: 'Calcul d’itinéraires piéton + bus en moins de 45 ms via AfriGeo.',
        screenType: 'mobile',
      },
    ],
    testLinks: [
      {
        id: 'tl-5',
        label: 'Carte publique DakarTransit',
        environment: 'Production / Démo',
        url: 'https://transit.afrigeo.io',
        notes: 'Inclut 42 lignes de bus et arrêts géocodés',
      },
    ],
    publications: [
      {
        id: 'pp-6',
        kind: 'Décision technique',
        author: SUGGESTED_DEVELOPERS[0],
        createdAt: 'Il y a 5 jours',
        title: 'Passage de Leaflet à MapLibre GL pour supporter 12 000 arrêts sans lag mobile',
        content:
          'Le rendu WebGL des tuiles vectorielles réduit la consommation mémoire de 65 % sur les smartphones Android d’entrée de gamme.',
        likes: 34,
        comments: [],
      },
    ],
    testers: [],
  },
  {
    id: 'proj-4',
    name: 'OpenAPI Guard CLI',
    author: SUGGESTED_DEVELOPERS[2],
    status: 'En cours',
    category: 'Sécurité & DevTools',
    description:
      'Outil en ligne de commande pour vérifier la conformité OWASP API Top 10 des schémas OpenAPI 3.0/3.1 avant leur publication.',
    technologies: ['Go', 'OpenAPI 3.1', 'Docker'],
    linkedApi: {
      name: 'MaghrebSec OIDC Vault',
      slug: 'shield-oidc-vault',
    },
    linkedApis: [
      {
        name: 'MaghrebSec OIDC Vault',
        slug: 'shield-oidc-vault',
        protocol: 'REST',
        version: 'v2.1.0',
      },
    ],
    githubUrl: 'https://github.com/nbenali/openapi-guard',
    demoUrl: 'https://guard.maghrebsec.net',
    stars: 315,
    following: false,
    updatedAt: 'Mis à jour hier',
    previewTone: 'slate',
    screenshots: [
      {
        id: 'sc-5',
        title: 'Sortie CLI audit OWASP API',
        caption: 'Rapport JSON/SARIF intégrable dans GitHub Actions et GitLab CI.',
        screenType: 'cli',
      },
    ],
    testLinks: [
      {
        id: 'tl-6',
        label: 'Image Docker de test (v0.8.3-rc)',
        environment: 'Binaire / Package',
        url: 'https://ghcr.io/nbenali/openapi-guard',
        notes: 'Commande : docker run --rm ghcr.io/nbenali/openapi-guard scan openapi.yaml',
      },
    ],
    publications: [
      {
        id: 'pp-7',
        kind: 'Appel à testeurs',
        author: SUGGESTED_DEVELOPERS[2],
        createdAt: 'Hier',
        testUrl: 'https://guard.maghrebsec.net/playground',
        title: 'Besoin de schémas OpenAPI 3.1 réels générés par drf-spectacular pour tester nos règles',
        content:
          'Nous validons la règle BOLA/IDOR sur les endpoints imbriqués. Collez un extrait anonymisé ou testez via le playground web.',
        likes: 26,
        comments: [],
      },
    ],
    testers: [
      {
        id: 'pt-4',
        developer: CURRENT_USER,
        role: 'Jeu de tests schéma KongoPay OpenAPI 3.1',
        environment: 'Binaire / Package',
      },
    ],
  },
];

export const NOTIFICATIONS_LIST: NotificationItem[] = [
  {
    id: 'notif-1',
    group: "Aujourd'hui",
    kind: 'api_version',
    actorName: 'KongoPay Mobile Money',
    actorInitials: 'KP',
    actorTone: 'blue',
    message: 'Nouvelle version v2.4.0 publiée pour une API que vous suivez — support OpenAPI 3.1 ajouté.',
    targetTitle: 'Consulter la fiche API',
    targetHref: '/apis/kongo-pay-api',
    timeAgo: 'Il y a 18 min',
    unread: true,
  },
  {
    id: 'notif-2',
    group: "Aujourd'hui",
    kind: 'discussion',
    actorName: 'Nadia Benali',
    actorInitials: 'NB',
    actorTone: 'emerald',
    message: 'a publié une réponse acceptée dans votre discussion sur le versioning Django REST.',
    targetTitle: 'Voir la discussion',
    targetHref: '/community',
    timeAgo: 'Il y a 1 h',
    unread: true,
  },
  {
    id: 'notif-3',
    group: "Aujourd'hui",
    kind: 'follower',
    actorName: 'Amina Diallo',
    actorInitials: 'AD',
    actorTone: 'orange',
    message: 's’est abonnée à votre profil développeur et suit désormais vos API exposées.',
    targetTitle: 'Voir le profil',
    targetHref: '/profile',
    timeAgo: 'Il y a 3 h',
    unread: true,
  },
  {
    id: 'notif-4',
    group: "Aujourd'hui",
    kind: 'comment',
    actorName: 'Cédric Mwamba',
    actorInitials: 'CM',
    actorTone: 'slate',
    message: 'a commenté votre publication sur KongoPay v2.4.0 : « L’idempotence sur Airtel Money fonctionne parfaitement ! »',
    targetTitle: 'Voir la publication',
    targetHref: '/home',
    timeAgo: 'Il y a 4 h',
    unread: false,
  },
  {
    id: 'notif-5',
    group: 'Cette semaine',
    kind: 'mention',
    actorName: 'Sauti Cloud',
    actorInitials: 'SC',
    actorTone: 'amber',
    message: 'vous a mentionné (@jonaskab) dans un fil technique sur les webhooks transactionnels.',
    targetTitle: 'Voir la mention',
    targetHref: '/community',
    timeAgo: 'Hier',
    unread: false,
  },
  {
    id: 'notif-6',
    group: 'Cette semaine',
    kind: 'reaction',
    actorName: '14 développeurs',
    actorInitials: '+14',
    actorTone: 'indigo',
    message: 'ont réagi positivement à votre extrait de code Django REST IdempotencyMixin.',
    targetTitle: 'Voir le fil',
    targetHref: '/home',
    timeAgo: 'Il y a 3 jours',
    unread: false,
  },
];
