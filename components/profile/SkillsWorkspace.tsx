'use client';

import React, { useMemo, useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Braces,
  Check,
  Cloud,
  Code2,
  GripVertical,
  Layers3,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

type SkillCategory = 'Langages' | 'Frontend' | 'Backend' | 'Cloud' | 'Outils';

type Skill = {
  id: string;
  name: string;
  category: SkillCategory;
  level: number;
  color: 'blue' | 'orange' | 'emerald' | 'violet' | 'slate';
};

const INITIAL_SKILLS: Skill[] = [
  { id: 'typescript', name: 'TypeScript', category: 'Langages', level: 92, color: 'blue' },
  { id: 'react', name: 'React', category: 'Frontend', level: 88, color: 'blue' },
  { id: 'nextjs', name: 'Next.js', category: 'Frontend', level: 84, color: 'slate' },
  { id: 'node', name: 'Node.js', category: 'Backend', level: 86, color: 'emerald' },
  { id: 'postgres', name: 'PostgreSQL', category: 'Backend', level: 78, color: 'blue' },
  { id: 'docker', name: 'Docker', category: 'Cloud', level: 74, color: 'violet' },
  { id: 'graphql', name: 'GraphQL', category: 'Backend', level: 82, color: 'orange' },
  { id: 'git', name: 'Git & CI/CD', category: 'Outils', level: 90, color: 'orange' },
];

const CATEGORY_COLORS: Record<SkillCategory, string> = {
  Langages: 'bg-blue-50 text-blue-700 border-blue-100',
  Frontend: 'bg-violet-50 text-violet-700 border-violet-100',
  Backend: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  Cloud: 'bg-orange-50 text-orange-700 border-orange-100',
  Outils: 'bg-slate-100 text-slate-700 border-slate-200',
};

const LEVEL_COLORS: Record<Skill['color'], string> = {
  blue: 'bg-blue-600',
  orange: 'bg-orange-500',
  emerald: 'bg-emerald-600',
  violet: 'bg-violet-600',
  slate: 'bg-slate-700',
};

function SortableSkillCard({
  skill,
  onRemove,
}: {
  skill: Skill;
  onRemove: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: skill.id });

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`group relative rounded-2xl border bg-white p-4 transition-shadow ${
        isDragging
          ? 'z-20 border-blue-300 shadow-xl'
          : 'border-slate-200 shadow-sm hover:-translate-y-0.5 hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-950 text-white">
            <Code2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-display text-sm font-bold text-slate-950">
              {skill.name}
            </h3>
            <span
              className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${CATEGORY_COLORS[skill.category]}`}
            >
              {skill.category}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onRemove(skill.id)}
            aria-label={`Supprimer ${skill.name}`}
            className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="grid h-8 w-8 cursor-grab touch-none place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing"
            aria-label={`Repositionner ${skill.name}`}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-medium text-slate-500">Maîtrise</span>
          <span className="font-mono font-bold text-slate-800">{skill.level}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${LEVEL_COLORS[skill.color]} transition-all duration-500`}
            style={{ width: `${skill.level}%` }}
          />
        </div>
      </div>
    </article>
  );
}

export function SkillsWorkspace({ skills: initialSkills }: { skills?: string[] }) {
  const [skills, setSkills] = useState<Skill[]>(() => {
    if (!initialSkills?.length) return INITIAL_SKILLS;
    return initialSkills.slice(0, 8).map((name, index) => ({
      id: `skill-${index}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name,
      category: (['Langages', 'Frontend', 'Backend', 'Cloud', 'Outils'] as SkillCategory[])[
        index % 5
      ],
      level: Math.max(58, 92 - index * 4),
      color: (['blue', 'emerald', 'violet', 'orange', 'slate'] as Skill['color'][])[
        index % 5
      ],
    }));
  });
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SkillCategory | 'Toutes'>('Toutes');
  const [isAdding, setIsAdding] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const filteredSkills = useMemo(
    () =>
      skills.filter(
        (skill) =>
          (category === 'Toutes' || skill.category === category) &&
          skill.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [category, query, skills],
  );

  const average = skills.length
    ? Math.round(skills.reduce((total, skill) => total + skill.level, 0) / skills.length)
    : 0;

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setSkills((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      return arrayMove(items, oldIndex, newIndex);
    });
  };

  const addSkill = (event: React.FormEvent) => {
    event.preventDefault();
    const name = newSkillName.trim();
    if (!name) return;
    setSkills((items) => [
      ...items,
      {
        id: `skill-${Date.now()}`,
        name,
        category: category === 'Toutes' ? 'Langages' : category,
        level: 65,
        color: 'blue',
      },
    ]);
    setNewSkillName('');
    setIsAdding(false);
  };

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-5 py-6 text-white sm:px-7">
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-24 h-56 w-56 rounded-full bg-blue-600/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-[-70px] left-[38%] h-40 w-40 rounded-full bg-orange-500/20 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Profil technique
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
              Mes compétences
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              Organisez vos expertises et faites ressortir celles qui représentent le mieux votre profil.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:min-w-[280px]">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
              <p className="font-mono text-xl font-bold">{skills.length}</p>
              <p className="mt-1 text-[10px] text-slate-400">Compétences</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
              <p className="font-mono text-xl font-bold">{average}%</p>
              <p className="mt-1 text-[10px] text-slate-400">Niveau moyen</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
              <p className="font-mono text-xl font-bold">
                {new Set(skills.map((skill) => skill.category)).size}
              </p>
              <p className="mt-1 text-[10px] text-slate-400">Domaines</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une compétence..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-3 focus:ring-blue-100"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {(['Toutes', 'Langages', 'Frontend', 'Backend', 'Cloud', 'Outils'] as const).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`h-9 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors ${
                    category === item
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {item}
                </button>
              ),
            )}
            <button
              type="button"
              onClick={() => setIsAdding((current) => !current)}
              className="ml-1 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-orange-500 px-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-orange-600"
            >
              {isAdding ? (
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Ajouter
            </button>
          </div>
        </div>

        {isAdding && (
          <form
            onSubmit={addSkill}
            className="mt-4 flex flex-col gap-2 rounded-xl border border-orange-100 bg-orange-50/60 p-3 sm:flex-row"
          >
            <input
              autoFocus
              value={newSkillName}
              onChange={(event) => setNewSkillName(event.target.value)}
              placeholder="Nom de la compétence"
              className="h-10 flex-1 rounded-lg border border-orange-200 bg-white px-3 text-xs outline-none focus:border-orange-400 focus:ring-3 focus:ring-orange-100"
            />
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Enregistrer
            </button>
          </form>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-500">
            <span className="font-mono font-bold text-slate-800">
              {filteredSkills.length}
            </span>{' '}
            résultat{filteredSkills.length > 1 ? 's' : ''}
          </p>
          <p className="hidden items-center gap-1.5 text-[11px] text-slate-400 sm:flex">
            <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
            Glissez pour réorganiser
          </p>
        </div>

        {filteredSkills.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={filteredSkills.map((skill) => skill.id)}
              strategy={rectSortingStrategy}
            >
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filteredSkills.map((skill) => (
                  <SortableSkillCard
                    key={skill.id}
                    skill={skill}
                    onRemove={(id) =>
                      setSkills((items) => items.filter((item) => item.id !== id))
                    }
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-200 py-12 text-center">
            <Braces className="mx-auto h-7 w-7 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              Aucune compétence trouvée
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Essayez un autre filtre ou ajoutez une compétence.
            </p>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Expertise vérifiée</p>
            <p className="mt-0.5 text-[11px] text-slate-500">5 compétences certifiées</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            <Layers3 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Stack principale</p>
            <p className="mt-0.5 text-[11px] text-slate-500">React · TypeScript · API</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-orange-50 text-orange-700">
            <Cloud className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Profil dynamique</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Mis à jour aujourd’hui</p>
          </div>
        </div>
      </div>
    </div>
  );
}
