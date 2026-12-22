import { Megaphone, MessagesSquare, Volume2 } from 'lucide-react';

import type { ChannelType } from '@/data/echangesData';

/** Icône d'un salon selon son type : une seule source pour toute la page Échanges. */
export function ChannelIcon({ type, className }: { type: ChannelType; className?: string }) {
  if (type === 'voice') return <Volume2 className={className} aria-hidden="true" />;
  if (type === 'announcement') return <Megaphone className={className} aria-hidden="true" />;
  return <MessagesSquare className={className} aria-hidden="true" />;
}
