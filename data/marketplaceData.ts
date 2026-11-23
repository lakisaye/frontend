// Données fictives centralisées pour le module API Marketplace de Sangisa

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type ApiProtocol = 'REST' | 'GraphQL' | 'SOAP';
export type ApiPricingModel = 'Free' | 'Freemium' | 'Paid';
export type ApiVisibility = 'Public' | 'Private';
export type ApiStatus = 'Active' | 'Draft' | 'Archived';
export type AuthScheme = 'API Key' | 'Bearer JWT' | 'OAuth 2.0' | 'HMAC' | 'Basic / mTLS' | 'None';

export type MarketplaceCategory =
  | 'Artificial Intelligence'
  | 'Payment & Finance'
  | 'Communication'
  | 'Geolocation & Maps'
  | 'Data & Analytics'
  | 'Authentication'
  | 'E-commerce'
  | 'Education'
  | 'Healthcare'
  | 'Developer Tools'
  | 'Social Media'
  | 'Cloud & Infrastructure';

export interface MarketplaceCategoryMeta {
  id: string;
  name: MarketplaceCategory;
  shortDesc: string;
  accent: 'blue' | 'emerald' | 'orange' | 'indigo' | 'slate' | 'rose';
}

export interface ApiProvider {
  id: string;
  name: string;
  handle: string;
  monogram: string;
  tone: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'rose';
  verified: boolean;
  tagline: string;
  description: string;
  website: string;
  location: string;
  joinedAt: string;
  followersCount: number;
  primaryCategory: MarketplaceCategory;
  slaTier: string;
}

export interface ApiEndpointParam {
  name: string;
  in: 'path' | 'query' | 'header';
  type: string;
  required: boolean;
  description: string;
  example: string;
}

export interface ApiStatusCode {
  code: number;
  label: string;
  description: string;
}

export interface ApiEndpointSpec {
  id: string;
  method: HttpMethod;
  path: string;
  summary: string;
  description: string;
  authRequired: boolean;
  parameters: ApiEndpointParam[];
  headers: { key: string; value: string; required: boolean }[];
  requestBodySchema?: string;
  requestExample?: string;
  responseExample: string;
  statusCodes: ApiStatusCode[];
}

export interface ApiPlanTier {
  id: string;
  name: 'Free' | 'Starter' | 'Pro' | 'Enterprise';
  audience: string;
  monthlyPrice: string;
  annualPrice: string;
  quota: string;
  rateLimit: string;
  sla: string;
  support: string;
  features: string[];
  highlighted?: boolean;
}

export interface ApiReview {
  id: string;
  authorName: string;
  authorHandle: string;
  authorInitials: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  helpfulCount: number;
  versionTested: string;
}

export interface ApiDiscussionReply {
  id: string;
  authorName: string;
  authorHandle: string;
  authorInitials: string;
  content: string;
  createdAt: string;
  isProvider?: boolean;
}

export interface ApiDiscussion {
  id: string;
  authorName: string;
  authorHandle: string;
  authorInitials: string;
  topic: 'Intégration' | 'Authentification' | 'Performance' | 'Suggestion';
  title: string;
  content: string;
  createdAt: string;
  replies: ApiDiscussionReply[];
}

export interface ApiChangelogEntry {
  version: string;
  date: string;
  summary: string;
  features: string[];
  fixes: string[];
  breaking: string[];
}

export interface ApiAuthorizedUser {
  id: string;
  handle: string;
  email: string;
  role: 'Lecture' | 'Test' | 'Admin';
  addedAt: string;
}

export interface ApiAnalyticsPoint {
  label: string;
  calls: number;
  errors: number;
  latencyMs: number;
}

export interface MarketplaceApi {
  slug: string;
  name: string;
  monogram: string;
  monogramTone: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'rose';
  shortDescription: string;
  fullDescription: string;
  category: MarketplaceCategory;
  tags: string[];
  providerId: string;
  providerName: string;
  providerHandle: string;
  verified: boolean;
  protocol: ApiProtocol;
  authMethod: AuthScheme;
  pricing: ApiPricingModel;
  visibility: ApiVisibility;
  status: ApiStatus;
  version: string;
  availableVersions: string[];
  publishedAt: string;
  updatedAt: string;
  baseUrl: string;
  officialSite: string;
  dataFormat: 'JSON' | 'XML' | 'GraphQL JSON';
  stack: string;
  supportedLanguages: string[];
  latencyMs: number;
  uptimePercent: number;
  rating: number;
  reviewsCount: number;
  usersCount: number;
  viewsCount: number;
  favoritesCount: number;
  isOwner?: boolean;
  featured?: boolean;
  popular?: boolean;
  trending?: boolean;
  recommended?: boolean;
  featuresList: string[];
  useCases: string[];
  termsSummary: string;
  externalLinks: { label: string; url: string }[];
  endpoints: ApiEndpointSpec[];
  pricingPlans: ApiPlanTier[];
  changelog: ApiChangelogEntry[];
  authorizedUsers?: ApiAuthorizedUser[];
  analyticsSeries: ApiAnalyticsPoint[];
}

export interface ApiCollection {
  id: string;
  name: string;
  description: string;
  accent: 'blue' | 'emerald' | 'orange' | 'indigo';
  apiSlugs: string[];
  updatedAt: string;
}

