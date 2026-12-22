import { CURRENT_USER, SUGGESTED_DEVELOPERS, type Developer } from '@/data/sangisaData';

export type PresenceStatus = 'online' | 'idle' | 'dnd' | 'offline';

export type MemberRole = 'Administrateur' | 'Modérateur' | 'Membre';

export type ChannelType = 'text' | 'voice' | 'announcement';

export type CommunityCategorySlug =
  | 'Développement web'
  | 'Intelligence artificielle'
  | 'Cybersécurité'
  | 'Réseaux et télécommunications'
  | 'Programmation mobile'
  | 'Design UI/UX'
  | 'Entrepreneuriat'
  | 'Informatique générale';

export const EXCHANGE_CATEGORIES: CommunityCategorySlug[] = [
  'Développement web',
  'Intelligence artificielle',
  'Cybersécurité',
  'Réseaux et télécommunications',
  'Programmation mobile',
  'Design UI/UX',
  'Entrepreneuriat',
  'Informatique générale',
];

export const QUICK_EMOJIS = ['👍', '🔥', '🚀', '❤️', '👏', '💡', '🎉', '👀', '✅', '💻'];

export interface ExchangeMember {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarTone: Developer['avatarTone'];
  status: PresenceStatus;
  customStatus?: string;
  title: string;
  organization: string;
  location?: string;
  bio: string;
  joinedAt: string;
  isFriend: boolean;
}

export interface ExchangeAttachment {
  id: string;
  name: string;
  size: string;
  kind: 'image' | 'code' | 'document';
  previewText?: string;
}

export interface ExchangeReaction {
  emoji: string;
  count: number;
  reactedByMe: boolean;
}

export interface ExchangeMessage {
  id: string;
  channelId: string;
  authorId: string;
  content: string;
  createdAt: string;
  edited?: boolean;
  pinned?: boolean;
  replyToId?: string;
  attachments?: ExchangeAttachment[];
  reactions: ExchangeReaction[];
}

export interface ExchangeChannel {
  id: string;
  name: string;
  type: ChannelType;
  topic: string;
  unreadCount?: number;
  voiceParticipants?: string[];
}

export interface ExchangeChannelCategory {
  id: string;
  name: string;
  collapsed?: boolean;
  channels: ExchangeChannel[];
}

export interface ExchangeCommunity {
  id: string;
  name: string;
  monogram: string;
  tone: 'blue' | 'orange' | 'emerald' | 'slate' | 'indigo';
  description: string;
  category: CommunityCategorySlug;
  visibility: 'Public' | 'Privé';
  joined: boolean;
  isPopular?: boolean;
  isRecent?: boolean;
  isSuggested?: boolean;
  memberCount: number;
  inviteCode: string;
  categories: ExchangeChannelCategory[];
  memberIds: string[];
  memberRoles: Record<string, MemberRole>;
}

export interface PrivateConversation {
  id: string;
  kind: 'dm' | 'group';
  name?: string;
  groupTone?: 'blue' | 'orange' | 'emerald' | 'slate' | 'indigo';
  participantIds: string[];
  pinned?: boolean;
  hidden?: boolean;
  unreadCount?: number;
  lastMessageAt: string;
}

