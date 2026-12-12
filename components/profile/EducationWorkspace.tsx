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
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Award,
  CalendarDays,
  Check,
  GraduationCap,
  GripVertical,
  Plus,
  School,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { DeveloperEducation } from '@/data/sangisaData';

interface EducationWorkspaceProps {
  education: DeveloperEducation[];
  isOwnProfile: boolean;
  onAdd: (education: DeveloperEducation) => void;
  onRemove: (id: string) => void;
  onReorder: (education: DeveloperEducation[]) => void;
}

function EducationItem({
  education,
  index,
  isOwnProfile,
  onRemove,
}: {
  education: DeveloperEducation;
  index: number;
  isOwnProfile: boolean;
  onRemove: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: education.id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="relative pl-10 sm:pl-14"
    >
      <div className="absolute left-[7px] top-7 h-full w-px bg-slate-200 sm:left-[11px]" />
      <div
        className={`absolute left-0 top-5 grid h-4 w-4 place-items-center rounded-full border-[3px] border-white shadow-sm sm:left-[4px] ${
          index === 0 ? 'bg-blue-700' : 'bg-emerald-600'
        }`}
      />

      <article
        className={`group rounded-2xl border bg-white p-5 transition-shadow sm:p-6 ${
          isDragging
            ? 'z-20 border-blue-300 shadow-xl'
            : 'border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-950 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              {index === 0 && (
                <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Formation récente
                </span>
              )}
              <h3 className="font-display text-base font-bold text-slate-950 sm:text-lg">
                {education.degree}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-blue-700">
                <School className="h-3.5 w-3.5" aria-hidden="true" />
                {education.school}
              </p>
            </div>
          </div>

          {isOwnProfile && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onRemove(education.id)}
                aria-label={`Supprimer ${education.degree}`}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="grid h-8 w-8 cursor-grab touch-none place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing"
                aria-label={`Repositionner ${education.degree}`}
                {...attributes}
                {...listeners}
              >
                <GripVertical className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-600">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            {education.period}
          </span>
        </div>
      </article>
    </li>
  );
}

export function EducationWorkspace({
  education,
  isOwnProfile,
  onAdd,
  onRemove,
  onReorder,
}: EducationWorkspaceProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [degree, setDegree] = useState('');
  const [school, setSchool] = useState('');
  const [period, setPeriod] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const institutions = useMemo(
    () => new Set(education.map((item) => item.school)).size,
    [education],
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const oldIndex = education.findIndex((item) => item.id === active.id);
    const newIndex = education.findIndex((item) => item.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onReorder(arrayMove(education, oldIndex, newIndex));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!degree.trim() || !school.trim()) return;
    onAdd({
      id: `edu-${Date.now()}`,
      degree: degree.trim(),
      school: school.trim(),
      period: period.trim() || 'Diplôme obtenu',
    });
    setDegree('');
    setSchool('');
    setPeriod('');
    setIsAdding(false);
  };

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-5 py-6 text-white sm:px-7">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-blue-600/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-[-90px] left-[45%] h-48 w-48 rounded-full bg-emerald-500/20 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <Award className="h-4 w-4" aria-hidden="true" />
              Parcours académique
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
              Formations &amp; certifications
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              Valorisez vos diplômes, formations techniques et certifications professionnelles.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:min-w-[260px]">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="font-mono text-xl font-bold">{education.length}</p>
              <p className="mt-1 text-[10px] text-slate-400">Formations</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="font-mono text-xl font-bold">{institutions}</p>
              <p className="mt-1 text-[10px] text-slate-400">Établissements</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-950">
              Mon parcours académique
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {education.length} formation{education.length > 1 ? 's' : ''} renseignée{education.length > 1 ? 's' : ''}
            </p>
          </div>
          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setIsAdding((current) => !current)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-blue-700 px-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-800"
            >
              {isAdding ? (
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Ajouter
            </button>
          )}
        </div>

        {isAdding && (
          <form
            onSubmit={handleSubmit}
            className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 sm:grid-cols-2"
          >
            <input
              autoFocus
              required
              value={degree}
              onChange={(event) => setDegree(event.target.value)}
              placeholder="Diplôme ou certification"
              className="h-10 rounded-lg border border-blue-200 bg-white px-3 text-xs outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
            />
            <input
              required
              value={school}
              onChange={(event) => setSchool(event.target.value)}
              placeholder="Établissement ou organisme"
              className="h-10 rounded-lg border border-blue-200 bg-white px-3 text-xs outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
            />
            <input
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              placeholder="Période (ex. 2022 — 2024)"
              className="h-10 rounded-lg border border-blue-200 bg-white px-3 text-xs outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100 sm:col-span-2"
            />
            <div className="flex justify-end sm:col-span-2">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Enregistrer
              </button>
            </div>
          </form>
        )}

        {education.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={education.map((item) => item.id)}
              strategy={verticalListSortingStrategy}
            >
              <ol className="mt-6 space-y-5">
                {education.map((item, index) => (
                  <EducationItem
                    key={item.id}
                    education={item}
                    index={index}
                    isOwnProfile={isOwnProfile}
                    onRemove={onRemove}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-200 py-12 text-center">
            <GraduationCap className="mx-auto h-7 w-7 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              Aucune formation renseignée
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Ajoutez vos diplômes et certifications professionnelles.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