export interface KeyValuePair {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface SavedPlaygroundRequest {
  id: string;
  name: string;
  apiSlug?: string;
  method: HttpMethod;
  url: string;
  params: KeyValuePair[];
  headers: KeyValuePair[];
  authType: 'none' | 'bearer' | 'apikey' | 'basic';
  authToken: string;
  apiKeyName: string;
  bodyType: 'none' | 'json' | 'form';
  bodyContent: string;
  savedAt: string;
}

export const MARKETPLACE_CATEGORIES: MarketplaceCategoryMeta[] = [
  {
    id: 'ai',
    name: 'Artificial Intelligence',
    shortDesc: 'LLM, vision, OCR & NLP multilingue',
    accent: 'indigo',
  },
  {
    id: 'payment',
    name: 'Payment & Finance',
    shortDesc: 'Mobile Money, cartes, KYC & facturation',
    accent: 'blue',
  },
  {
    id: 'communication',
    name: 'Communication',
    shortDesc: 'SMS, WhatsApp, emails & voix programmable',
    accent: 'orange',
  },
  {
    id: 'geolocation',
    name: 'Geolocation & Maps',
    shortDesc: 'Géocodage, routage & tuiles vectorielles',
    accent: 'emerald',
  },
  {
    id: 'data',
    name: 'Data & Analytics',
    shortDesc: 'Télémétrie, agrégation & séries temporelles',
    accent: 'slate',
  },
  {
    id: 'auth',
    name: 'Authentication',
    shortDesc: 'OAuth 2.0, OIDC, passkeys & RBAC',
    accent: 'blue',
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    shortDesc: 'Catalogues, paniers, stocks & expéditions',
    accent: 'orange',
  },
  {
    id: 'education',
    name: 'Education',
    shortDesc: 'Scolarité, LMS, certifications & examens',
    accent: 'emerald',
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    shortDesc: 'Dossiers FHIR, ordonnances & télémédecine',
    accent: 'rose',
  },
  {
    id: 'devtools',
    name: 'Developer Tools',
    shortDesc: 'Lint OpenAPI, PDF, webhooks & CI helpers',
    accent: 'slate',
  },
  {
    id: 'social',
    name: 'Social Media',
    shortDesc: 'Flux, modération, graphes & notifications',
    accent: 'indigo',
  },
  {
    id: 'cloud',
    name: 'Cloud & Infrastructure',
    shortDesc: 'Stockage S3, DNS, secrets & edge compute',
    accent: 'blue',
  },
];

export const API_PROVIDERS: ApiProvider[] = [
  {
    id: 'prov-kivutech',
    name: 'KivuTech Labs',
    handle: '@kivutech',
    monogram: 'KT',
    tone: 'blue',
    verified: true,
    tagline: 'Infrastructure de paiement Mobile Money & Open Banking en Afrique Centrale',
    description:
      'Collectif d’ingénieurs spécialisés dans l’unification des passerelles Mobile Money, la réconciliation comptable automatisée et la haute disponibilité fintech.',
    website: 'https://kongopay.dev',
    location: 'Kinshasa, RDC',
    joinedAt: '2024-03-12',
    followersCount: 3840,
    primaryCategory: 'Payment & Finance',
    slaTier: '99.95% SLA',
  },
  {
    id: 'prov-dakargeo',
    name: 'DakarGeo Studio',
    handle: '@aminadiallo',
    monogram: 'DG',
    tone: 'emerald',
    verified: true,
    tagline: 'Cartographie urbaine, géocodage adaptatif et routage logistique',
    description:
      'Équipe dirigée par Amina Diallo produisant des API géospatiales PostGIS pensées pour les réseaux de transport, la livraison du dernier kilomètre et la résilience terrain.',
    website: 'https://afrigeo.io',
    location: 'Dakar, Sénégal',
    joinedAt: '2024-01-20',
    followersCount: 4120,
    primaryCategory: 'Geolocation & Maps',
    slaTier: '99.9% SLA',
  },
  {
    id: 'prov-sauti',
    name: 'Sauti Cloud',
    handle: '@sauticloud',
    monogram: 'SC',
    tone: 'orange',
    verified: true,
    tagline: 'Messagerie omnicanale SMS, WhatsApp & notifications transactionnelles',
    description:
      'Passerelle de communication fiable avec routage multi-opérateurs, gestion des accusés de réception et modèles conformes WhatsApp Business.',
    website: 'https://sauticloud.com',
    location: 'Nairobi, Kenya',
    joinedAt: '2024-05-08',
    followersCount: 2690,
    primaryCategory: 'Communication',
    slaTier: '99.9% SLA',
  },
  {
    id: 'prov-maghrebsec',
    name: 'MaghrebSec',
    handle: '@nbenali',
    monogram: 'MS',
    tone: 'slate',
    verified: true,
    tagline: 'Sécurité applicative, identité OIDC et audit OpenAPI 3.1',
    description:
      'Solutions d’authentification zéro-confiance, signature JWT/EdDSA et outillage de conformité OWASP API Top 10 pour équipes backend.',
    website: 'https://maghrebsec.net',
    location: 'Casablanca, Maroc',
    joinedAt: '2023-11-15',
    followersCount: 5180,
    primaryCategory: 'Authentication',
    slaTier: '99.99% SLA',
  },
  {
    id: 'prov-nexusai',
    name: 'NexusAI Studio',
    handle: '@nexusai',
    monogram: 'NA',
    tone: 'indigo',
    verified: true,
    tagline: 'Modèles vocaux, OCR documents officiels et embeddings sémantiques',
    description:
      'API d’intelligence artificielle optimisées pour les documents francophones et multilingues, avec latence réduite et confidentialité stricte des charges utiles.',
    website: 'https://nexusai.africa',
    location: 'Abidjan, Côte d’Ivoire',
    joinedAt: '2024-07-02',
    followersCount: 3340,
    primaryCategory: 'Artificial Intelligence',
    slaTier: '99.9% SLA',
  },
  {
    id: 'prov-kelasi',
    name: 'Lubumbashi OpenStack',
    handle: '@cmwamba',
    monogram: 'LO',
    tone: 'slate',
    verified: false,
    tagline: 'Logiciels ouverts pour l’éducation, l’administration et les PME',
    description:
      'Mainteneurs de Kelasi et Scolarité Core API, facilitant l’interopérabilité des registres académiques, relevés numériques et présences.',
    website: 'https://kelasi.org',
    location: 'Lubumbashi, RDC',
    joinedAt: '2024-06-18',
    followersCount: 1240,
    primaryCategory: 'Education',
    slaTier: '99.5% SLA',
  },
  {
    id: 'prov-medlink',
    name: 'MedLink Health Systems',
    handle: '@medlink',
    monogram: 'ML',
    tone: 'rose',
    verified: true,
    tagline: 'Interopérabilité médicale HL7 FHIR & gestion d’ordonnances sécurisées',
    description:
      'API conformes aux standards médicaux permettant aux cliniques et pharmacies d’échanger des dossiers chiffrés avec consentement patient traçable.',
    website: 'https://medlink-health.dev',
    location: 'Kigali, Rwanda',
    joinedAt: '2024-09-04',
    followersCount: 1890,
    primaryCategory: 'Healthcare',
    slaTier: '99.95% SLA',
  },
  {
    id: 'prov-sahelcloud',
    name: 'SahelCloud Infra',
    handle: '@sahelcloud',
    monogram: 'SH',
    tone: 'blue',
    verified: true,
    tagline: 'Stockage objet Edge, files distribuées et coffres de secrets',
    description:
      'Briques d’infrastructure cloud déployables en un appel API avec réplication régionale, URL signées et observabilité Prometheus native.',
    website: 'https://sahelcloud.io',
    location: 'Lomé, Togo',
    joinedAt: '2024-04-22',
    followersCount: 2210,
    primaryCategory: 'Cloud & Infrastructure',
    slaTier: '99.95% SLA',
  },
  {
    id: 'prov-marcus',
    name: 'Marcus K. (Mon espace)',
    handle: '@marcus.dev',
    monogram: 'MK',
    tone: 'blue',
    verified: true,
    tagline: 'Architecte Backend & API · KivuTech Labs',
    description:
      'API personnelles publiées et maintenues depuis votre compte développeur Sangisa (facturation, passerelles webhooks et utilitaires OpenAPI).',
    website: 'https://sangisa.dev/@marcus.dev',
    location: 'Kinshasa, RDC',
    joinedAt: '2024-02-01',
    followersCount: 1284,
    primaryCategory: 'Developer Tools',
    slaTier: '99.9% SLA',
  },
];

const DEFAULT_PLANS: (base: string) => ApiPlanTier[] = (base) => [
  {
    id: 'free',
    name: 'Free',
    audience: 'Pour prototypes, étudiants et tests locaux',
    monthlyPrice: '0 €',
    annualPrice: '0 €',
    quota: '10 000 req / mois',
    rateLimit: '5 req / sec',
    sla: 'Meilleur effort',
    support: 'Communauté Sangisa',
    features: [
      `Accès complet au bac à sable ${base}`,
      'Clé API de développement immédiate',
      'Logs conservés 24 heures',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    audience: 'Pour applications en lancement et MVP',
    monthlyPrice: '29 €',
    annualPrice: '24 €',
    quota: '250 000 req / mois',
    rateLimit: '25 req / sec',
    sla: '99.5 % SLA',
    support: 'Ticket email (24h)',
    features: [
      'Environnements Staging + Production',
      'Webhooks signés HMAC inclus',
      'Historique des appels 14 jours',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'Pour équipes en croissance et trafic critique',
    monthlyPrice: '99 €',
    annualPrice: '79 €',
    quota: '2 500 000 req / mois',
    rateLimit: '120 req / sec',
    sla: '99.95 % SLA',
    support: 'Prioritaire + canal dédié',
    highlighted: true,
    features: [
      'Rotation automatique des clés & IP allowlist',
      'Export métriques OpenTelemetry',
      'Rétention audit & logs 90 jours',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    audience: 'Pour banques, opérateurs et grands comptes',
    monthlyPrice: 'Sur devis',
    annualPrice: 'Sur devis',
    quota: 'Illimité / dédié',
    rateLimit: '1 000+ req / sec',
    sla: '99.99 % garanti',
    support: 'Ingénieur dédié 24/7',
    features: [
      'Déploiement VPC privé ou mTLS mutuel',
      'Conformité PCI-DSS / ISO 27001 sur mesure',
      'Contrat SLA avec pénalités contractuelles',
    ],
  },
];

function makeSeries(baseCalls: number, baseLatency: number): ApiAnalyticsPoint[] {
  const days = ['01 Nov', '04 Nov', '07 Nov', '10 Nov', '13 Nov', '16 Nov', '19 Nov'];
  const factors = [0.76, 0.84, 0.91, 1.05, 0.98, 1.18, 1.24];
  return days.map((label, idx) => ({
    label,
    calls: Math.round(baseCalls * factors[idx]),
    errors: Math.max(2, Math.round(baseCalls * factors[idx] * 0.008)),
    latencyMs: Math.max(14, Math.round(baseLatency * (idx % 2 === 0 ? 0.96 : 1.04))),
  }));
}

function makeStandardEndpoints(prefix: string, resource: string, sampleItem: string): ApiEndpointSpec[] {
  return [
    {
      id: `${prefix}-list`,
      method: 'GET',
      path: `/${resource}`,
      summary: `Lister les éléments (${resource}) avec pagination par curseur`,
      description: `Retourne une collection paginée de ressources ${resource} filtrables par statut, date et mot-clé.`,
      authRequired: true,
      parameters: [
        { name: 'limit', in: 'query', type: 'integer', required: false, description: 'Nombre maximal de résultats (1 à 100)', example: '20' },
        { name: 'cursor', in: 'query', type: 'string', required: false, description: 'Curseur opaque pour la page suivante', example: 'cur_98a7f' },
        { name: 'status', in: 'query', type: 'string', required: false, description: 'Filtrer par état de la ressource', example: 'active' },
      ],
      headers: [
        { key: 'Authorization', value: 'Bearer sk_live_sangisa_demo', required: true },
        { key: 'Accept', value: 'application/json', required: true },
      ],
      responseExample: JSON.stringify(
        {
          data: [JSON.parse(sampleItem)],
          pagination: { total: 142, limit: 20, next_cursor: 'cur_98a7f', has_more: true },
        },
        null,
        2,
      ),
      statusCodes: [
        { code: 200, label: 'OK', description: 'Liste retournée avec succès' },
        { code: 401, label: 'Unauthorized', description: 'Jeton ou clé API invalide' },
        { code: 429, label: 'Too Many Requests', description: 'Limite de débit atteinte' },
      ],
    },
    {
      id: `${prefix}-create`,
      method: 'POST',
      path: `/${resource}`,
      summary: `Créer une nouvelle ressource ${resource}`,
      description: `Valide la charge utile JSON, exécute l'opération de création idempotente et retourne l'objet persisté.`,
      authRequired: true,
      parameters: [
        { name: 'Idempotency-Key', in: 'header', type: 'string (UUID)', required: false, description: 'Clé garantissant l’absence de doublon en cas de retry', example: '8b2c4e10-91a2-4d3b' },
      ],
      headers: [
        { key: 'Authorization', value: 'Bearer sk_live_sangisa_demo', required: true },
        { key: 'Content-Type', value: 'application/json', required: true },
      ],
      requestBodySchema: '{\n  "label": "string (requis)",\n  "metadata": "object (optionnel)"\n}',
      requestExample: sampleItem,
      responseExample: JSON.stringify(
        {
          status: 'created',
          request_id: 'req_7719fa02',
          item: JSON.parse(sampleItem),
        },
        null,
        2,
      ),
      statusCodes: [
        { code: 201, label: 'Created', description: 'Ressource créée avec succès' },
        { code: 400, label: 'Bad Request', description: 'Erreur de validation sur le corps JSON' },
        { code: 409, label: 'Conflict', description: 'Clé d’idempotence déjà consommée' },
      ],
    },
    {
      id: `${prefix}-get`,
      method: 'GET',
      path: `/${resource}/{id}`,
      summary: `Consulter le détail d'une ressource ${resource}`,
      description: `Récupère l'état complet, les horodatages et les métadonnées associées à l'identifiant fourni.`,
      authRequired: true,
      parameters: [
        { name: 'id', in: 'path', type: 'string', required: true, description: 'Identifiant unique de la ressource', example: 'res_01j8x2k' },
      ],
      headers: [{ key: 'Authorization', value: 'Bearer sk_live_sangisa_demo', required: true }],
      responseExample: sampleItem,
      statusCodes: [
        { code: 200, label: 'OK', description: 'Détail trouvé' },
        { code: 404, label: 'Not Found', description: 'Aucune ressource avec cet identifiant' },
      ],
    },
    {
      id: `${prefix}-put`,
      method: 'PUT',
      path: `/${resource}/{id}`,
      summary: `Mettre à jour intégralement une ressource ${resource}`,
      description: `Remplace la configuration ou les attributs modifiables de la ressource ciblée.`,
      authRequired: true,
      parameters: [
        { name: 'id', in: 'path', type: 'string', required: true, description: 'Identifiant unique de la ressource', example: 'res_01j8x2k' },
      ],
      headers: [
        { key: 'Authorization', value: 'Bearer sk_live_sangisa_demo', required: true },
        { key: 'Content-Type', value: 'application/json', required: true },
      ],
      requestExample: sampleItem,
      responseExample: JSON.stringify({ updated: true, item: JSON.parse(sampleItem) }, null, 2),
      statusCodes: [
        { code: 200, label: 'OK', description: 'Ressource mise à jour' },
        { code: 422, label: 'Unprocessable Entity', description: 'Règle métier non satisfaite' },
      ],
    },
    {
      id: `${prefix}-patch`,
      method: 'PATCH',
      path: `/${resource}/{id}`,
      summary: `Mettre à jour partiellement une ressource ${resource}`,
      description: `Applique un diff partiel JSON Merge Patch sur les champs autorisés.`,
      authRequired: true,
      parameters: [
        { name: 'id', in: 'path', type: 'string', required: true, description: 'Identifiant unique', example: 'res_01j8x2k' },
      ],
      headers: [
        { key: 'Authorization', value: 'Bearer sk_live_sangisa_demo', required: true },
        { key: 'Content-Type', value: 'application/merge-patch+json', required: true },
      ],
      requestExample: '{\n  "status": "verified"\n}',
      responseExample: '{\n  "id": "res_01j8x2k",\n  "status": "verified",\n  "updated_at": "2026-11-17T08:15:00Z"\n}',
      statusCodes: [{ code: 200, label: 'OK', description: 'Champ mis à jour' }],
    },
    {
      id: `${prefix}-delete`,
      method: 'DELETE',
      path: `/${resource}/{id}`,
      summary: `Supprimer ou révoquer une ressource ${resource}`,
      description: `Effectue une suppression logique (soft delete) avec audit conservé pendant 30 jours.`,
      authRequired: true,
      parameters: [
        { name: 'id', in: 'path', type: 'string', required: true, description: 'Identifiant unique à supprimer', example: 'res_01j8x2k' },
      ],
      headers: [{ key: 'Authorization', value: 'Bearer sk_live_sangisa_demo', required: true }],
      responseExample: '{\n  "deleted": true,\n  "id": "res_01j8x2k",\n  "archived_until": "2026-12-17T08:15:00Z"\n}',
      statusCodes: [
        { code: 200, label: 'OK', description: 'Ressource archivée et supprimée' },
        { code: 403, label: 'Forbidden', description: 'Permissions insuffisantes' },
      ],
    },
  ];
}

export const INITIAL_MARKETPLACE_APIS: MarketplaceApi[] = [
  {
    slug: 'kongo-pay-api',
    name: 'KongoPay Mobile Money',
    monogram: 'KP',
    monogramTone: 'blue',
    shortDescription:
      'Unifie les paiements Mobile Money (M-Pesa, Airtel Money, Orange Money) avec webhooks idempotents.',
    fullDescription:
      'KongoPay Mobile Money fournit une couche d’abstraction REST unique au-dessus des principaux opérateurs Mobile Money en Afrique Centrale et de l’Est. Gérez les encaissements, les décaissements de masse, la vérification de solde et les notifications webhook signées HMAC sans intégrer chaque protocole opérateur séparément.',
    category: 'Payment & Finance',
    tags: ['mobile-money', 'webhooks', 'fintech', 'hmac', 'mpesa'],
    providerId: 'prov-kivutech',
    providerName: 'KivuTech Labs',
    providerHandle: '@kivutech',
    verified: true,
    protocol: 'REST',
    authMethod: 'Bearer JWT',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v2.4.0',
    availableVersions: ['v2.4.0', 'v2.3.1', 'v2.0.0', 'v1.8.0'],
    publishedAt: '2026-10-18',
    updatedAt: 'Il y a 3 jours',
    baseUrl: 'https://api.kongopay.dev/v2',
    officialSite: 'https://kongopay.dev',
    dataFormat: 'JSON',
    stack: 'Django REST · Redis · PostgreSQL',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'Dart', 'cURL'],
    latencyMs: 78,
    uptimePercent: 99.8,
    rating: 4.9,
    reviewsCount: 128,
    usersCount: 1420,
    viewsCount: 18420,
    favoritesCount: 342,
    isOwner: true,
    featured: true,
    popular: true,
    trending: true,
    recommended: true,
    featuresList: [
      'Routeur intelligent M-Pesa, Airtel Money & Orange Money via un seul payload JSON',
      'Idempotence native par en-tête Idempotency-Key évitant les doubles débits',
      'Signature HMAC-SHA256 sur tous les événements webhooks entrants',
      'Simulateur sandbox complet avec numéros de test déterministes',
    ],
    useCases: [
      'Encaissement e-commerce et checkout mobile en 2 étapes',
      'Paiement automatique de prestataires ou chauffeurs (Disbursement API)',
      'Réconciliation comptable nocturne via export JSON/CSV',
    ],
    termsSummary:
      'Licence commerciale standard Sangisa. Zéro frais en environnement sandbox ; commission dégressive en production selon volume.',
    externalLinks: [
      { label: 'Dépôt SDK Open Source', url: 'https://github.com/kivutech/kongopay-sdk' },
      { label: 'Page de statut système', url: 'https://status.kongopay.dev' },
      { label: 'Spécification OpenAPI 3.1', url: 'https://kongopay.dev/openapi.json' },
    ],
    endpoints: [
      {
        id: 'kp-initiate',
        method: 'POST',
        path: '/payments/initiate',
        summary: 'Initier une transaction Mobile Money (M-Pesa, Airtel, Orange)',
        description:
          'Déclenche une demande de paiement push USSD vers le numéro MSISDN du client et retourne une référence de transaction asynchrone.',
        authRequired: true,
        parameters: [
          { name: 'Idempotency-Key', in: 'header', type: 'string (UUID)', required: true, description: 'Identifiant unique de requête', example: 'kp-991a-410c' },
        ],
        headers: [
          { key: 'Authorization', value: 'Bearer sk_live_kongopay_demo', required: true },
          { key: 'Content-Type', value: 'application/json', required: true },
        ],
        requestExample:
          '{\n  "provider": "airtel_money",\n  "phone": "+243812345678",\n  "amount": "45.50",\n  "currency": "USD",\n  "reference": "CMD-2026-8841"\n}',
        responseExample:
          '{\n  "transaction_id": "tx_98f4a21c",\n  "status": "pending_user_approval",\n  "provider": "airtel_money",\n  "expires_in_seconds": 120\n}',
        statusCodes: [
          { code: 201, label: 'Created', description: 'Push USSD envoyé au terminal client' },
          { code: 400, label: 'Bad Request', description: 'Numéro MSISDN ou devise invalide' },
          { code: 409, label: 'Conflict', description: 'Référence déjà traitée' },
        ],
      },
      ...makeStandardEndpoints('kp', 'transactions', '{"id":"tx_98f4a21c","provider":"mpesa","amount":"45.50","currency":"USD","status":"settled"}'),
    ],
    pricingPlans: DEFAULT_PLANS('KongoPay'),
    changelog: [
      {
        version: 'v2.4.0',
        date: '2026-10-18',
        summary: 'Support natif des remboursements partiels et observabilité HMAC enrichie.',
        features: ['Endpoint POST /refunds pour retours partiels', 'En-tête X-KongoPay-Signature-v2 avec horodatage anti-replay'],
        fixes: ['Correction de la normalisation des préfixes +243 sur Orange Money'],
        breaking: [],
      },
      {
        version: 'v2.3.1',
        date: '2026-08-09',
        summary: 'Optimisation du pool de connexions opérateurs (-22 ms sur p95).',
        features: ['Retry exponentiel configurable sur webhooks'],
        fixes: ['Résolution d’un timeout rare lors de pics de fin de mois'],
        breaking: [],
      },
      {
        version: 'v2.0.0',
        date: '2026-04-02',
        summary: 'Refonte majeure REST v2 avec pagination par curseur.',
        features: ['Curseur opaque next_cursor sur toutes les listes'],
        fixes: [],
        breaking: ['Suppression du paramètre offset sur GET /transactions'],
      },
    ],
    analyticsSeries: makeSeries(24800, 78),
  },
  {
    slug: 'dakar-geo-routing',
    name: 'AfriGeo Geocoder',
    monogram: 'AG',
    monogramTone: 'emerald',
    shortDescription:
      'Géocodage d’adresses informelles, calcul d’itinéraires et découpage administratif multi-pays.',
    fullDescription:
      'AfriGeo Geocoder indexe plus de 14 millions de points d’intérêt, repères de quartier et axes routiers urbains. Conçue sur FastAPI et PostGIS, l’API résout les requêtes textuelles approximatives et calcule des matrices de temps de trajet réalistes selon l’heure de la journée.',
    category: 'Geolocation & Maps',
    tags: ['postgis', 'geocoding', 'routing', 'maps', 'logistics'],
    providerId: 'prov-dakargeo',
    providerName: 'DakarGeo Studio',
    providerHandle: '@aminadiallo',
    verified: true,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.8.2',
    availableVersions: ['v1.8.2', 'v1.8.0', 'v1.5.0'],
    publishedAt: '2026-09-25',
    updatedAt: 'Il y a 5 jours',
    baseUrl: 'https://geo.afrigeo.io/v1',
    officialSite: 'https://afrigeo.io',
    dataFormat: 'JSON',
    stack: 'FastAPI · PostGIS · Valhalla',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'Dart', 'cURL'],
    latencyMs: 42,
    uptimePercent: 99.9,
    rating: 4.8,
    reviewsCount: 94,
    usersCount: 2140,
    viewsCount: 24100,
    favoritesCount: 518,
    featured: true,
    popular: true,
    recommended: true,
    featuresList: [
      'Auto-complétion tolérante aux fautes de frappe et repères locaux',
      'Géocodage inverse avec quartier, commune, arrondissement et code postal',
      'Calcul d’isochrones et matrice distance/temps jusqu’à 50×50 points',
    ],
    useCases: [
      'Validation d’adresse de livraison à la saisie dans un tunnel e-commerce',
      'Dispatching de flotte de coursiers et estimation d’ETA en temps réel',
    ],
    termsSummary: 'Données OpenStreetMap enrichies avec attribution recommandée sur le plan Free.',
    externalLinks: [
      { label: 'Explorer les tuiles vectorielles', url: 'https://afrigeo.io/tiles' },
      { label: 'Benchmark PostGIS GiST', url: 'https://github.com/aminadiallo/afrigeo-bench' },
    ],
    endpoints: makeStandardEndpoints('ag', 'geocode', '{"id":"geo_dkr_902","query":"Plateau Rue Carnot Dakar","lat":14.6697,"lng":-17.4342,"confidence":0.97}'),
    pricingPlans: DEFAULT_PLANS('AfriGeo'),
    changelog: [
      {
        version: 'v1.8.2',
        date: '2026-09-25',
        summary: 'Index composite GiST et couverture complète de 6 nouvelles capitales.',
        features: ['Support des codes PlusCodes natifs dans /geocode'],
        fixes: ['Meilleure pondération des accents français en recherche floue'],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(31400, 42),
  },
  {
    slug: 'sauti-sms-gateway',
    name: 'Sauti SMS & WhatsApp',
    monogram: 'SS',
    monogramTone: 'orange',
    shortDescription:
      'Envoi OTP multi-opérateurs, templates WhatsApp Business et accusés de réception temps réel.',
    fullDescription:
      'Sauti SMS & WhatsApp orchestre automatiquement vos envois OTP et alertes critiques via SMS ou WhatsApp Business avec bascule automatique (fallback) si le message n’est pas délivré sous 15 secondes.',
    category: 'Communication',
    tags: ['sms', 'whatsapp', 'otp', '2fa', 'messaging'],
    providerId: 'prov-sauti',
    providerName: 'Sauti Cloud',
    providerHandle: '@sauticloud',
    verified: true,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Paid',
    visibility: 'Public',
    status: 'Active',
    version: 'v3.1.0',
    availableVersions: ['v3.1.0', 'v3.0.0'],
    publishedAt: '2026-10-04',
    updatedAt: 'Il y a 1 semaine',
    baseUrl: 'https://msg.sauticloud.com/v3',
    officialSite: 'https://sauticloud.com',
    dataFormat: 'JSON',
    stack: 'Go · RabbitMQ · SMPP',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'cURL'],
    latencyMs: 65,
    uptimePercent: 99.7,
    rating: 4.7,
    reviewsCount: 73,
    usersCount: 980,
    viewsCount: 11200,
    favoritesCount: 215,
    popular: true,
    trending: true,
    featuresList: [
      'Fallback automatique WhatsApp → SMS en moins de 15 secondes',
      'Générateur et vérificateur de codes OTP à 6 chiffres intégré',
      'Rapports DLR détaillés par opérateur télécom',
    ],
    useCases: ['Authentification 2FA par OTP', 'Alertes de livraison et confirmations de rendez-vous'],
    termsSummary: 'Facturation à l’usage ou forfaits mensuels avec routage prioritaire OTP.',
    externalLinks: [{ label: 'Guide conformité WhatsApp', url: 'https://sauticloud.com/docs/wa' }],
    endpoints: makeStandardEndpoints('ss', 'messages', '{"id":"msg_8831a","channel":"whatsapp","to":"+254712345678","status":"delivered","latency_ms":410}'),
    pricingPlans: DEFAULT_PLANS('Sauti'),
    changelog: [
      {
        version: 'v3.1.0',
        date: '2026-10-04',
        summary: 'Ajout des boutons interactifs WhatsApp Flow.',
        features: ['Support des réponses rapides multi-choix dans POST /messages'],
        fixes: ['Encodage GSM-7 préservé sur les caractères étendus'],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(16200, 65),
  },
  {
    slug: 'shield-oidc-vault',
    name: 'MaghrebSec OIDC Vault',
    monogram: 'SV',
    monogramTone: 'slate',
    shortDescription:
      'Fournisseur OAuth2 / OpenID Connect clé en main avec rotation EdDSA et gestion des sessions.',
    fullDescription:
      'Externalisez vos flux OAuth 2.1, OpenID Connect, PKCE, Passkeys WebAuthn et contrôle d’accès RBAC. Chaque locataire bénéficie d’un jeu de clés JWKS rotatif et d’un journal d’audit cryptographique.',
    category: 'Authentication',
    tags: ['oauth2', 'oidc', 'jwt', 'passkeys', 'security'],
    providerId: 'prov-maghrebsec',
    providerName: 'MaghrebSec',
    providerHandle: '@nbenali',
    verified: true,
    protocol: 'REST',
    authMethod: 'OAuth 2.0',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v4.0.1',
    availableVersions: ['v4.0.1', 'v4.0.0', 'v3.9.2'],
    publishedAt: '2026-11-02',
    updatedAt: 'Hier',
    baseUrl: 'https://auth.maghrebsec.net/v4',
    officialSite: 'https://maghrebsec.net',
    dataFormat: 'JSON',
    stack: 'Go · Vault · PostgreSQL',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'Dart', 'cURL'],
    latencyMs: 19,
    uptimePercent: 99.99,
    rating: 5.0,
    reviewsCount: 156,
    usersCount: 3190,
    viewsCount: 29450,
    favoritesCount: 640,
    featured: true,
    popular: true,
    trending: true,
    recommended: true,
    featuresList: [
      'Signature asymétrique Ed25519 avec publication /.well-known/jwks.json',
      'Support natif Passkeys / WebAuthn et TOTP 2FA',
      'Révocation instantanée des refresh tokens par famille',
    ],
    useCases: ['SSO multi-applications B2B', 'Protection d’API microservices par introspection JWT'],
    termsSummary: 'Jusqu’à 10 000 MAU gratuits, chiffrement matériel FIPS 140-3 sur Enterprise.',
    externalLinks: [{ label: 'Livre blanc OAuth 2.1', url: 'https://maghrebsec.net/oauth21' }],
    endpoints: makeStandardEndpoints('sv', 'tokens', '{"id":"tok_ed25519_1","grant_type":"authorization_code","scope":"openid profile api:read","expires_in":900}'),
    pricingPlans: DEFAULT_PLANS('OIDC Vault'),
    changelog: [
      {
        version: 'v4.0.1',
        date: '2026-11-02',
        summary: 'Support complet des clés EdDSA et réduction de la taille des payloads JWKS.',
        features: ['Endpoint /passkeys/challenge pour WebAuthn sans mot de passe'],
        fixes: ['Correction de l’en-tête Cache-Control sur /.well-known/openid-configuration'],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(42500, 19),
  },
  {
    slug: 'ecole-core-api',
    name: 'Scolarité Core API',
    monogram: 'SC',
    monogramTone: 'indigo',
    shortDescription:
      'API GraphQL & REST pour la gestion des inscriptions, notes, présences et bulletins PDF.',
    fullDescription:
      'Conçue pour les universités, lycées et plateformes EdTech, Scolarité Core expose un schéma GraphQL typé permettant d’interroger en une requête les inscriptions, emplois du temps, relevés de notes et attestations PDF signées.',
    category: 'Education',
    tags: ['graphql', 'edtech', 'pdf', 'students', 'lms'],
    providerId: 'prov-kelasi',
    providerName: 'Lubumbashi OpenStack',
    providerHandle: '@cmwamba',
    verified: false,
    protocol: 'GraphQL',
    authMethod: 'Bearer JWT',
    pricing: 'Free',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.4.0',
    availableVersions: ['v1.4.0', 'v1.3.0'],
    publishedAt: '2026-09-10',
    updatedAt: 'Il y a 10 jours',
    baseUrl: 'https://core.kelasi.org/graphql',
    officialSite: 'https://kelasi.org',
    dataFormat: 'GraphQL JSON',
    stack: 'Strawberry GraphQL · Django',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'cURL'],
    latencyMs: 64,
    uptimePercent: 99.4,
    rating: 4.6,
    reviewsCount: 41,
    usersCount: 760,
    viewsCount: 6840,
    favoritesCount: 148,
    recommended: true,
    featuresList: [
      'Schéma GraphQL unifié avec DataLoaders anti-requêtes N+1',
      'Génération asynchrone de bulletins PDF avec QR code de vérification',
      'Webhooks d’assiduité pour notification immédiate aux parents',
    ],
    useCases: ['Portail étudiant universitaire', 'Application mobile de suivi scolaire'],
    termsSummary: 'Open Source MIT pour établissements publics, hébergement managé optionnel.',
    externalLinks: [{ label: 'Schéma GraphQL SDL', url: 'https://kelasi.org/schema.graphql' }],
    endpoints: makeStandardEndpoints('ec', 'enrollments', '{"id":"enr_2026_441","student":"M. Kalala","program":"Génie Logiciel L3","gpa":16.4}'),
    pricingPlans: DEFAULT_PLANS('Scolarité Core'),
    changelog: [
      {
        version: 'v1.4.0',
        date: '2026-09-10',
        summary: 'Migration des jobs PDF vers Celery et ajout du champ qrVerificationHash.',
        features: ['Mutation generateTranscriptPdf avec signature cryptographique'],
        fixes: ['Correction du fuseau horaire sur les relevés d’absence'],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(9400, 64),
  },
  {
    slug: 'nexus-vision-ocr',
    name: 'NexusID OCR & Vision',
    monogram: 'NV',
    monogramTone: 'indigo',
    shortDescription:
      'Extraction structurée de pièces d’identité, factures et reçus PDF en moins de 350 ms.',
    fullDescription:
      'NexusID OCR & Vision transforme les scans de cartes nationales, passeports, factures fournisseurs et bordereaux bancaires en JSON validé avec score de confiance par champ, sans conservation des documents après traitement.',
    category: 'Artificial Intelligence',
    tags: ['ocr', 'kyc', 'ai', 'document-parsing', 'vision'],
    providerId: 'prov-nexusai',
    providerName: 'NexusAI Studio',
    providerHandle: '@nexusai',
    verified: true,
    protocol: 'REST',
    authMethod: 'Bearer JWT',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v2.2.0',
    availableVersions: ['v2.2.0', 'v2.1.0', 'v2.0.0'],
    publishedAt: '2026-11-08',
    updatedAt: 'Il y a 2 jours',
    baseUrl: 'https://vision.nexusai.africa/v2',
    officialSite: 'https://nexusai.africa',
    dataFormat: 'JSON',
    stack: 'PyTorch · ONNX Runtime · FastAPI',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'cURL'],
    latencyMs: 145,
    uptimePercent: 99.85,
    rating: 4.9,
    reviewsCount: 112,
    usersCount: 1890,
    viewsCount: 19600,
    favoritesCount: 412,
    featured: true,
    trending: true,
    recommended: true,
    featuresList: [
      'Modèles spécialisés sur 48 formats de pièces d’identité africaines et européennes',
      'Politique Zero-Retention : suppression mémoire immédiate après réponse',
      'Détection automatique d’altération et calcul de score de netteté',
    ],
    useCases: ['Onboarding KYC automatisé dans une néobanque', 'Comptabilisation automatique de notes de frais'],
    termsSummary: 'Traitement éphémère en mémoire vive, conformité RGPD et hébergement régional.',
    externalLinks: [{ label: 'Benchmarks précision OCR', url: 'https://nexusai.africa/benchmarks' }],
    endpoints: makeStandardEndpoints('nv', 'extractions', '{"id":"ext_9901","document_type":"invoice","total":184.5,"currency":"EUR","confidence":0.986}'),
    pricingPlans: DEFAULT_PLANS('NexusID OCR'),
    changelog: [
      {
        version: 'v2.2.0',
        date: '2026-11-08',
        summary: 'Nouveau détecteur de tableaux multi-pages sur factures PDF.',
        features: ['Champ line_items structuré avec TVA et remises'],
        fixes: ['Meilleure tolérance aux photos prises en faible luminosité'],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(19800, 145),
  },
  {
    slug: 'afro-translate-llm',
    name: 'LinguaBridge Neural API',
    monogram: 'LB',
    monogramTone: 'emerald',
    shortDescription:
      'Traduction neuronale Français, Anglais, Swahili, Lingala, Wolof et Arabe avec glossaires métier.',
    fullDescription:
      'API de traduction et détection de langue optimisée pour les applications grand public et les chatbots support client. Préserve les variables {mustache}, balises HTML et glossaires personnalisés.',
    category: 'Artificial Intelligence',
    tags: ['nlp', 'translation', 'llm', 'multilingual', 'swahili'],
    providerId: 'prov-nexusai',
    providerName: 'NexusAI Studio',
    providerHandle: '@nexusai',
    verified: true,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Free',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.5.0',
    availableVersions: ['v1.5.0', 'v1.4.0'],
    publishedAt: '2026-11-11',
    updatedAt: 'Il y a 6 jours',
    baseUrl: 'https://lingua.nexusai.africa/v1',
    officialSite: 'https://nexusai.africa/lingua',
    dataFormat: 'JSON',
    stack: 'Rust · Triton Inference · Redis',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'Dart', 'cURL'],
    latencyMs: 58,
    uptimePercent: 99.9,
    rating: 4.8,
    reviewsCount: 64,
    usersCount: 1540,
    viewsCount: 14300,
    favoritesCount: 305,
    trending: true,
    featuresList: [
      'Support de 18 langues dont Swahili, Lingala, Wolof, Bambara, Arabe, Français et Anglais',
      'Préservation stricte des balises Markdown, HTML et variables d’interpolation',
      'Mode batch jusqu’à 100 chaînes par appel HTTP',
    ],
    useCases: ['Localisation dynamique d’interfaces SaaS', 'Support client multilingue en temps réel'],
    termsSummary: 'Plan Free communautaire généreux (500 000 caractères/mois).',
    externalLinks: [{ label: 'Liste des paires de langues', url: 'https://nexusai.africa/lingua/languages' }],
    endpoints: makeStandardEndpoints('lb', 'translations', '{"id":"tr_5512","source_lang":"fr","target_lang":"sw","translated_text":"Malipo yamekamilika kwa mafanikio."}'),
    pricingPlans: DEFAULT_PLANS('LinguaBridge'),
    changelog: [
      {
        version: 'v1.5.0',
        date: '2026-11-11',
        summary: 'Ajout du glossaire personnalisé par projet et réduction de latence de 18%.',
        features: ['Paramètre glossary_id sur POST /translations'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(22100, 58),
  },
  {
    slug: 'kivu-ledger-fx',
    name: 'KivuLedger FX & Treasury',
    monogram: 'KL',
    monogramTone: 'blue',
    shortDescription:
      'Taux de change interbancaires en direct, conversion multi-devises et écritures comptables double-entrée.',
    fullDescription:
      'Alimentez vos applications financières avec des taux de change consolidés (USD, EUR, CDF, XOF, XAF, KES, MAD, NGN) et un grand livre immuable en partie double.',
    category: 'Payment & Finance',
    tags: ['fx', 'treasury', 'accounting', 'ledger', 'currencies'],
    providerId: 'prov-kivutech',
    providerName: 'KivuTech Labs',
    providerHandle: '@kivutech',
    verified: true,
    protocol: 'GraphQL',
    authMethod: 'HMAC',
    pricing: 'Paid',
    visibility: 'Public',
    status: 'Active',
    version: 'v2.0.3',
    availableVersions: ['v2.0.3', 'v2.0.0'],
    publishedAt: '2026-08-29',
    updatedAt: 'Il y a 12 jours',
    baseUrl: 'https://fx.kongopay.dev/graphql',
    officialSite: 'https://kongopay.dev/fx',
    dataFormat: 'GraphQL JSON',
    stack: 'Go · ClickHouse · PostgreSQL',
    supportedLanguages: ['TypeScript', 'Python', 'PHP', 'cURL'],
    latencyMs: 31,
    uptimePercent: 99.96,
    rating: 4.8,
    reviewsCount: 52,
    usersCount: 620,
    viewsCount: 8420,
    favoritesCount: 174,
    popular: true,
    featuresList: [
      'Historique de taux de change minute par minute sur 5 ans',
      'Calcul exact en entiers mineurs (BigInt / Decimal) sans perte flottante',
    ],
    useCases: ['Tarification multi-devises SaaS', 'Réconciliation trésorerie multi-filiales'],
    termsSummary: 'Données de marché certifiées pour usage applicatif.',
    externalLinks: [{ label: 'Documentation GraphQL', url: 'https://kongopay.dev/fx/docs' }],
    endpoints: makeStandardEndpoints('kl', 'rates', '{"id":"fx_eur_xof","base":"EUR","quote":"XOF","rate":655.957,"timestamp":"2026-11-17T08:00:00Z"}'),
    pricingPlans: DEFAULT_PLANS('KivuLedger FX'),
    changelog: [
      {
        version: 'v2.0.3',
        date: '2026-08-29',
        summary: 'Ajout des paires MAD et TND.',
        features: ['Nouveau champ spreadBps dans rates'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(12800, 31),
  },
  {
    slug: 'fleet-pulse-telemetry',
    name: 'FleetPulse Telemetry Stream',
    monogram: 'FP',
    monogramTone: 'emerald',
    shortDescription:
      'Ingestion GPS haute fréquence, détection de géofencing et alertes de dérive de trajet.',
    fullDescription:
      'Recevez jusqu’à 10 000 positions GPS par seconde, calculez les entrées/sorties de zones polygonales (geofences) et déclenchez des webhooks d’alerte en moins de 50 ms.',
    category: 'Geolocation & Maps',
    tags: ['gps', 'geofencing', 'iot', 'fleet', 'telemetry'],
    providerId: 'prov-dakargeo',
    providerName: 'DakarGeo Studio',
    providerHandle: '@aminadiallo',
    verified: true,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.3.0',
    availableVersions: ['v1.3.0', 'v1.2.0'],
    publishedAt: '2026-10-27',
    updatedAt: 'Il y a 8 jours',
    baseUrl: 'https://telemetry.afrigeo.io/v1',
    officialSite: 'https://afrigeo.io/fleet',
    dataFormat: 'JSON',
    stack: 'Rust · TimescaleDB · NATS',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'cURL'],
    latencyMs: 28,
    uptimePercent: 99.92,
    rating: 4.7,
    reviewsCount: 38,
    usersCount: 840,
    viewsCount: 9120,
    favoritesCount: 196,
    featuresList: [
      'Définition de géofences GeoJSON polygonales illimitées',
      'Agrégation de trace et calcul de distance parcourue nettoyée du bruit GPS',
    ],
    useCases: ['Suivi de livraisons urbaines', 'Sécurisation logistique chaîne du froid'],
    termsSummary: 'Rétention des traces GPS 30 jours sur Starter, 1 an sur Pro.',
    externalLinks: [{ label: 'Format GeoJSON supporté', url: 'https://afrigeo.io/fleet/geojson' }],
    endpoints: makeStandardEndpoints('fp', 'geofences', '{"id":"gf_port_01","name":"Zone Portuaire Dakar","active_vehicles":42,"alert_on_exit":true}'),
    pricingPlans: DEFAULT_PLANS('FleetPulse'),
    changelog: [
      {
        version: 'v1.3.0',
        date: '2026-10-27',
        summary: 'Support des polygones multi-anneaux et export GPX.',
        features: ['Endpoint GET /tracks/{id}/export?format=gpx'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(15100, 28),
  },
  {
    slug: 'clickhouse-metrics-ingest',
    name: 'PulseBI Analytics Engine',
    monogram: 'PB',
    monogramTone: 'slate',
    shortDescription:
      'Agrégation temps réel d’événements produit, entonnoirs de conversion et cohortes SQL.',
    fullDescription:
      'Ingérez vos événements applicatifs (clics, latences, conversions) et interrogez des métriques agrégées en quelques millisecondes sans gérer votre propre cluster ClickHouse.',
    category: 'Data & Analytics',
    tags: ['analytics', 'clickhouse', 'events', 'funnels', 'telemetry'],
    providerId: 'prov-sahelcloud',
    providerName: 'SahelCloud Infra',
    providerHandle: '@sahelcloud',
    verified: true,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v2.1.0',
    availableVersions: ['v2.1.0', 'v2.0.0'],
    publishedAt: '2026-10-12',
    updatedAt: 'Il y a 9 jours',
    baseUrl: 'https://bi.sahelcloud.io/v2',
    officialSite: 'https://sahelcloud.io/pulsebi',
    dataFormat: 'JSON',
    stack: 'ClickHouse · Go · Kafka',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'cURL'],
    latencyMs: 36,
    uptimePercent: 99.94,
    rating: 4.8,
    reviewsCount: 59,
    usersCount: 1120,
    viewsCount: 10840,
    favoritesCount: 245,
    popular: true,
    featuresList: [
      'Batch d’ingestion jusqu’à 5 000 événements compressés gzip par requête',
      'Requêtes de rétention et entonnoirs multi-étapes pré-calculés',
    ],
    useCases: ['Tableaux de bord analytiques embarqués', 'Suivi de funnels d’inscription SaaS'],
    termsSummary: 'Données chiffrées au repos et isolées par locataire.',
    externalLinks: [{ label: 'SDK Web léger (< 2 KB)', url: 'https://sahelcloud.io/pulsebi/sdk' }],
    endpoints: makeStandardEndpoints('pb', 'events', '{"id":"evt_9120","name":"checkout_completed","user_id":"usr_42","duration_ms":320}'),
    pricingPlans: DEFAULT_PLANS('PulseBI'),
    changelog: [
      {
        version: 'v2.1.0',
        date: '2026-10-12',
        summary: 'Ajout des requêtes de cohorte hebdomadaire.',
        features: ['Endpoint POST /queries/cohorts'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(27600, 36),
  },
  {
    slug: 'kivu-commerce-catalog',
    name: 'SokoStore Commerce API',
    monogram: 'SK',
    monogramTone: 'orange',
    shortDescription:
      'Moteur headless pour catalogues multi-vendeurs, paniers, remises et calcul de livraison.',
    fullDescription:
      'Construisez des places de marché ou boutiques headless Next.js avec gestion atomique des stocks, variantes de produits, codes promo et calcul automatique des taxes régionales.',
    category: 'E-commerce',
    tags: ['ecommerce', 'headless', 'inventory', 'checkout', 'marketplace'],
    providerId: 'prov-kivutech',
    providerName: 'KivuTech Labs',
    providerHandle: '@kivutech',
    verified: true,
    protocol: 'GraphQL',
    authMethod: 'Bearer JWT',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.9.0',
    availableVersions: ['v1.9.0', 'v1.8.0'],
    publishedAt: '2026-10-30',
    updatedAt: 'Il y a 4 jours',
    baseUrl: 'https://commerce.kongopay.dev/graphql',
    officialSite: 'https://sokostore.dev',
    dataFormat: 'GraphQL JSON',
    stack: 'TypeScript · NestJS · PostgreSQL',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Dart', 'cURL'],
    latencyMs: 52,
    uptimePercent: 99.85,
    rating: 4.7,
    reviewsCount: 48,
    usersCount: 910,
    viewsCount: 9540,
    favoritesCount: 201,
    trending: true,
    featuresList: [
      'Réservation atomique de stock pendant 15 minutes au passage en caisse',
      'Moteur de règles promotionnelles cumulables ou exclusives',
    ],
    useCases: ['Marketplace multi-boutiques', 'Application mobile de commande rapide'],
    termsSummary: 'Aucune commission prélevée sur le volume des ventes.',
    externalLinks: [{ label: 'Starter Next.js Commerce', url: 'https://github.com/kivutech/soko-nextjs' }],
    endpoints: makeStandardEndpoints('sk', 'products', '{"id":"prd_104","sku":"CAF-KIVU-500G","title":"Café Arabica Kivu 500g","price":12.5,"stock":84}'),
    pricingPlans: DEFAULT_PLANS('SokoStore'),
    changelog: [
      {
        version: 'v1.9.0',
        date: '2026-10-30',
        summary: 'Support des entrepôts multi-villes pour le split-shipping.',
        features: ['Champ warehouseStock sur le type ProductVariant'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(14300, 52),
  },
  {
    slug: 'medlink-fhir-exchange',
    name: 'MedLink FHIR R4 Exchange',
    monogram: 'MF',
    monogramTone: 'rose',
    shortDescription:
      'Échange sécurisé de dossiers patients HL7 FHIR R4, ordonnances électroniques et consentements.',
    fullDescription:
      'Interopérabilité médicale conforme au standard international HL7 FHIR R4. Authentification renforcée mTLS / OAuth2 SMART on FHIR avec traçabilité stricte de chaque accès au dossier patient.',
    category: 'Healthcare',
    tags: ['fhir', 'healthcare', 'hl7', 'mtls', 'medical'],
    providerId: 'prov-medlink',
    providerName: 'MedLink Health Systems',
    providerHandle: '@medlink',
    verified: true,
    protocol: 'REST',
    authMethod: 'OAuth 2.0',
    pricing: 'Paid',
    visibility: 'Public',
    status: 'Active',
    version: 'v2.0.0',
    availableVersions: ['v2.0.0', 'v1.6.0'],
    publishedAt: '2026-09-19',
    updatedAt: 'Il y a 11 jours',
    baseUrl: 'https://fhir.medlink-health.dev/r4',
    officialSite: 'https://medlink-health.dev',
    dataFormat: 'JSON',
    stack: 'Java · HAPI FHIR · PostgreSQL',
    supportedLanguages: ['TypeScript', 'Python', 'PHP', 'cURL'],
    latencyMs: 88,
    uptimePercent: 99.97,
    rating: 4.9,
    reviewsCount: 34,
    usersCount: 410,
    viewsCount: 5400,
    favoritesCount: 129,
    featuresList: [
      'Validation native des ressources Patient, Observation et MedicationRequest',
      'Journaux d’audit immuables conformes aux régulations sanitaires',
    ],
    useCases: ['Dossier médical partagé entre cliniques', 'Vérification d’ordonnance en pharmacie'],
    termsSummary: 'Signature de convention de traitement de données de santé requise en production.',
    externalLinks: [{ label: 'Profils FHIR R4', url: 'https://medlink-health.dev/ig' }],
    endpoints: makeStandardEndpoints('mf', 'Patient', '{"id":"pat_7821","resourceType":"Patient","active":true,"birthDate":"1992-05-14"}'),
    pricingPlans: DEFAULT_PLANS('MedLink FHIR'),
    changelog: [
      {
        version: 'v2.0.0',
        date: '2026-09-19',
        summary: 'Passage complet à FHIR R4 avec support SMART App Launch.',
        features: ['Scopes patient/*.read et user/*.write'],
        fixes: [],
        breaking: ['Fin de support des endpoints DSTU2'],
      },
    ],
    analyticsSeries: makeSeries(7200, 88),
  },
  {
    slug: 'openapi-guard-linter',
    name: 'OpenAPI Guard & Mock Studio',
    monogram: 'OG',
    monogramTone: 'slate',
    shortDescription:
      'Audit automatique OWASP de spécifications OpenAPI 3.1 et génération instantanée de serveurs mock.',
    fullDescription:
      'Soumettez une spécification OpenAPI JSON ou YAML pour détecter en quelques millisecondes les failles de sécurité (BOLA, absence de rate-limit, schémas non bornés) et générer un serveur mock prêt pour vos pipelines CI.',
    category: 'Developer Tools',
    tags: ['openapi', 'swagger', 'security', 'linter', 'mock'],
    providerId: 'prov-maghrebsec',
    providerName: 'MaghrebSec',
    providerHandle: '@nbenali',
    verified: true,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Free',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.6.4',
    availableVersions: ['v1.6.4', 'v1.5.0'],
    publishedAt: '2026-11-14',
    updatedAt: 'Aujourd’hui',
    baseUrl: 'https://guard.maghrebsec.net/v1',
    officialSite: 'https://maghrebsec.net/guard',
    dataFormat: 'JSON',
    stack: 'TypeScript · Spectral · Fastify',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'cURL'],
    latencyMs: 44,
    uptimePercent: 99.9,
    rating: 4.9,
    reviewsCount: 87,
    usersCount: 2450,
    viewsCount: 16780,
    favoritesCount: 492,
    featured: true,
    recommended: true,
    featuresList: [
      '42 règles OWASP API Security Top 10 prêtes à l’emploi',
      'Export SARIF compatible GitHub Code Scanning',
      'Génération de fixtures JSON déterministes depuis vos schémas',
    ],
    useCases: ['Gate qualité dans GitHub Actions / GitLab CI', 'Revue automatique de contrats d’API'],
    termsSummary: '100% gratuit pour les dépôts Open Source et les développeurs Sangisa.',
    externalLinks: [{ label: 'Action GitHub officielle', url: 'https://github.com/nbenali/openapi-guard-action' }],
    endpoints: makeStandardEndpoints('og', 'audits', '{"id":"aud_91a","spec_version":"3.1.0","score":96,"critical_issues":0,"warnings":2}'),
    pricingPlans: DEFAULT_PLANS('OpenAPI Guard'),
    changelog: [
      {
        version: 'v1.6.4',
        date: '2026-11-14',
        summary: 'Support des webhooks OpenAPI 3.1 et format SARIF 2.1.',
        features: ['Paramètre format=sarif sur GET /audits/{id}'],
        fixes: ['Correction de la détection des références $ref circulaires'],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(18900, 44),
  },
  {
    slug: 'sangisa-social-graph',
    name: 'PulseGraph Social Feeds',
    monogram: 'PG',
    monogramTone: 'indigo',
    shortDescription:
      'Gestion de graphes d’abonnements, fils chronologiques fan-out et modération anti-spam.',
    fullDescription:
      'Ajoutez rapidement des fonctionnalités sociales à votre application : relations follower/following, classements de popularité temporelle, mentions @handle et filtrage automatique des contenus indésirables.',
    category: 'Social Media',
    tags: ['social', 'feeds', 'graph', 'mentions', 'moderation'],
    providerId: 'prov-sahelcloud',
    providerName: 'SahelCloud Infra',
    providerHandle: '@sahelcloud',
    verified: true,
    protocol: 'REST',
    authMethod: 'Bearer JWT',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.2.1',
    availableVersions: ['v1.2.1', 'v1.1.0'],
    publishedAt: '2026-10-08',
    updatedAt: 'Il y a 15 jours',
    baseUrl: 'https://social.sahelcloud.io/v1',
    officialSite: 'https://sahelcloud.io/pulsegraph',
    dataFormat: 'JSON',
    stack: 'Go · Redis Streams · Neo4j',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'Dart', 'cURL'],
    latencyMs: 24,
    uptimePercent: 99.9,
    rating: 4.6,
    reviewsCount: 39,
    usersCount: 680,
    viewsCount: 7210,
    favoritesCount: 163,
    featuresList: [
      'Calcul de suggestions d’amis/développeurs en commun (2nd degré)',
      'Fan-out asynchrone optimisé pour comptes à forte audience',
    ],
    useCases: ['Flux d’activité communautaire', 'Système de mentions et notifications sociales'],
    termsSummary: 'Conforme à l’export portable des données utilisateurs.',
    externalLinks: [{ label: 'Architecture fan-out', url: 'https://sahelcloud.io/blog/fanout' }],
    endpoints: makeStandardEndpoints('pg', 'timelines', '{"id":"post_4410","author":"@marcus.dev","likes":48,"replies":9,"score":0.91}'),
    pricingPlans: DEFAULT_PLANS('PulseGraph'),
    changelog: [
      {
        version: 'v1.2.1',
        date: '2026-10-08',
        summary: 'Amélioration du classement par fraîcheur et pertinence.',
        features: ['Paramètre ranking=balanced|chronological'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(11200, 24),
  },
  {
    slug: 'sahel-object-vault',
    name: 'SahelEdge Object Storage & Secrets',
    monogram: 'SE',
    monogramTone: 'blue',
    shortDescription:
      'URL présignées S3-compatibles, transformation d’images à la volée et coffre de variables chiffrées.',
    fullDescription:
      'Générez des URL d’upload direct navigateur, redimensionnez automatiquement vos médias WebP/AVIF à la périphérie et stockez les secrets d’environnement de vos équipes avec rotation planifiée.',
    category: 'Cloud & Infrastructure',
    tags: ['s3', 'storage', 'cdn', 'secrets', 'edge'],
    providerId: 'prov-sahelcloud',
    providerName: 'SahelCloud Infra',
    providerHandle: '@sahelcloud',
    verified: true,
    protocol: 'REST',
    authMethod: 'HMAC',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v3.0.2',
    availableVersions: ['v3.0.2', 'v3.0.0'],
    publishedAt: '2026-11-05',
    updatedAt: 'Il y a 4 jours',
    baseUrl: 'https://edge.sahelcloud.io/v3',
    officialSite: 'https://sahelcloud.io',
    dataFormat: 'JSON',
    stack: 'Rust · Ceph · Cloudflare Workers',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'cURL'],
    latencyMs: 21,
    uptimePercent: 99.98,
    rating: 4.9,
    reviewsCount: 92,
    usersCount: 1970,
    viewsCount: 15800,
    favoritesCount: 389,
    popular: true,
    recommended: true,
    featuresList: [
      'Signatures présignées upload/download compatibles AWS SDK v3',
      'Scan antivirus synchrone optionnel sur les fichiers uploadés',
    ],
    useCases: ['Upload direct d’avatars et pièces jointes', 'Distribution dynamique de secrets CI/CD'],
    termsSummary: '25 Go de stockage et 100 Go de bande passante inclus sur Free.',
    externalLinks: [{ label: 'Compatibilité S3', url: 'https://sahelcloud.io/docs/s3' }],
    endpoints: makeStandardEndpoints('se', 'buckets', '{"id":"bkt_assets_prod","region":"eu-west-edge","objects":48210,"public_read":false}'),
    pricingPlans: DEFAULT_PLANS('SahelEdge'),
    changelog: [
      {
        version: 'v3.0.2',
        date: '2026-11-05',
        summary: 'Support du format AVIF dans le pipeline de redimensionnement.',
        features: ['Paramètre format=avif sur les URL signées d’image'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(35400, 21),
  },
  {
    slug: 'kongo-invoice-soap',
    name: 'FiscalLink E-Invoicing SOAP',
    monogram: 'FL',
    monogramTone: 'slate',
    shortDescription:
      'Normalisation fiscale des factures électroniques certifiées via contrat WSDL / XML SOAP 1.2.',
    fullDescription:
      'Connecteur SOAP standardisé pour la certification fiscale temps réel des factures commerciales, génération de scellés numériques MCF et archivage légal XML signé.',
    category: 'Payment & Finance',
    tags: ['soap', 'xml', 'einvoicing', 'fiscal', 'erp'],
    providerId: 'prov-marcus',
    providerName: 'Marcus K. (Mon espace)',
    providerHandle: '@marcus.dev',
    verified: true,
    protocol: 'SOAP',
    authMethod: 'Basic / mTLS',
    pricing: 'Paid',
    visibility: 'Private',
    status: 'Active',
    version: 'v1.4.2',
    availableVersions: ['v1.4.2', 'v1.4.0'],
    publishedAt: '2026-09-02',
    updatedAt: 'Il y a 18 jours',
    baseUrl: 'https://soap.marcus-dev.io/fiscal/v1',
    officialSite: 'https://sangisa.dev/@marcus.dev',
    dataFormat: 'XML',
    stack: 'Java · Spring WS · PostgreSQL',
    supportedLanguages: ['Python', 'PHP', 'TypeScript', 'cURL'],
    latencyMs: 112,
    uptimePercent: 99.9,
    rating: 4.7,
    reviewsCount: 22,
    usersCount: 185,
    viewsCount: 4120,
    favoritesCount: 74,
    isOwner: true,
    featuresList: [
      'Contrat WSDL 1.1 / SOAP 1.2 validé pour ERP SAP, Odoo et Sage',
      'Authentification mutuelle mTLS + horodatage qualifié',
    ],
    useCases: ['Certification de factures ERP en temps réel', 'Archivage fiscal multi-entités'],
    termsSummary: 'API privée sur invitation pour partenaires ERP certifiés.',
    externalLinks: [{ label: 'Contrat WSDL', url: 'https://soap.marcus-dev.io/fiscal/v1?wsdl' }],
    endpoints: makeStandardEndpoints('fl', 'invoices', '{"id":"inv_2026_901","fiscal_seal":"MCF-9981-AA2","total_ttc":1240.0,"currency":"USD"}'),
    pricingPlans: DEFAULT_PLANS('FiscalLink'),
    changelog: [
      {
        version: 'v1.4.2',
        date: '2026-09-02',
        summary: 'Support des avoirs partiels dans le schéma XSD v1.4.',
        features: ['Opération SOAP SubmitCreditNote'],
        fixes: ['Correction de l’échappement XML des caractères & dans les libellés'],
        breaking: [],
      },
    ],
    authorizedUsers: [
      { id: 'auth-1', handle: '@cmwamba', email: 'cedric@lubumbashi.dev', role: 'Test', addedAt: '2026-09-10' },
      { id: 'auth-2', handle: '@nbenali', email: 'nadia@maghrebsec.net', role: 'Admin', addedAt: '2026-09-12' },
    ],
    analyticsSeries: makeSeries(5400, 112),
  },
  {
    slug: 'sangisa-pdf-forge',
    name: 'Sangisa DocForge PDF',
    monogram: 'DF',
    monogramTone: 'blue',
    shortDescription:
      'Rendu HTML/CSS vers PDF haute fidélité pour factures, contrats et certificats avec filigrane.',
    fullDescription:
      'API développée et maintenue par @marcus.dev pour convertir vos templates HTML/Tailwind en documents PDF A4/Letter impeccables, avec numérotation automatique des pages, codes-barres et signature visible.',
    category: 'Developer Tools',
    tags: ['pdf', 'html-to-pdf', 'invoices', 'templates', 'puppeteer'],
    providerId: 'prov-marcus',
    providerName: 'Marcus K. (Mon espace)',
    providerHandle: '@marcus.dev',
    verified: true,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Free',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.1.0',
    availableVersions: ['v1.1.0', 'v1.0.0'],
    publishedAt: '2026-11-10',
    updatedAt: 'Il y a 5 jours',
    baseUrl: 'https://pdf.marcus-dev.io/v1',
    officialSite: 'https://github.com/marcus-dev/docforge',
    dataFormat: 'JSON',
    stack: 'Node.js · Playwright · Rust Queue',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'cURL'],
    latencyMs: 195,
    uptimePercent: 99.8,
    rating: 4.8,
    reviewsCount: 44,
    usersCount: 830,
    viewsCount: 8910,
    favoritesCount: 231,
    isOwner: true,
    featured: false,
    trending: true,
    featuresList: [
      'Support complet CSS Grid, Flexbox et polices embarquées WOFF2',
      'En-têtes et pieds de page dynamiques avec numéro de page',
    ],
    useCases: ['Génération de factures SaaS', 'Export de rapports analytiques et attestations'],
    termsSummary: 'Open Source Apache 2.0, quota communautaire gratuit.',
    externalLinks: [{ label: 'Exemples de templates', url: 'https://github.com/marcus-dev/docforge-templates' }],
    endpoints: makeStandardEndpoints('df', 'renders', '{"id":"pdf_771a","format":"A4","pages":3,"size_kb":142,"download_url":"https://cdn.marcus-dev.io/pdf_771a.pdf"}'),
    pricingPlans: DEFAULT_PLANS('DocForge'),
    changelog: [
      {
        version: 'v1.1.0',
        date: '2026-11-10',
        summary: 'Ajout des marges personnalisées et compression PDF/A.',
        features: ['Option pdfa_compliant: true'],
        fixes: ['Correction du saut de page sur les tableaux longs'],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(10400, 195),
  },
  {
    slug: 'webhook-relay-draft',
    name: 'RelayHook Fanout (Brouillon)',
    monogram: 'RH',
    monogramTone: 'orange',
    shortDescription:
      'Routage fiable de webhooks avec file de reprise DLQ, backoff exponentiel et inspection payload.',
    fullDescription:
      'Service de livraison de webhooks multi-destinations avec journal d’inspection, ré-essai manuel des échecs et validation de signature HMAC.',
    category: 'Developer Tools',
    tags: ['webhooks', 'queue', 'dlq', 'events'],
    providerId: 'prov-marcus',
    providerName: 'Marcus K. (Mon espace)',
    providerHandle: '@marcus.dev',
    verified: false,
    protocol: 'REST',
    authMethod: 'Bearer JWT',
    pricing: 'Free',
    visibility: 'Private',
    status: 'Draft',
    version: 'v0.9.0-beta',
    availableVersions: ['v0.9.0-beta'],
    publishedAt: '2026-11-15',
    updatedAt: 'Hier',
    baseUrl: 'https://relay.marcus-dev.io/v0',
    officialSite: 'https://sangisa.dev/@marcus.dev',
    dataFormat: 'JSON',
    stack: 'Go · NATS JetStream',
    supportedLanguages: ['TypeScript', 'Python', 'cURL'],
    latencyMs: 18,
    uptimePercent: 99.2,
    rating: 4.5,
    reviewsCount: 6,
    usersCount: 42,
    viewsCount: 640,
    favoritesCount: 19,
    isOwner: true,
    featuresList: [
      'Dead Letter Queue consultable par endpoint',
      'Replay unitaire ou en masse sur fenêtre temporelle',
    ],
    useCases: ['Fiabilisation des webhooks sortants d’un SaaS'],
    termsSummary: 'Version bêta en cours de finalisation avant publication publique.',
    externalLinks: [],
    endpoints: makeStandardEndpoints('rh', 'endpoints', '{"id":"wh_01","target_url":"https://app.client.dev/hooks","retry_policy":"exponential"}'),
    pricingPlans: DEFAULT_PLANS('RelayHook'),
    changelog: [
      {
        version: 'v0.9.0-beta',
        date: '2026-11-15',
        summary: 'Première préversion interne.',
        features: ['Création d’abonnements webhook et logs'],
        fixes: [],
        breaking: [],
      },
    ],
    authorizedUsers: [
      { id: 'auth-3', handle: '@aminadiallo', email: 'amina@afrigeo.io', role: 'Test', addedAt: '2026-11-15' },
    ],
    analyticsSeries: makeSeries(1200, 18),
  },
  {
    slug: 'mailpulse-transactional',
    name: 'MailPulse SMTP & Templates',
    monogram: 'MP',
    monogramTone: 'orange',
    shortDescription:
      'Envoi d’emails transactionnels à forte délivrabilité avec suivi DKIM, SPF et bounces.',
    fullDescription:
      'API d’emailing transactionnel pensée pour les développeurs : modèles MJML/React Email compilés côté serveur, gestion automatique des listes de suppression et webhooks de rebond.',
    category: 'Communication',
    tags: ['email', 'smtp', 'dkim', 'transactional', 'templates'],
    providerId: 'prov-sauti',
    providerName: 'Sauti Cloud',
    providerHandle: '@sauticloud',
    verified: true,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v2.3.0',
    availableVersions: ['v2.3.0', 'v2.2.0'],
    publishedAt: '2026-10-22',
    updatedAt: 'Il y a 7 jours',
    baseUrl: 'https://mail.sauticloud.com/v2',
    officialSite: 'https://sauticloud.com/mailpulse',
    dataFormat: 'JSON',
    stack: 'Go · Haraka · PostgreSQL',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'cURL'],
    latencyMs: 49,
    uptimePercent: 99.93,
    rating: 4.8,
    reviewsCount: 68,
    usersCount: 1310,
    viewsCount: 11900,
    favoritesCount: 278,
    featuresList: [
      'Rotation d’IP dédiées et vérification DNS DKIM/DMARC guidée',
      'Prévisualisation HTML responsive via endpoint sandbox',
    ],
    useCases: ['Emails de réinitialisation de mot de passe', 'Reçus et confirmations de commande'],
    termsSummary: '5 000 emails/mois gratuits sur le palier Free.',
    externalLinks: [{ label: 'Guide délivrabilité', url: 'https://sauticloud.com/mailpulse/guide' }],
    endpoints: makeStandardEndpoints('mp', 'emails', '{"id":"eml_3319","to":"dev@example.com","subject":"Bienvenue sur Sangisa","status":"accepted"}'),
    pricingPlans: DEFAULT_PLANS('MailPulse'),
    changelog: [
      {
        version: 'v2.3.0',
        date: '2026-10-22',
        summary: 'Support des pièces jointes inline CID.',
        features: ['Tableau inline_attachments sur POST /emails'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(21500, 49),
  },
  {
    slug: 'kivu-kyc-aml',
    name: 'VeriCheck KYC & Sanctions',
    monogram: 'VC',
    monogramTone: 'blue',
    shortDescription:
      'Vérification LCB-FT, criblage listes PEP/sanctions et validation de registres commerciaux.',
    fullDescription:
      'Automatisez la conformité réglementaire de vos clients particuliers et entreprises (KYB) avec interrogation en temps réel des listes de sanctions internationales et scoring de risque.',
    category: 'Authentication',
    tags: ['kyc', 'aml', 'compliance', 'identity', 'kyb'],
    providerId: 'prov-maghrebsec',
    providerName: 'MaghrebSec',
    providerHandle: '@nbenali',
    verified: true,
    protocol: 'REST',
    authMethod: 'OAuth 2.0',
    pricing: 'Paid',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.7.0',
    availableVersions: ['v1.7.0', 'v1.6.0'],
    publishedAt: '2026-09-29',
    updatedAt: 'Il y a 14 jours',
    baseUrl: 'https://kyc.maghrebsec.net/v1',
    officialSite: 'https://maghrebsec.net/vericheck',
    dataFormat: 'JSON',
    stack: 'Rust · Elasticsearch · PostgreSQL',
    supportedLanguages: ['TypeScript', 'Python', 'PHP', 'cURL'],
    latencyMs: 92,
    uptimePercent: 99.95,
    rating: 4.8,
    reviewsCount: 45,
    usersCount: 530,
    viewsCount: 6950,
    favoritesCount: 158,
    featuresList: [
      'Mise à jour horaire des listes OFAC, UE, ONU et PEP régionales',
      'Algorithme de correspondance phonétique multilingue',
    ],
    useCases: ['Ouverture de compte fintech', 'Onboarding marchands marketplace'],
    termsSummary: 'Piste d’audit exportable en PDF certifié.',
    externalLinks: [{ label: 'Sources de listes couvertes', url: 'https://maghrebsec.net/vericheck/sources' }],
    endpoints: makeStandardEndpoints('vc', 'screenings', '{"id":"scr_228","subject":"Société Kivu Horizon","risk_level":"low","matches":0}'),
    pricingPlans: DEFAULT_PLANS('VeriCheck'),
    changelog: [
      {
        version: 'v1.7.0',
        date: '2026-09-29',
        summary: 'Surveillance continue quotidienne sur profils enregistrés.',
        features: ['Option continuous_monitoring: true'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(8600, 92),
  },
  {
    slug: 'kelasi-exam-proctor',
    name: 'ExamVault Quiz & Grading',
    monogram: 'EV',
    monogramTone: 'emerald',
    shortDescription:
      'Banque de questions QCM/code, correction automatique et génération de certificats vérifiables.',
    fullDescription:
      'Intégrez des évaluations techniques et académiques dans votre LMS avec correction côté serveur, gestion de fenêtres temporelles et délivrance de badges signés OpenBadges 3.0.',
    category: 'Education',
    tags: ['quiz', 'grading', 'openbadges', 'lms', 'education'],
    providerId: 'prov-kelasi',
    providerName: 'Lubumbashi OpenStack',
    providerHandle: '@cmwamba',
    verified: false,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Free',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.2.0',
    availableVersions: ['v1.2.0', 'v1.0.0'],
    publishedAt: '2026-11-12',
    updatedAt: 'Il y a 5 jours',
    baseUrl: 'https://exam.kelasi.org/v1',
    officialSite: 'https://kelasi.org/examvault',
    dataFormat: 'JSON',
    stack: 'Python · FastAPI · PostgreSQL',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'cURL'],
    latencyMs: 55,
    uptimePercent: 99.6,
    rating: 4.7,
    reviewsCount: 29,
    usersCount: 490,
    viewsCount: 4890,
    favoritesCount: 112,
    featuresList: [
      'Tirage aléatoire pondéré par difficulté et compétence',
      'Certificats JSON-LD conformes OpenBadges 3.0',
    ],
    useCases: ['Plateformes de coding bootcamps', 'Certifications professionnelles en ligne'],
    termsSummary: 'Gratuit pour associations et universités.',
    externalLinks: [{ label: 'Spécification OpenBadges', url: 'https://kelasi.org/badges' }],
    endpoints: makeStandardEndpoints('ev', 'assessments', '{"id":"asmt_84","title":"Python Async & FastAPI","questions_count":20,"passing_score":75}'),
    pricingPlans: DEFAULT_PLANS('ExamVault'),
    changelog: [
      {
        version: 'v1.2.0',
        date: '2026-11-12',
        summary: 'Ajout des questions à réponses multiples pondérées.',
        features: ['Support scoring partial_credit'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(6400, 55),
  },
  {
    slug: 'medlink-pharmacy-stock',
    name: 'PharmaTrace Stock & Lot SOAP',
    monogram: 'PT',
    monogramTone: 'rose',
    shortDescription:
      'Traçabilité des lots pharmaceutiques, vérification de péremption et alertes de rupture via SOAP.',
    fullDescription:
      'Service SOAP destiné aux répartiteurs pharmaceutiques et systèmes hospitaliers pour tracer les numéros de lot GS1, contrôler la validité des produits et synchroniser les niveaux de stock.',
    category: 'Healthcare',
    tags: ['pharmacy', 'soap', 'gs1', 'supply-chain', 'healthcare'],
    providerId: 'prov-medlink',
    providerName: 'MedLink Health Systems',
    providerHandle: '@medlink',
    verified: true,
    protocol: 'SOAP',
    authMethod: 'Basic / mTLS',
    pricing: 'Paid',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.5.0',
    availableVersions: ['v1.5.0', 'v1.4.0'],
    publishedAt: '2026-08-18',
    updatedAt: 'Il y a 20 jours',
    baseUrl: 'https://soap.medlink-health.dev/pharmatrace/v1',
    officialSite: 'https://medlink-health.dev/pharmatrace',
    dataFormat: 'XML',
    stack: 'Java · Apache CXF · Oracle/PG',
    supportedLanguages: ['Python', 'PHP', 'cURL'],
    latencyMs: 105,
    uptimePercent: 99.95,
    rating: 4.6,
    reviewsCount: 19,
    usersCount: 230,
    viewsCount: 3820,
    favoritesCount: 68,
    featuresList: [
      'Validation des codes DataMatrix GS1-128 en temps réel',
      'Notification immédiate en cas de rappel de lot sanitaire',
    ],
    useCases: ['Interopérabilité grossistes-pharmacies', 'Contrôle de lots en hôpital'],
    termsSummary: 'Accès soumis à vérification de licence professionnelle de santé.',
    externalLinks: [{ label: 'Fichier WSDL PharmaTrace', url: 'https://medlink-health.dev/pharmatrace.wsdl' }],
    endpoints: makeStandardEndpoints('pt', 'lots', '{"id":"lot_gs1_992","gtin":"03400930000017","expiry":"2028-03-31","status":"valid"}'),
    pricingPlans: DEFAULT_PLANS('PharmaTrace'),
    changelog: [
      {
        version: 'v1.5.0',
        date: '2026-08-18',
        summary: 'Support du standard GS1 Digital Link.',
        features: ['Champ digital_link_uri dans VerifyLotResponse'],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(4100, 105),
  },
  {
    slug: 'kivu-checkout-shipping',
    name: 'AfriShip Parcels & Tariffs',
    monogram: 'AS',
    monogramTone: 'orange',
    shortDescription:
      'Calcul des tarifs d’expédition multi-transporteurs, bordereaux PDF et suivi de colis unifié.',
    fullDescription:
      'Comparez les tarifs de livraison urbaine et interurbaine, générez des étiquettes de suivi avec code-barres et recevez chaque changement d’état du colis via un format d’événement normalisé.',
    category: 'E-commerce',
    tags: ['shipping', 'logistics', 'tracking', 'labels', 'ecommerce'],
    providerId: 'prov-dakargeo',
    providerName: 'DakarGeo Studio',
    providerHandle: '@aminadiallo',
    verified: true,
    protocol: 'REST',
    authMethod: 'API Key',
    pricing: 'Freemium',
    visibility: 'Public',
    status: 'Active',
    version: 'v1.4.0',
    availableVersions: ['v1.4.0', 'v1.3.0'],
    publishedAt: '2026-11-06',
    updatedAt: 'Il y a 3 jours',
    baseUrl: 'https://ship.afrigeo.io/v1',
    officialSite: 'https://afrigeo.io/ship',
    dataFormat: 'JSON',
    stack: 'TypeScript · Node.js · PostgreSQL',
    supportedLanguages: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'Dart', 'cURL'],
    latencyMs: 62,
    uptimePercent: 99.88,
    rating: 4.8,
    reviewsCount: 51,
    usersCount: 790,
    viewsCount: 8340,
    favoritesCount: 184,
    featuresList: [
      'Devis comparatif instantané sur 14 transporteurs régionaux',
      'Génération d’étiquettes A6 thermiques ou A4 prêtes à imprimer',
    ],
    useCases: ['Calcul de frais de port au checkout', 'Portail de suivi client marque blanche'],
    termsSummary: '500 étiquettes/mois incluses gratuitement.',
    externalLinks: [{ label: 'Liste des transporteurs', url: 'https://afrigeo.io/ship/carriers' }],
    endpoints: makeStandardEndpoints('as', 'shipments', '{"id":"shp_8821","carrier":"dakar-express","eta_hours":4,"status":"in_transit","tracking_code":"DKX-99201"}'),
    pricingPlans: DEFAULT_PLANS('AfriShip'),
    changelog: [
      {
        version: 'v1.4.0',
        date: '2026-11-06',
        summary: 'Ajout des points relais et créneaux de retrait.',
        features: ['Endpoint GET /pickup-points?lat=&lng='],
        fixes: [],
        breaking: [],
      },
    ],
    analyticsSeries: makeSeries(13100, 62),
  },
];

export const INITIAL_REVIEWS_BY_SLUG: Record<string, ApiReview[]> = {
  'kongo-pay-api': [
    {
      id: 'rev-1',
      authorName: 'Amina Diallo',
      authorHandle: '@aminadiallo',
      authorInitials: 'AD',
      rating: 5,
      title: 'Intégration Mobile Money en une matinée',
      comment:
        'L’en-tête Idempotency-Key et la cohérence des statuts entre M-Pesa et Airtel Money nous ont fait gagner au moins 3 semaines de dev.',
      createdAt: '2026-11-12',
      helpfulCount: 24,
      versionTested: 'v2.4.0',
    },
    {
      id: 'rev-2',
      authorName: 'Cédric Mwamba',
      authorHandle: '@cmwamba',
      authorInitials: 'CM',
      rating: 5,
      title: 'Webhooks fiables et documentation claire',
      comment:
        'Utilisée sur Kelasi pour les frais de scolarité. Les exemples Python et TypeScript sont directement exploitables.',
      createdAt: '2026-11-03',
      helpfulCount: 15,
      versionTested: 'v2.4.0',
    },
    {
      id: 'rev-3',
      authorName: 'Nadia Benali',
      authorHandle: '@nbenali',
      authorInitials: 'NB',
      rating: 4,
      title: 'Très solide sur la signature HMAC',
      comment:
        'Excellente gestion anti-replay avec timestamp sur la v2.4. Un SDK officiel Go serait un plus appréciable.',
      createdAt: '2026-10-24',
      helpfulCount: 9,
      versionTested: 'v2.3.1',
    },
  ],
  'shield-oidc-vault': [
    {
      id: 'rev-4',
      authorName: 'Marcus K.',
      authorHandle: '@marcus.dev',
      authorInitials: 'MK',
      rating: 5,
      title: 'Latence imbattable sur l’introspection JWT',
      comment:
        '19 ms en moyenne en production, rotation JWKS transparente et aucun downtime constaté depuis 6 mois.',
      createdAt: '2026-11-10',
      helpfulCount: 31,
      versionTested: 'v4.0.1',
    },
  ],
  'dakar-geo-routing': [
    {
      id: 'rev-5',
      authorName: 'Lucas Tshibangu',
      authorHandle: '@ltshibangu',
      authorInitials: 'LT',
      rating: 5,
      title: 'Comprend enfin les adresses par points de repère',
      comment:
        'Là où d’autres géocodeurs échouent sur les quartiers périphériques, AfriGeo retourne des coordonnées exploitables à 97%.',
      createdAt: '2026-11-08',
      helpfulCount: 19,
      versionTested: 'v1.8.2',
    },
  ],
};

export const INITIAL_DISCUSSIONS_BY_SLUG: Record<string, ApiDiscussion[]> = {
  'kongo-pay-api': [
    {
      id: 'disc-1',
      authorName: 'Jean-Paul Kasongo',
      authorHandle: '@jpkasongo',
      authorInitials: 'JK',
      topic: 'Authentification',
      title: 'Comment vérifier X-KongoPay-Signature-v2 dans Express / Node.js ?',
      content:
        'Faut-il utiliser le raw body Buffer avant express.json() pour calculer le digest HMAC-SHA256 ? Mon hash ne correspond pas en local.',
      createdAt: 'Il y a 2 jours',
      replies: [
        {
          id: 'rep-1',
          authorName: 'KivuTech Labs',
          authorHandle: '@kivutech',
          authorInitials: 'KT',
          isProvider: true,
          content:
            'Oui ! Passez bien le payload brut (rawBody) précédé du timestamp `t=...,v2=...` tel que décrit dans la section Authentication de la documentation.',
          createdAt: 'Il y a 1 jour',
        },
        {
          id: 'rep-2',
          authorName: 'Jean-Paul Kasongo',
          authorHandle: '@jpkasongo',
          authorInitials: 'JK',
          content: 'Parfait, avec `express.raw({ type: "application/json" })` la signature passe du premier coup. Merci !',
          createdAt: 'Il y a 20 heures',
        },
      ],
    },
    {
      id: 'disc-2',
      authorName: 'Sarah Mbuyi',
      authorHandle: '@smbuyi',
      authorInitials: 'SM',
      topic: 'Suggestion',
      title: 'Support des paiements récurrents / mandats hebdomadaires',
      content:
        'Prévoyez-vous un endpoint de prélèvement récurrent autorisé pour les abonnements SaaS mensuels ?',
      createdAt: 'Il y a 5 jours',
      replies: [
        {
          id: 'rep-3',
          authorName: 'KivuTech Labs',
          authorHandle: '@kivutech',
          authorInitials: 'KT',
          isProvider: true,
          content:
            'C’est dans la feuille de route v2.5.0 prévue pour décembre ! Vous pouvez suivre la spec préliminaire sur notre dépôt GitHub.',
          createdAt: 'Il y a 4 jours',
        },
      ],
    },
  ],
};

export const INITIAL_COLLECTIONS: ApiCollection[] = [
  {
    id: 'col-payments',
    name: 'My Payment APIs',
    description: 'Passerelles Mobile Money, conversion de devises et facturation électronique pour nos projets fintech.',
    accent: 'blue',
    apiSlugs: ['kongo-pay-api', 'kivu-ledger-fx', 'kongo-invoice-soap'],
    updatedAt: 'Il y a 2 jours',
  },
  {
    id: 'col-ai',
    name: 'AI Projects',
    description: 'Briques OCR, vision documentaire et traduction multilingue pour nos assistants et workflows KYC.',
    accent: 'indigo',
    apiSlugs: ['nexus-vision-ocr', 'afro-translate-llm'],
    updatedAt: 'Il y a 4 jours',
  },
  {
    id: 'col-backend',
    name: 'Backend Development',
    description: 'Socle technique récurrent : authentification OIDC, stockage edge, audit OpenAPI et génération PDF.',
    accent: 'orange',
    apiSlugs: ['shield-oidc-vault', 'openapi-guard-linter', 'sahel-object-vault', 'sangisa-pdf-forge'],
    updatedAt: 'Hier',
  },
  {
    id: 'col-geo',
    name: 'Geolocation Services',
    description: 'Services de géocodage, télémétrie flotte et tarification d’expédition pour la logistique urbaine.',
    accent: 'emerald',
    apiSlugs: ['dakar-geo-routing', 'fleet-pulse-telemetry', 'kivu-checkout-shipping'],
    updatedAt: 'Il y a 6 jours',
  },
];

export const INITIAL_SAVED_REQUESTS: SavedPlaygroundRequest[] = [
  {
    id: 'req-saved-1',
    name: 'KongoPay — Initier paiement Airtel',
    apiSlug: 'kongo-pay-api',
    method: 'POST',
    url: 'https://api.kongopay.dev/v2/payments/initiate',
    params: [{ id: 'p-1', key: 'sandbox', value: 'true', enabled: true }],
    headers: [
      { id: 'h-1', key: 'Content-Type', value: 'application/json', enabled: true },
      { id: 'h-2', key: 'Idempotency-Key', value: 'kp-991a-410c', enabled: true },
    ],
    authType: 'bearer',
    authToken: 'sk_test_sangisa_kongopay_9821',
    apiKeyName: 'X-API-Key',
    bodyType: 'json',
    bodyContent:
      '{\n  "provider": "airtel_money",\n  "phone": "+243812345678",\n  "amount": "45.50",\n  "currency": "USD",\n  "reference": "CMD-2026-8841"\n}',
    savedAt: 'Il y a 2 heures',
  },
  {
    id: 'req-saved-2',
    name: 'AfriGeo — Géocoder Dakar Plateau',
    apiSlug: 'dakar-geo-routing',
    method: 'GET',
    url: 'https://geo.afrigeo.io/v1/geocode',
    params: [
      { id: 'p-2', key: 'q', value: 'Rue Carnot Plateau Dakar', enabled: true },
      { id: 'p-3', key: 'limit', value: '5', enabled: true },
    ],
    headers: [{ id: 'h-3', key: 'Accept', value: 'application/json', enabled: true }],
    authType: 'apikey',
    authToken: 'ag_live_demo_7712c',
    apiKeyName: 'X-API-Key',
    bodyType: 'none',
    bodyContent: '',
    savedAt: 'Hier',
  },
  {
    id: 'req-saved-3',
    name: 'OIDC Vault — Lister les jetons',
    apiSlug: 'shield-oidc-vault',
    method: 'GET',
    url: 'https://auth.maghrebsec.net/v4/tokens',
    params: [{ id: 'p-4', key: 'status', value: 'active', enabled: true }],
    headers: [{ id: 'h-4', key: 'Accept', value: 'application/json', enabled: true }],
    authType: 'bearer',
    authToken: 'oidc_admin_demo_token',
    apiKeyName: 'X-API-Key',
    bodyType: 'none',
    bodyContent: '',
    savedAt: 'Il y a 3 jours',
  },
];