export const EXCHANGE_MEMBERS: ExchangeMember[] = [
  {
    id: CURRENT_USER.id,
    name: CURRENT_USER.name,
    handle: CURRENT_USER.handle,
    initials: CURRENT_USER.initials,
    avatarTone: CURRENT_USER.avatarTone,
    status: 'online',
    customStatus: 'Travaille sur KongoPay OpenAPI v2.4',
    title: CURRENT_USER.role,
    organization: CURRENT_USER.organization,
    location: CURRENT_USER.location,
    bio: CURRENT_USER.bio,
    joinedAt: 'Janvier 2025',
    isFriend: false,
  },
  {
    id: SUGGESTED_DEVELOPERS[0].id,
    name: SUGGESTED_DEVELOPERS[0].name,
    handle: SUGGESTED_DEVELOPERS[0].handle,
    initials: SUGGESTED_DEVELOPERS[0].initials,
    avatarTone: SUGGESTED_DEVELOPERS[0].avatarTone,
    status: 'online',
    customStatus: 'Optimisation index PostGIS GiST',
    title: SUGGESTED_DEVELOPERS[0].role,
    organization: SUGGESTED_DEVELOPERS[0].organization,
    location: SUGGESTED_DEVELOPERS[0].location,
    bio: SUGGESTED_DEVELOPERS[0].bio,
    joinedAt: 'Février 2025',
    isFriend: true,
  },
  {
    id: SUGGESTED_DEVELOPERS[1].id,
    name: SUGGESTED_DEVELOPERS[1].name,
    handle: SUGGESTED_DEVELOPERS[1].handle,
    initials: SUGGESTED_DEVELOPERS[1].initials,
    avatarTone: SUGGESTED_DEVELOPERS[1].avatarTone,
    status: 'idle',
    customStatus: 'Tests Celery sur Kelasi',
    title: SUGGESTED_DEVELOPERS[1].role,
    organization: SUGGESTED_DEVELOPERS[1].organization,
    location: SUGGESTED_DEVELOPERS[1].location,
    bio: SUGGESTED_DEVELOPERS[1].bio,
    joinedAt: 'Mars 2025',
    isFriend: true,
  },
  {
    id: SUGGESTED_DEVELOPERS[2].id,
    name: SUGGESTED_DEVELOPERS[2].name,
    handle: SUGGESTED_DEVELOPERS[2].handle,
    initials: SUGGESTED_DEVELOPERS[2].initials,
    avatarTone: SUGGESTED_DEVELOPERS[2].avatarTone,
    status: 'dnd',
    customStatus: 'Audit sécurité OAuth2 / OIDC',
    title: SUGGESTED_DEVELOPERS[2].role,
    organization: SUGGESTED_DEVELOPERS[2].organization,
    location: SUGGESTED_DEVELOPERS[2].location,
    bio: SUGGESTED_DEVELOPERS[2].bio,
    joinedAt: 'Janvier 2025',
    isFriend: true,
  },
  {
    id: 'dev-5',
    name: 'Kévin Mukendi',
    handle: '@kmukendi',
    initials: 'KM',
    avatarTone: 'indigo',
    status: 'online',
    customStatus: 'Migration React 19 & Tailwind v4',
    title: 'Frontend & Design Engineer',
    organization: 'Sangisa Studio',
    location: 'Kinshasa, RDC',
    bio: 'Design systems accessibles, interfaces temps réel et animations fluides.',
    joinedAt: 'Avril 2025',
    isFriend: false,
  },
  {
    id: 'dev-6',
    name: 'Salma El Idrissi',
    handle: '@salma_ai',
    initials: 'SE',
    avatarTone: 'amber',
    status: 'online',
    customStatus: 'RAG multilingue & évaluation LLM',
    title: 'ML & NLP Engineer',
    organization: 'Atlas AI Lab',
    location: 'Rabat, Maroc',
    bio: 'Traitement du langage naturel, indexation vectorielle et déploiement vLLM.',
    joinedAt: 'Mai 2025',
    isFriend: false,
  },
  {
    id: 'dev-7',
    name: 'Brice Ndong',
    handle: '@bricendong',
    initials: 'BN',
    avatarTone: 'slate',
    status: 'offline',
    title: 'Ingénieur Réseaux & SRE',
    organization: 'AfriNet Backbone',
    location: 'Libreville, Gabon',
    bio: 'Automatisation Ansible, BGP, WireGuard et supervision Prometheus.',
    joinedAt: 'Juin 2025',
    isFriend: false,
  },
  {
    id: 'dev-8',
    name: 'Fatou Sow',
    handle: '@fatousow',
    initials: 'FS',
    avatarTone: 'emerald',
    status: 'offline',
    title: 'Développeuse Flutter & Kotlin',
    organization: 'Teranga Mobile',
    location: 'Dakar, Sénégal',
    bio: 'Applications offline-first, synchronisation SQLite et UX mobile.',
    joinedAt: 'Juillet 2025',
    isFriend: true,
  },
];

