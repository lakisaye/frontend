import React from 'react';
import { ApiDetailsWorkspace } from '@/components/marketplace/ApiDetailsWorkspace';

interface ApiDetailPageProps {
  params?: { slug?: string };
}

/**
 * Page détaillée d'une API (/apis/[slug]) — 8 onglets complets (Overview, Docs, Endpoints, Playground, Pricing, Reviews, Discussions, Changelog).
 */
export default function ApiDetailPage({ params }: ApiDetailPageProps) {
  return <ApiDetailsWorkspace key={params?.slug ?? 'default'} slug={params?.slug} />;
}
