'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Edit3,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  MapPin,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import { computeProfileCompletion } from '@/components/opportunities/opportunitiesService';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
import type { AvatarTone, ProfessionalProfile } from '@/types/opportunities';

const AVATAR_TONES: AvatarTone[] = [
  'blue',
  'emerald',
  'indigo',
  'slate',
  'orange',
  'amber',
];

export function ProfessionalProfileWorkspace() {
  const { profile, updateProfessionalProfile } = useOpportunitiesStore();

  // Édition identité & présentation
  const [editingBio, setEditingBio] = useState(false);
  const [fullName, setFullName] = useState(profile.fullName);
  const [profession, setProfession] = useState(profile.profession);
  const [headline, setHeadline] = useState(profile.headline);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);
  const [availability, setAvailability] = useState<ProfessionalProfile['availability']>(
    profile.availability,
  );
  const [avatarTone, setAvatarTone] = useState<AvatarTone>(profile.avatarTone);

  // Compétence
  const [newSkill, setNewSkill] = useState('');

  // Expérience (ajout / édition)
  const [expFormOpen, setExpFormOpen] = useState(false);
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [expTitle, setExpTitle] = useState('');
  const [expOrg, setExpOrg] = useState('');
  const [expLoc, setExpLoc] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expDesc, setExpDesc] = useState('');

  // Formation
  const [eduDegree, setEduDegree] = useState('');
  const [eduSchool, setEduSchool] = useState('');
  const [eduPeriod, setEduPeriod] = useState('');

  // Certifications
  const [certName, setCertName] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certYear, setCertYear] = useState('');

  // Langues
  const [langName, setLangName] = useState('');
  const [langLevel, setLangLevel] = useState('Courant');

  // Portfolio / Projets
  const [portFormOpen, setPortFormOpen] = useState(false);
  const [editingPortId, setEditingPortId] = useState<string | null>(null);
  const [portName, setPortName] = useState('');
  const [portRole, setPortRole] = useState('');
  const [portSummary, setPortSummary] = useState('');
  const [portUrl, setPortUrl] = useState('');

  // Liens & CV
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [newCvName, setNewCvName] = useState('');

  const completion = useMemo(() => computeProfileCompletion(profile), [profile]);

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
    updateProfessionalProfile({
      fullName: fullName.trim() || profile.fullName,
      initials: initials || profile.initials,
      avatarTone,
      profession: profession.trim(),
      headline: headline.trim(),
      bio: bio.trim(),
      location: location.trim(),
      availability,
    });
    setEditingBio(false);
  };

  const handleSaveExperience = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expOrg.trim()) return;
    if (editingExpId) {
      updateProfessionalProfile({
        experiences: profile.experiences.map((item) =>
          item.id === editingExpId
            ? {
                ...item,
                title: expTitle.trim(),
                organization: expOrg.trim(),
                location: expLoc.trim(),
                period: expPeriod.trim(),
                description: expDesc.trim(),
              }
            : item,
        ),
      });
    } else {
      updateProfessionalProfile({
        experiences: [
          {
            id: `exp-${Date.now()}`,
            title: expTitle.trim(),
            organization: expOrg.trim(),
            location: expLoc.trim(),
            period: expPeriod.trim(),
            description: expDesc.trim(),
          },
          ...profile.experiences,
        ],
      });
    }
    setExpFormOpen(false);
    setEditingExpId(null);
    setExpTitle('');
    setExpOrg('');
    setExpLoc('');
    setExpPeriod('');
    setExpDesc('');
  };

  const handleSavePortfolio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!portName.trim()) return;
    if (editingPortId) {
      updateProfessionalProfile({
        portfolio: profile.portfolio.map((p) =>
          p.id === editingPortId
            ? {
                ...p,
                name: portName.trim(),
                role: portRole.trim(),
                summary: portSummary.trim(),
                url: portUrl.trim() || undefined,
              }
            : p,
        ),
      });
    } else {
      updateProfessionalProfile({
        portfolio: [
          {
            id: `port-${Date.now()}`,
            name: portName.trim(),
            role: portRole.trim(),
            summary: portSummary.trim(),
            url: portUrl.trim() || undefined,
          },
          ...profile.portfolio,
        ],
      });
    }
    setPortFormOpen(false);
    setEditingPortId(null);
    setPortName('');
    setPortRole('');
    setPortSummary('');
    setPortUrl('');
  };

  return (
    <OpportunitiesShell activeSection="profile">
      <div className="space-y-6">
        {/* Barre de complétion */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold text-blue-700">
                Passeport professionnel Sangisa
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
                Mon profil professionnel
              </h1>
              <p className="mt-1 text-xs text-slate-600">
                Profil utilisé automatiquement pour vos candidatures, propositions de
                missions et collaborations d’équipe.
              </p>
            </div>
            <div className="min-w-[220px]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Complétion</span>
                <span className="font-mono font-bold text-blue-700 tabular-nums">
                  {completion.percentage}% ({completion.completedChecks}/
                  {completion.totalChecks})
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-300"
                  style={{ width: `${completion.percentage}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Carte Identité & Présentation */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <Avatar
                initials={profile.initials}
                name={profile.fullName}
                tone={profile.avatarTone}
                size="xl"
              />
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {profile.fullName}
                </h2>
                <p className="text-sm font-semibold text-blue-700">
                  {profile.profession}
                </p>
                <p className="mt-1 text-xs text-slate-600">{profile.headline}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {profile.location}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {profile.availability}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setEditingBio((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingBio ? 'Fermer' : 'Modifier l’identité'}</span>
            </button>
          </div>

          <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-700">
            {profile.bio}
          </p>

          {editingBio && (
            <form
              onSubmit={handleSaveIdentity}
              className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nom complet
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Profession
                </label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Titre d’accroche
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Présentation professionnelle
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Localisation
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Disponibilité
                </label>
                <select
                  value={availability}
                  onChange={(e) =>
                    setAvailability(
                      e.target.value as ProfessionalProfile['availability'],
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  <option value="Disponible immédiatement">Disponible immédiatement</option>
                  <option value="Ouvert aux opportunités">Ouvert aux opportunités</option>
                  <option value="En poste — veille active">
                    En poste — veille active
                  </option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-slate-700">
                  Couleur photo de profil / monogramme
                </p>
                <div className="mt-1.5 flex gap-2">
                  {AVATAR_TONES.map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setAvatarTone(tone)}
                      className={`rounded-lg border px-3 py-1 text-xs font-medium capitalize ${
                        avatarTone === tone
                          ? 'border-blue-700 bg-blue-50 text-blue-700'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Compétences & Langues */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Compétences ({profile.skills.length})
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    aria-label={`Supprimer ${skill}`}
                    onClick={() =>
                      updateProfessionalProfile({
                        skills: profile.skills.filter((s) => s !== skill),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newSkill.trim()) return;
                if (!profile.skills.includes(newSkill.trim())) {
                  updateProfessionalProfile({
                    skills: [...profile.skills, newSkill.trim()],
                  });
                }
                setNewSkill('');
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Ajouter une compétence (ex : Gestion agile, Python)..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ajouter</span>
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Langues ({profile.languages.length})
            </h2>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {profile.languages.map((lang) => (
                <li
                  key={lang.name}
                  className="flex items-center justify-between py-2"
                >
                  <span>
                    <span className="font-semibold text-slate-900">{lang.name}</span> —{' '}
                    <span className="text-slate-600">{lang.level}</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Supprimer ${lang.name}`}
                    onClick={() =>
                      updateProfessionalProfile({
                        languages: profile.languages.filter((l) => l.name !== lang.name),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!langName.trim()) return;
                updateProfessionalProfile({
                  languages: [
                    ...profile.languages,
                    { name: langName.trim(), level: langLevel },
                  ],
                });
                setLangName('');
              }}
              className="mt-4 flex flex-wrap gap-2"
            >
              <input
                type="text"
                value={langName}
                onChange={(e) => setLangName(e.target.value)}
                placeholder="Langue"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <select
                value={langLevel}
                onChange={(e) => setLangLevel(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option>Notions</option>
                <option>Intermédiaire</option>
                <option>Courant</option>
                <option>Langue maternelle</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
              >
                Ajouter
              </button>
            </form>
          </section>
        </div>

        {/* Expériences */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <Briefcase className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Expériences professionnelles ({profile.experiences.length})</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingExpId(null);
                setExpTitle('');
                setExpOrg('');
                setExpLoc('');
                setExpPeriod('');
                setExpDesc('');
                setExpFormOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ajouter</span>
            </button>
          </div>

          {expFormOpen && (
            <form
              onSubmit={handleSaveExperience}
              className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2"
            >
              <input
                type="text"
                required
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Intitulé du poste *"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={expOrg}
                onChange={(e) => setExpOrg(e.target.value)}
                placeholder="Organisation *"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={expLoc}
                onChange={(e) => setExpLoc(e.target.value)}
                placeholder="Localisation"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={expPeriod}
                onChange={(e) => setExpPeriod(e.target.value)}
                placeholder="Période (ex : 2022 – 2025)"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                placeholder="Réalisations et responsabilités..."
                className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setExpFormOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-1.5 text-xs font-semibold text-white"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 divide-y divide-slate-100">
            {profile.experiences.map((exp) => (
              <div key={exp.id} className="flex justify-between gap-4 py-3.5">
                <div>
                  <p className="text-sm font-bold text-slate-900">{exp.title}</p>
                  <p className="text-xs font-medium text-slate-600">
                    {exp.organization} · {exp.location} · {exp.period}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{exp.description}</p>
                </div>
                <div className="flex shrink-0 items-start gap-2">
                  <button
                    type="button"
                    aria-label={`Modifier ${exp.title}`}
                    onClick={() => {
                      setEditingExpId(exp.id);
                      setExpTitle(exp.title);
                      setExpOrg(exp.organization);
                      setExpLoc(exp.location);
                      setExpPeriod(exp.period);
                      setExpDesc(exp.description);
                      setExpFormOpen(true);
                    }}
                    className="rounded-lg p-1 text-slate-400 hover:text-blue-700"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Supprimer ${exp.title}`}
                    onClick={() =>
                      updateProfessionalProfile({
                        experiences: profile.experiences.filter((e) => e.id !== exp.id),
                      })
                    }
                    className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Formation & Certifications */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <GraduationCap className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Formation ({profile.education.length})</span>
            </h2>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {profile.education.map((edu) => (
                <li
                  key={edu.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <p className="font-bold text-slate-900">{edu.degree}</p>
                    <p className="text-slate-500">
                      {edu.institution} · {edu.period}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Supprimer ${edu.degree}`}
                    onClick={() =>
                      updateProfessionalProfile({
                        education: profile.education.filter((e) => e.id !== edu.id),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!eduDegree.trim() || !eduSchool.trim()) return;
                updateProfessionalProfile({
                  education: [
                    ...profile.education,
                    {
                      id: `edu-${Date.now()}`,
                      degree: eduDegree.trim(),
                      institution: eduSchool.trim(),
                      period: eduPeriod.trim() || '2024',
                    },
                  ],
                });
                setEduDegree('');
                setEduSchool('');
                setEduPeriod('');
              }}
              className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              <input
                type="text"
                value={eduDegree}
                onChange={(e) => setEduDegree(e.target.value)}
                placeholder="Diplôme *"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={eduSchool}
                onChange={(e) => setEduSchool(e.target.value)}
                placeholder="Établissement *"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={eduPeriod}
                  onChange={(e) => setEduPeriod(e.target.value)}
                  placeholder="Années"
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                >
                  +
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <Award className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Certifications ({profile.certifications.length})</span>
            </h2>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {profile.certifications.map((cert) => (
                <li
                  key={cert.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <p className="font-bold text-slate-900">{cert.name}</p>
                    <p className="text-slate-500">
                      {cert.issuer} · {cert.year}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Supprimer ${cert.name}`}
                    onClick={() =>
                      updateProfessionalProfile({
                        certifications: profile.certifications.filter(
                          (c) => c.id !== cert.id,
                        ),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!certName.trim()) return;
                updateProfessionalProfile({
                  certifications: [
                    ...profile.certifications,
                    {
                      id: `cert-${Date.now()}`,
                      name: certName.trim(),
                      issuer: certIssuer.trim() || 'Organisme certifié',
                      year: certYear.trim() || '2026',
                    },
                  ],
                });
                setCertName('');
                setCertIssuer('');
                setCertYear('');
              }}
              className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              <input
                type="text"
                value={certName}
                onChange={(e) => setCertName(e.target.value)}
                placeholder="Certification *"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={certIssuer}
                onChange={(e) => setCertIssuer(e.target.value)}
                placeholder="Organisme"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={certYear}
                  onChange={(e) => setCertYear(e.target.value)}
                  placeholder="Année"
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                >
                  +
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Portfolio & Projets */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <Layers className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Portfolio & Projets ({profile.portfolio.length})</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingPortId(null);
                setPortName('');
                setPortRole('');
                setPortSummary('');
                setPortUrl('');
                setPortFormOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ajouter un projet</span>
            </button>
          </div>

          {portFormOpen && (
            <form
              onSubmit={handleSavePortfolio}
              className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2"
            >
              <input
                type="text"
                required
                value={portName}
                onChange={(e) => setPortName(e.target.value)}
                placeholder="Nom du projet *"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={portRole}
                onChange={(e) => setPortRole(e.target.value)}
                placeholder="Rôle occupé"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="url"
                value={portUrl}
                onChange={(e) => setPortUrl(e.target.value)}
                placeholder="URL (GitHub, démo, Figma...)"
                className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={portSummary}
                onChange={(e) => setPortSummary(e.target.value)}
                placeholder="Résumé de l’impact et des livrables..."
                className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPortFormOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-1.5 text-xs font-semibold text-white"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {profile.portfolio.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-[11px] font-medium text-blue-700">{item.role}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      aria-label={`Modifier ${item.name}`}
                      onClick={() => {
                        setEditingPortId(item.id);
                        setPortName(item.name);
                        setPortRole(item.role);
                        setPortSummary(item.summary);
                        setPortUrl(item.url ?? '');
                        setPortFormOpen(true);
                      }}
                      className="text-slate-400 hover:text-blue-700"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Supprimer ${item.name}`}
                      onClick={() =>
                        updateProfessionalProfile({
                          portfolio: profile.portfolio.filter((p) => p.id !== item.id),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="mt-1.5 text-slate-600">{item.summary}</p>
                {item.url && (
                  <p className="mt-2 font-mono text-[11px] text-slate-500">{item.url}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* CV & Liens professionnels */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <FileText className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>CV enregistrés ({profile.cvs.length})</span>
            </h2>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {profile.cvs.map((cv) => (
                <li
                  key={cv.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <p className="font-mono font-semibold text-slate-900">{cv.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {cv.size} · Mis à jour {cv.updatedAt}
                      {cv.isDefault ? ' · Par défaut' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Supprimer ${cv.name}`}
                    onClick={() =>
                      updateProfessionalProfile({
                        cvs: profile.cvs.filter((c) => c.id !== cv.id),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCvName.trim()) return;
                updateProfessionalProfile({
                  cvs: [
                    {
                      id: `cv-${Date.now()}`,
                      name: newCvName.trim(),
                      updatedAt: new Date().toISOString().slice(0, 10),
                      size: '410 Ko',
                      isDefault: profile.cvs.length === 0,
                    },
                    ...profile.cvs,
                  ],
                });
                setNewCvName('');
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={newCvName}
                onChange={(e) => setNewCvName(e.target.value)}
                placeholder="Nom du CV simulé (ex : CV_2026_FR.pdf)"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ajouter</span>
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <Globe className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Liens professionnels ({profile.links.length})</span>
            </h2>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {profile.links.map((link) => (
                <li
                  key={link.label + link.url}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{link.label}</p>
                    <p className="font-mono text-[11px] text-blue-700">{link.url}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Supprimer ${link.label}`}
                    onClick={() =>
                      updateProfessionalProfile({
                        links: profile.links.filter(
                          (l) => !(l.label === link.label && l.url === link.url),
                        ),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!linkLabel.trim() || !linkUrl.trim()) return;
                updateProfessionalProfile({
                  links: [
                    ...profile.links,
                    { label: linkLabel.trim(), url: linkUrl.trim() },
                  ],
                });
                setLinkLabel('');
                setLinkUrl('');
              }}
              className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              <input
                type="text"
                value={linkLabel}
                onChange={(e) => setLinkLabel(e.target.value)}
                placeholder="Plateforme (ex : Behance)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://..."
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
              >
                Ajouter
              </button>
            </form>
          </section>
        </div>
      </div>
    </OpportunitiesShell>
  );
}