export const INITIAL_COMMUNITIES: ExchangeCommunity[] = [
  {
    id: 'srv-python-africa',
    name: 'Python & Django Lab',
    monogram: 'PD',
    tone: 'blue',
    description:
      'Communauté dédiée au backend Python, Django REST Framework, FastAPI, Celery et architectures API scalables.',
    category: 'Développement web',
    visibility: 'Public',
    joined: true,
    isPopular: true,
    memberCount: 1284,
    inviteCode: 'sangisa.gg/python-django',
    memberIds: ['dev-1', 'dev-2', 'dev-3', 'dev-4', 'dev-5', 'dev-6', 'dev-7', 'dev-8'],
    memberRoles: {
      'dev-1': 'Administrateur',
      'dev-4': 'Modérateur',
      'dev-3': 'Modérateur',
      'dev-2': 'Membre',
      'dev-5': 'Membre',
      'dev-6': 'Membre',
      'dev-7': 'Membre',
      'dev-8': 'Membre',
    },
    categories: [
      {
        id: 'cat-general',
        name: '📌 GÉNÉRAL',
        collapsed: false,
        channels: [
          {
            id: 'ch-bienvenue',
            name: 'bienvenue',
            type: 'text',
            topic: 'Présentez-vous, partagez votre stack et découvrez les règles de la communauté.',
          },
          {
            id: 'ch-annonces',
            name: 'annonces',
            type: 'announcement',
            topic: 'Mises à jour majeures Django, DRF, FastAPI et événements de la communauté.',
            unreadCount: 2,
          },
          {
            id: 'ch-discussions',
            name: 'discussions-générales',
            type: 'text',
            topic: 'Échanges libres autour du génie logiciel, de l’écosystème Python et des retours terrain.',
          },
          {
            id: 'ch-vocal-lounge',
            name: 'Lounge vocal café',
            type: 'voice',
            topic: 'Salon vocal informel pour échanger entre développeurs.',
            voiceParticipants: ['dev-2', 'dev-5'],
          },
        ],
      },
      {
        id: 'cat-dev',
        name: '💻 DÉVELOPPEMENT',
        collapsed: false,
        channels: [
          {
            id: 'ch-frontend',
            name: 'frontend',
            type: 'text',
            topic: 'Next.js, React, TypeScript, Tailwind CSS et intégration de clients OpenAPI.',
          },
          {
            id: 'ch-backend',
            name: 'backend',
            type: 'text',
            topic: 'Django REST, FastAPI, idempotence, webhooks signés et performances PostgreSQL.',
            unreadCount: 3,
          },
          {
            id: 'ch-mobile',
            name: 'mobile',
            type: 'text',
            topic: 'Flutter, React Native, synchronisation offline-first et SDK paiement mobile.',
          },
          {
            id: 'ch-ia',
            name: 'intelligence-artificielle',
            type: 'text',
            topic: 'LLM, RAG, extraction OCR et évaluation de modèles en production.',
          },
        ],
      },
      {
        id: 'cat-entraide',
        name: '🤝 ENTRAIDE',
        collapsed: false,
        channels: [
          {
            id: 'ch-questions',
            name: 'questions',
            type: 'text',
            topic: 'Posez vos blocages techniques avec un extrait minimal reproductible.',
          },
          {
            id: 'ch-ressources',
            name: 'partage-de-ressources',
            type: 'text',
            topic: 'Articles, dépôts open-source, checklists de déploiement et documentations.',
          },
          {
            id: 'ch-projets',
            name: 'projets',
            type: 'text',
            topic: 'Présentez vos avancées, demandez des retours ou cherchez des testeurs.',
          },
          {
            id: 'ch-vocal-pair',
            name: 'Pair Programming #1',
            type: 'voice',
            topic: 'Session d’entraide et revue de code en direct.',
            voiceParticipants: ['dev-3'],
          },
        ],
      },
    ],
  },
  {
    id: 'srv-nextjs-ui',
    name: 'Next.js & UI Studio',
    monogram: 'NX',
    tone: 'indigo',
    description:
      'Architecture App Router, TypeScript strict, accessibilité WCAG et design systems modernes.',
    category: 'Design UI/UX',
    visibility: 'Public',
    joined: true,
    isPopular: true,
    memberCount: 940,
    inviteCode: 'sangisa.gg/nextjs-ui',
    memberIds: ['dev-1', 'dev-2', 'dev-5', 'dev-8'],
    memberRoles: {
      'dev-5': 'Administrateur',
      'dev-1': 'Modérateur',
      'dev-2': 'Membre',
      'dev-8': 'Membre',
    },
    categories: [
      {
        id: 'cat-nx-gen',
        name: '📌 GÉNÉRAL',
        collapsed: false,
        channels: [
          {
            id: 'ch-nx-annonces',
            name: 'annonces-ui',
            type: 'announcement',
            topic: 'Nouveautés React 19, Tailwind CSS v4 et kits d’interface Sangisa.',
          },
          {
            id: 'ch-nx-showcase',
            name: 'vitrine-interfaces',
            type: 'text',
            topic: 'Partagez vos maquettes et composants interactifs pour recevoir des avis constructifs.',
            unreadCount: 1,
          },
        ],
      },
      {
        id: 'cat-nx-tech',
        name: '🎨 DESIGN & CODE',
        collapsed: false,
        channels: [
          {
            id: 'ch-nx-tokens',
            name: 'design-systems',
            type: 'text',
            topic: 'Variables CSS, thèmes sombres/clairs, typographie et espacements.',
          },
          {
            id: 'ch-nx-vocal',
            name: 'Revue Design Hebdo',
            type: 'voice',
            topic: 'Critique design et ergonomie tous les jeudis.',
            voiceParticipants: [],
          },
        ],
      },
    ],
  },
  {
    id: 'srv-sec-openapi',
    name: 'CyberSec & OpenAPI',
    monogram: 'CS',
    tone: 'emerald',
    description:
      'Sécurisation d’API, OAuth2/OIDC, audit OWASP Top 10, signature de webhooks et Zero-Trust.',
    category: 'Cybersécurité',
    visibility: 'Privé',
    joined: true,
    isSuggested: true,
    memberCount: 512,
    inviteCode: 'sangisa.gg/cybersec-vip',
    memberIds: ['dev-1', 'dev-4', 'dev-7'],
    memberRoles: {
      'dev-4': 'Administrateur',
      'dev-1': 'Modérateur',
      'dev-7': 'Membre',
    },
    categories: [
      {
        id: 'cat-cs-1',
        name: '🛡️ VEILLE & AUDIT',
        collapsed: false,
        channels: [
          {
            id: 'ch-cs-cve',
            name: 'alertes-sécurité',
            type: 'announcement',
            topic: 'Bulletins critiques sur OAuth2, JWT, dépendances npm et PyPI.',
          },
          {
            id: 'ch-cs-owasp',
            name: 'audit-openapi',
            type: 'text',
            topic: 'Revue de schémas OpenAPI 3.1 et tests d’autorisation BOLA/IDOR.',
          },
        ],
      },
    ],
  },
  {
    id: 'srv-ai-francophone',
    name: 'AI & LLM Builders',
    monogram: 'IA',
    tone: 'orange',
    description:
      'Agents autonomes, pipelines RAG, fine-tuning open-weights, évaluation et MLOps en production.',
    category: 'Intelligence artificielle',
    visibility: 'Public',
    joined: false,
    isPopular: true,
    isSuggested: true,
    memberCount: 1620,
    inviteCode: 'sangisa.gg/ai-builders',
    memberIds: ['dev-6', 'dev-2', 'dev-4'],
    memberRoles: {
      'dev-6': 'Administrateur',
      'dev-2': 'Membre',
      'dev-4': 'Membre',
    },
    categories: [
      {
        id: 'cat-ai-1',
        name: '🧠 RECHERCHE & PRATIQUE',
        collapsed: false,
        channels: [
          {
            id: 'ch-ai-general',
            name: 'discussions-llm',
            type: 'text',
            topic: 'Comparatifs de modèles, latence d’inférence et quantification.',
          },
          {
            id: 'ch-ai-rag',
            name: 'rag-et-vecteurs',
            type: 'text',
            topic: 'pgvector, chunking hybride et évaluation de pertinence.',
          },
        ],
      },
    ],
  },
  {
    id: 'srv-netops',
    name: 'NetOps & Cloud Infra',
    monogram: 'NO',
    tone: 'slate',
    description:
      'Administration systèmes Linux, Kubernetes, BGP, VPN WireGuard et observabilité Grafana/Prometheus.',
    category: 'Réseaux et télécommunications',
    visibility: 'Public',
    joined: false,
    isRecent: true,
    memberCount: 418,
    inviteCode: 'sangisa.gg/netops-infra',
    memberIds: ['dev-7', 'dev-4'],
    memberRoles: {
      'dev-7': 'Administrateur',
      'dev-4': 'Membre',
    },
    categories: [
      {
        id: 'cat-no-1',
        name: '🌐 RÉSEAUX & INFRA',
        collapsed: false,
        channels: [
          {
            id: 'ch-no-gen',
            name: 'architecture-réseau',
            type: 'text',
            topic: 'Topologies multi-régions, CDN et résilience DNS.',
          },
        ],
      },
    ],
  },
  {
    id: 'srv-mobile-craft',
    name: 'Mobile Craft & Offline',
    monogram: 'MC',
    tone: 'emerald',
    description:
      'Flutter, Dart, Kotlin Multiplatform, synchronisation locale et UX adaptée aux réseaux contraints.',
    category: 'Programmation mobile',
    visibility: 'Public',
    joined: false,
    isPopular: true,
    isRecent: true,
    memberCount: 785,
    inviteCode: 'sangisa.gg/mobile-craft',
    memberIds: ['dev-8', 'dev-2'],
    memberRoles: {
      'dev-8': 'Administrateur',
      'dev-2': 'Membre',
    },
    categories: [
      {
        id: 'cat-mc-1',
        name: '📱 MOBILE',
        collapsed: false,
        channels: [
          {
            id: 'ch-mc-gen',
            name: 'flutter-et-dart',
            type: 'text',
            topic: 'State management, SQLite local et performances à 60 fps.',
          },
        ],
      },
    ],
  },
  {
    id: 'srv-founders',
    name: 'Tech Founders & SaaS',
    monogram: 'TF',
    tone: 'orange',
    description:
      'Lancement de produits B2B, monétisation d’API, modèle freemium et retours d’entrepreneurs tech.',
    category: 'Entrepreneuriat',
    visibility: 'Public',
    joined: false,
    isRecent: true,
    isSuggested: true,
    memberCount: 615,
    inviteCode: 'sangisa.gg/tech-founders',
    memberIds: ['dev-2', 'dev-3'],
    memberRoles: {
      'dev-2': 'Administrateur',
      'dev-3': 'Membre',
    },
    categories: [
      {
        id: 'cat-tf-1',
        name: '🚀 PRODUIT & BUSINESS',
        collapsed: false,
        channels: [
          {
            id: 'ch-tf-gen',
            name: 'lancement-saas',
            type: 'text',
            topic: 'Pricing API, acquisition des premiers clients et documentation produit.',
          },
        ],
      },
    ],
  },
  {
    id: 'srv-cs-general',
    name: 'Fondamentaux & Algos',
    monogram: 'FA',
    tone: 'blue',
    description:
      'Structures de données, systèmes distribués, bases de données relationnelles et entraide générale.',
    category: 'Informatique générale',
    visibility: 'Public',
    joined: false,
    isSuggested: true,
    memberCount: 1090,
    inviteCode: 'sangisa.gg/fondamentaux',
    memberIds: ['dev-3', 'dev-5', 'dev-6'],
    memberRoles: {
      'dev-3': 'Administrateur',
      'dev-5': 'Membre',
      'dev-6': 'Membre',
    },
    categories: [
      {
        id: 'cat-fa-1',
        name: '📘 ALGORITHMIQUE',
        collapsed: false,
        channels: [
          {
            id: 'ch-fa-gen',
            name: 'entraide-générale',
            type: 'text',
            topic: 'Complexité, SQL avancé, Git et bonnes pratiques d’ingénierie.',
          },
        ],
      },
    ],
  },
];

