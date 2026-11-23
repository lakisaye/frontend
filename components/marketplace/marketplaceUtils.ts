import type {
  ApiEndpointSpec,
  HttpMethod,
  KeyValuePair,
  MarketplaceApi,
} from '@/data/marketplaceData';

export type CodeExampleLanguage =
  | 'JavaScript'
  | 'TypeScript'
  | 'Python'
  | 'PHP'
  | 'Dart'
  | 'cURL';

export const CODE_LANGUAGES: CodeExampleLanguage[] = [
  'JavaScript',
  'TypeScript',
  'Python',
  'PHP',
  'Dart',
  'cURL',
];

export const HTTP_METHOD_BADGE: Record<HttpMethod, string> = {
  GET: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-blue-300',
  POST: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
  PUT: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300',
  PATCH: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800/70 dark:bg-violet-950/60 dark:text-violet-300',
  DELETE: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
};

export const HTTP_METHOD_TEXT: Record<HttpMethod, string> = {
  GET: 'text-blue-700 dark:text-blue-400',
  POST: 'text-emerald-700 dark:text-emerald-400',
  PUT: 'text-amber-700 dark:text-amber-400',
  PATCH: 'text-violet-700 dark:text-violet-400',
  DELETE: 'text-rose-700 dark:text-rose-400',
};

export function formatCompactNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1).replace('.', ',')}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1).replace('.', ',')}k`;
  }
  return String(value);
}

export function slugifyApiName(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `custom-api-${Date.now()}`
  );
}

export function buildCodeExample(
  api: MarketplaceApi,
  endpoint: ApiEndpointSpec | undefined,
  lang: CodeExampleLanguage,
): string {
  const method = endpoint?.method ?? 'GET';
  const path = endpoint?.path ?? '/items';
  const fullUrl = `${api.baseUrl.replace(/\/$/, '')}${path.replace('{id}', 'res_01j8x2k')}`;
  const authHeaderName =
    api.authMethod === 'API Key' ? 'X-API-Key' : 'Authorization';
  const authHeaderValue =
    api.authMethod === 'API Key'
      ? 'sk_live_sangisa_votre_cle'
      : 'Bearer eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9...';
  const body =
    endpoint?.requestExample ??
    '{\n  "reference": "SANGISA-2026-01",\n  "mode": "sandbox"\n}';
  const hasBody = method === 'POST' || method === 'PUT' || method === 'PATCH';

  switch (lang) {
    case 'JavaScript':
      return `const response = await fetch('${fullUrl}', {
  method: '${method}',
  headers: {
    '${authHeaderName}': '${authHeaderValue}',
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }${hasBody ? `,\n  body: JSON.stringify(${body.replace(/\n/g, '\n  ')})` : ''}
});

