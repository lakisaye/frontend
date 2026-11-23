import React from 'react';

interface AvatarProps {
  initials: string;
  name: string;
  tone?: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'amber';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const TONE_CLASSES: Record<NonNullable<AvatarProps['tone']>, string> = {
  blue: 'bg-blue-700 text-white border-blue-800/20',
  orange: 'bg-orange-600 text-white border-orange-700/20',
  slate: 'bg-slate-800 text-white border-slate-900/20',
  emerald: 'bg-emerald-700 text-white border-emerald-800/20',
  indigo: 'bg-indigo-700 text-white border-indigo-800/20',
  amber: 'bg-amber-600 text-white border-amber-700/20',
};

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

/**
 * Avatar développeur statique basé sur un monogramme géométrique contrasté.
 */
export function Avatar({
  initials,
  name,
  tone = 'blue',
  size = 'md',
}: AvatarProps) {
  return (
    <div
      role="img"
      aria-label={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-display font-semibold tracking-tight select-none ${TONE_CLASSES[tone]} ${SIZE_CLASSES[size]}`}
    >
      {initials}
    </div>
  );
}