export const INITIAL_PRIVATE_CONVERSATIONS: PrivateConversation[] = [
  {
    id: 'dm-amina',
    kind: 'dm',
    participantIds: ['dev-1', 'dev-2'],
    pinned: true,
    unreadCount: 1,
    lastMessageAt: '10:42',
  },
  {
    id: 'dm-nadia',
    kind: 'dm',
    participantIds: ['dev-1', 'dev-4'],
    pinned: false,
    unreadCount: 0,
    lastMessageAt: 'Hier',
  },
  {
    id: 'dm-cedric',
    kind: 'dm',
    participantIds: ['dev-1', 'dev-3'],
    pinned: false,
    unreadCount: 0,
    lastMessageAt: 'Mar.',
  },
  {
    id: 'grp-kongopay',
    kind: 'group',
    name: 'Équipe KongoPay v2.4',
    groupTone: 'blue',
    participantIds: ['dev-1', 'dev-3', 'dev-4'],
    pinned: true,
    unreadCount: 2,
    lastMessageAt: '11:15',
  },
  {
    id: 'grp-ui-guild',
    kind: 'group',
    name: 'Guilde UI & OpenAPI',
    groupTone: 'orange',
    participantIds: ['dev-1', 'dev-2', 'dev-5'],
    pinned: false,
    unreadCount: 0,
    lastMessageAt: 'Lun.',
  },
];