if (!response.ok) {
  throw new Error(\`Erreur API (\${response.status})\`);
}

const data = await response.json();
console.log(data);`;

    case 'TypeScript':
      return `interface ApiResponse {
  status?: string;
  data?: unknown;
}

export async function call${api.monogram}Endpoint(): Promise<ApiResponse> {
  const res = await fetch('${fullUrl}', {
    method: '${method}',
    headers: {
      '${authHeaderName}': process.env.SANGISA_API_TOKEN ?? '${authHeaderValue}',
      'Content-Type': 'application/json',
    }${hasBody ? `,\n    body: JSON.stringify(${body.replace(/\n/g, '\n    ')})` : ''},
  });

  if (!res.ok) {
    throw new Error(\`[${api.name}] HTTP \${res.status}\`);
  }

  return (await res.json()) as ApiResponse;
}`;

    case 'Python':
      return `import os
import requests

url = "${fullUrl}"
headers = {
    "${authHeaderName}": os.getenv("API_TOKEN", "${authHeaderValue}"),
    "Content-Type": "application/json",
    "Accept": "application/json",
}
${hasBody ? `payload = ${body.replace(/true/g, 'True').replace(/false/g, 'False').replace(/null/g, 'None')}\n\nresponse = requests.request("${method}", url, headers=headers, json=payload, timeout=15)` : `\nresponse = requests.request("${method}", url, headers=headers, timeout=15)`}
response.raise_for_status()
print(response.json())`;

    case 'PHP':
      return `<?php

$ch = curl_init("${fullUrl}");
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CUSTOMREQUEST  => "${method}",
    CURLOPT_HTTPHEADER     => [
        "${authHeaderName}: ${authHeaderValue}",
        "Content-Type: application/json",
        "Accept: application/json"
    ],${hasBody ? `\n    CURLOPT_POSTFIELDS     => json_encode(${body.replace(/{/g, '[').replace(/}/g, ']').replace(/:/g, ' =>')}),` : ''}
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "HTTP {$httpCode}: " . $response . PHP_EOL;`;

    case 'Dart':
      return `import 'dart:convert';
import 'package:http/http.dart' as http;

Future<void> call${api.monogram}Api() async {
  final uri = Uri.parse('${fullUrl}');
  final headers = {
    '${authHeaderName}': '${authHeaderValue}',
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  final response = await http.${method.toLowerCase()}(
    uri,
    headers: headers,${hasBody ? `\n    body: jsonEncode(${body.replace(/\n/g, '\n    ')}),` : ''}
  );

  if (response.statusCode >= 200 && response.statusCode < 300) {
    print(jsonDecode(response.body));
  } else {
    throw Exception('Erreur HTTP \${response.statusCode}');
  }
}`;

    case 'cURL':
    default:
      return `curl -X ${method} "${fullUrl}" \\
  -H "${authHeaderName}: ${authHeaderValue}" \\
  -H "Accept: application/json"${hasBody ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '${body.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim()}'` : ''}`;
  }
}

export interface SimulatedHttpResponse {
  statusCode: number;
  statusText: string;
  durationMs: number;
  sizeBytes: number;
  headers: Record<string, string>;
  body: string;
  isError: boolean;
}

export function simulatePlaygroundResponse(input: {
  method: HttpMethod;
  url: string;
  params: KeyValuePair[];
  headers: KeyValuePair[];
  authType: 'none' | 'bearer' | 'apikey' | 'basic';
  authToken: string;
  bodyContent: string;
  matchedApi?: MarketplaceApi;
}): SimulatedHttpResponse {
  const { method, url, params, authType, authToken, bodyContent, matchedApi } = input;
  const activeParams = params.filter((p) => p.enabled && p.key.trim());
  const baseLatency = matchedApi?.latencyMs ?? 54;
  const jitter = Math.floor(Math.random() * 24) - 8;
  const durationMs = Math.max(14, baseLatency + jitter);

  const normalizedUrl = url.trim();
  if (!normalizedUrl || !normalizedUrl.startsWith('http')) {
    const errBody = JSON.stringify(
      {
        error: 'invalid_request_url',
        message: 'Veuillez saisir une URL HTTP/HTTPS valide dans le champ de requête.',
      },
      null,
      2,
    );
    return {
      statusCode: 400,
      statusText: 'Bad Request',
      durationMs: 12,
      sizeBytes: new Blob([errBody]).size,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'x-sangisa-simulator': 'frontend-sandbox',
      },
      body: errBody,
      isError: true,
    };
  }

  let parsedBody: unknown = null;
  if ((method === 'POST' || method === 'PUT' || method === 'PATCH') && bodyContent.trim()) {
    try {
      parsedBody = JSON.parse(bodyContent);
    } catch {
      const parseErr = JSON.stringify(
        {
          error: 'malformed_json',
          message: 'Le corps de la requête n’est pas un JSON valide. Utilisez "Formater JSON" pour vérifier la syntaxe.',
        },
        null,
        2,
      );
      return {
        statusCode: 400,
        statusText: 'Bad Request',
        durationMs: 19,
        sizeBytes: new Blob([parseErr]).size,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'x-sangisa-simulator': 'frontend-sandbox',
        },
        body: parseErr,
        isError: true,
      };
    }
  }

  // Vérifier si une API protégée est appelée sans jeton
  const requiresAuth = matchedApi ? matchedApi.authMethod !== 'None' : false;
  if (requiresAuth && authType !== 'none' && !authToken.trim()) {
    const unauth = JSON.stringify(
      {
        error: 'unauthorized',
        message: `Jeton manquant pour ${matchedApi?.name}. Renseignez un jeton de test dans l’onglet Authorization.`,
        hint: 'Utilisez n’importe quel jeton fictif (ex: sk_test_sangisa_demo) pour simuler un appel authentifié.',
      },
      null,
      2,
    );
    return {
      statusCode: 401,
      statusText: 'Unauthorized',
      durationMs: 22,
      sizeBytes: new Blob([unauth]).size,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'www-authenticate': 'Bearer realm="Sangisa Sandbox"',
      },
      body: unauth,
      isError: true,
    };
  }

  // Chercher si un endpoint connu de l'API correspond au chemin
  const matchedEndpoint = matchedApi?.endpoints.find((ep) => {
    const cleanEpPath = ep.path.replace(/\{[^}]+\}/g, '');
    return ep.method === method && normalizedUrl.includes(cleanEpPath);
  });

  let statusCode = method === 'POST' ? 201 : 200;
  let statusText = method === 'POST' ? 'Created' : 'OK';
  let responsePayload: unknown;

  if (matchedEndpoint) {
    try {
      const exampleObj = JSON.parse(matchedEndpoint.responseExample);
      responsePayload = {
        ...exampleObj,
        _sandbox: {
          simulated: true,
          api: matchedApi?.name,
          version: matchedApi?.version,
          query_params: Object.fromEntries(activeParams.map((p) => [p.key, p.value])),
          ...(parsedBody ? { echoed_payload: parsedBody } : {}),
          timestamp: new Date().toISOString(),
        },
      };
    } catch {
      responsePayload = {
        ok: true,
        raw: matchedEndpoint.responseExample,
      };
    }
  } else {
    const resourceName =
      normalizedUrl.split('/').filter(Boolean).slice(-1)[0] || 'resource';

    if (method === 'GET') {
      responsePayload = {
        status: 'success',
        endpoint: normalizedUrl,
        query: Object.fromEntries(activeParams.map((p) => [p.key, p.value])),
        data: [
          {
            id: `${resourceName.slice(0, 3)}_01j9x7a`,
            label: `Exemple ${resourceName}`,
            environment: 'sangisa-sandbox',
            verified: true,
            created_at: new Date().toISOString(),
          },
        ],
        meta: {
          count: 1,
          rate_limit_remaining: 249,
        },
      };
    } else if (method === 'POST') {
      responsePayload = {
        status: 'created',
        id: `res_${Math.random().toString(36).slice(2, 10)}`,
        created_at: new Date().toISOString(),
        payload: parsedBody ?? { message: 'Objet créé en mode simulation' },
      };
    } else if (method === 'PUT' || method === 'PATCH') {
      responsePayload = {
        status: 'updated',
        method,
        updated_at: new Date().toISOString(),
        changes: parsedBody ?? { status: 'updated' },
      };
    } else {
      statusCode = 200;
      statusText = 'OK';
      responsePayload = {
        deleted: true,
        target: normalizedUrl,
        deleted_at: new Date().toISOString(),
      };
    }
  }

  const formattedBody = JSON.stringify(responsePayload, null, 2);
  return {
    statusCode,
    statusText,
    durationMs,
    sizeBytes: new Blob([formattedBody]).size,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-ratelimit-limit': '250',
      'x-ratelimit-remaining': '249',
      'x-request-id': `req_${Math.random().toString(36).slice(2, 10)}`,
      'x-sangisa-sandbox': 'simulated-response',
    },
    body: formattedBody,
    isError: false,
  };
}

export function parseSimulatedOpenApiSpec(rawText: string): {
  title?: string;
  version?: string;
  baseUrl?: string;
  description?: string;
  endpoints: ApiEndpointSpec[];
} {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { endpoints: [] };
  }

  // Tentative JSON OpenAPI 3.x
  if (trimmed.startsWith('{')) {
    try {
      const doc = JSON.parse(trimmed) as {
        info?: { title?: string; version?: string; description?: string };
        servers?: { url?: string }[];
        paths?: Record<string, Record<string, { summary?: string; description?: string }>>;
      };

      const endpoints: ApiEndpointSpec[] = [];
      if (doc.paths) {
        Object.entries(doc.paths).forEach(([path, methods]) => {
          Object.entries(methods).forEach(([methodKey, spec]) => {
            const upper = methodKey.toUpperCase() as HttpMethod;
            if (['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(upper)) {
              endpoints.push({
                id: `oa-${upper}-${path}-${endpoints.length}`,
                method: upper,
                path,
                summary: spec?.summary || `${upper} ${path}`,
                description:
                  spec?.description ||
                  `Endpoint importé automatiquement depuis la spécification OpenAPI (${upper} ${path}).`,
                authRequired: true,
                parameters: [],
                headers: [{ key: 'Accept', value: 'application/json', required: true }],
                requestExample:
                  upper === 'POST' || upper === 'PUT' || upper === 'PATCH'
                    ? '{\n  "sample": true\n}'
                    : undefined,
                responseExample: '{\n  "ok": true,\n  "imported_from": "openapi"\n}',
                statusCodes: [{ code: 200, label: 'OK', description: 'Réponse nominale' }],
              });
            }
          });
        });
      }

      return {
        title: doc.info?.title,
        version: doc.info?.version,
        description: doc.info?.description,
        baseUrl: doc.servers?.[0]?.url,
        endpoints,
      };
    } catch {
      // Fallback extraction par motif
    }
  }

  // Extraction basique YAML / texte
  const pathMatches = Array.from(trimmed.matchAll(/^\s*(\/[a-zA-Z0-9_{}\-/]+)\s*:/gm)).map(
    (m) => m[1],
  );
  const endpoints: ApiEndpointSpec[] = (pathMatches.length ? pathMatches : ['/resources', '/resources/{id}']).flatMap(
    (path, idx) => [
      {
        id: `yaml-${idx}-get`,
        method: 'GET' as HttpMethod,
        path,
        summary: `Consulter ${path}`,
        description: `Opération extraite du fichier OpenAPI YAML pour ${path}.`,
        authRequired: true,
        parameters: [],
        headers: [{ key: 'Accept', value: 'application/json', required: true }],
        responseExample: '{\n  "status": "ok",\n  "source": "yaml-import"\n}',
        statusCodes: [{ code: 200, label: 'OK', description: 'Succès' }],
      },
    ],
  );

  return {
    endpoints,
  };
}