export const INITIAL_MESSAGES: ExchangeMessage[] = [
  // #backend (Python & Django Lab)
  {
    id: 'msg-1',
    channelId: 'ch-backend',
    authorId: 'dev-4',
    createdAt: "Aujourd'hui à 09:18",
    content:
      "Bonjour l'équipe ! Pour ceux qui utilisent drf-spectacular avec des webhooks signés HMAC, pensez à documenter le header X-Sangisa-Signature dans un OpenApiExtension pour que les SDK générés le typent proprement.",
    pinned: true,
    reactions: [
      { emoji: '🚀', count: 6, reactedByMe: true },
      { emoji: '👍', count: 4, reactedByMe: false },
    ],
  },
  {
    id: 'msg-2',
    channelId: 'ch-backend',
    authorId: 'dev-1',
    createdAt: "Aujourd'hui à 09:24",
    replyToId: 'msg-1',
    content:
      "Excellente remarque Nadia ! On vient justement de publier l'exemple complet sur KongoPay v2.4.0 avec vérification anti-rejeu sur fenêtre de 5 minutes.",
    attachments: [
      {
        id: 'att-1',
        name: 'verify_hmac_webhook.py',
        size: '1,4 Ko · Python',
        kind: 'code',
        previewText:
          'expected = hmac.new(secret, f"{ts}.{raw_body}".encode(), hashlib.sha256).hexdigest()',
      },
    ],
    reactions: [
      { emoji: '🔥', count: 5, reactedByMe: false },
      { emoji: '✅', count: 3, reactedByMe: true },
    ],
  },
  {
    id: 'msg-3',
    channelId: 'ch-backend',
    authorId: 'dev-3',
    createdAt: "Aujourd'hui à 10:05",
    content:
      'Je viens d’intégrer ce snippet sur Scolarité Core API et les tests de charge passent sans aucune désynchronisation.',
    reactions: [{ emoji: '👏', count: 2, reactedByMe: false }],
  },

  // #bienvenue
  {
    id: 'msg-4',
    channelId: 'ch-bienvenue',
    authorId: 'dev-1',
    createdAt: 'Hier à 14:00',
    pinned: true,
    content:
      'Bienvenue dans Python & Django Lab ! Présentez votre domaine d’activité, vos projets en cours et rejoignez les salons #backend, #frontend ou #questions selon vos besoins.',
    reactions: [{ emoji: '🎉', count: 14, reactedByMe: true }],
  },

  // #annonces
  {
    id: 'msg-5',
    channelId: 'ch-annonces',
    authorId: 'dev-4',
    createdAt: "Aujourd'hui à 08:30",
    pinned: true,
    content:
      '📢 Atelier communautaire vendredi à 18h00 UTC dans le salon vocal Pair Programming #1 : « Sécuriser vos API REST de bout en bout avec OpenAPI 3.1 et OAuth2 ».',
    attachments: [
      {
        id: 'att-2',
        name: 'Programme_Atelier_OpenAPI_Sec.pdf',
        size: '420 Ko · Document',
        kind: 'document',
      },
    ],
    reactions: [
      { emoji: '📅', count: 9, reactedByMe: false },
      { emoji: '🚀', count: 11, reactedByMe: true },
    ],
  },

  // #frontend
  {
    id: 'msg-6',
    channelId: 'ch-frontend',
    authorId: 'dev-5',
    createdAt: "Aujourd'hui à 10:12",
    content:
      'Astuce React 19 + TypeScript : gardez vos états de filtrage locaux légers et utilisez tabular-nums sur tous les compteurs d’API et latences.',
    reactions: [{ emoji: '💡', count: 4, reactedByMe: true }],
  },

  // #vitrine-interfaces
  {
    id: 'msg-7',
    channelId: 'ch-nx-showcase',
    authorId: 'dev-5',
    createdAt: "Aujourd'hui à 11:02",
    content:
      'Voici un aperçu de notre nouveau panneau d’échange modulaire inspiré des messageries communautaires multi-panneaux.',
    attachments: [
      {
        id: 'att-3',
        name: 'mockup-echanges-dark-theme.png',
        size: '860 Ko · Maquette UI',
        kind: 'image',
        previewText: 'Aperçu grille 3 colonnes · Communautés + Salons + Chat + Membres',
      },
    ],
    reactions: [{ emoji: '❤️', count: 7, reactedByMe: false }],
  },

  // DM avec Amina Diallo
  {
    id: 'msg-dm-1',
    channelId: 'dm-amina',
    authorId: 'dev-2',
    createdAt: "Aujourd'hui à 10:38",
    content:
      'Salut Jonas ! Est-ce que tu as pu tester le nouvel endpoint de géocodage batch sur AfriGeo v1.8 ?',
    reactions: [],
  },
  {
    id: 'msg-dm-2',
    channelId: 'dm-amina',
    authorId: 'dev-1',
    createdAt: "Aujourd'hui à 10:42",
    replyToId: 'msg-dm-1',
    content:
      'Oui, testé ce matin avec 250 adresses de Kinshasa : 42 ms de latence médiane, impressionnant ! Je partage mon retour sur #projets.',
    reactions: [{ emoji: '🚀', count: 1, reactedByMe: false }],
  },

  // DM avec Nadia Benali
  {
    id: 'msg-dm-3',
    channelId: 'dm-nadia',
    authorId: 'dev-4',
    createdAt: 'Hier à 17:20',
    content:
      'Merci pour le jeu de tests OpenAPI de KongoPay, ça m’a permis de valider deux règles BOLA sur OpenAPI Guard CLI.',
    reactions: [{ emoji: '🤝', count: 1, reactedByMe: true }],
  },

  // Groupe privé Équipe KongoPay v2.4
  {
    id: 'msg-grp-1',
    channelId: 'grp-kongopay',
    authorId: 'dev-3',
    createdAt: "Aujourd'hui à 11:08",
    content:
      'Les webhooks de test sur l’environnement staging Kelasi renvoient bien 200 OK avec la nouvelle signature.',
    reactions: [{ emoji: '✅', count: 2, reactedByMe: true }],
  },
  {
    id: 'msg-grp-2',
    channelId: 'grp-kongopay',
    authorId: 'dev-4',
    createdAt: "Aujourd'hui à 11:15",
    content:
      'Parfait ! On passe le tag v2.4.1 en fin d’après-midi une fois la rotation de clé JWKS vérifiée.',
    reactions: [{ emoji: '🔥', count: 2, reactedByMe: false }],
  },
];
