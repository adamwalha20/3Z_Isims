export interface IsimsSpecialty {
  id: string;
  label: string;
  shortLabel: string;
  cycleId: IsimsCycleId;
  level: string;
  code: string;
}

export type IsimsCycleId =
  | 'licence'
  | 'cpi'
  | 'ingenieur'
  | 'mastere_recherche'
  | 'mastere_pro'
  | 'doctorat';

export interface IsimsCycle {
  id: IsimsCycleId;
  name: string;
  shortName: string;
  duration: string;
  badgeColor: string;
}

/**
 * Official academic cycles & specialties at ISIMS Sfax
 * Source: https://isimsf.rnu.tn
 */
export const ISIMS_CYCLES: IsimsCycle[] = [
  {
    id: 'licence',
    name: 'Licence en Sciences Informatiques (LSI)',
    shortName: 'Licence (LSI)',
    duration: 'Bac+3',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    id: 'cpi',
    name: 'Cycle Préparatoire Intégré (CPI)',
    shortName: 'Prépa Intégrée (CPI)',
    duration: '2 ans',
    badgeColor: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  {
    id: 'ingenieur',
    name: 'Cycle Ingénieur — Génie Logiciel (IGL)',
    shortName: 'Ingénieur (IGL)',
    duration: '3 ans',
    badgeColor: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  {
    id: 'mastere_recherche',
    name: 'Mastères de Recherche (MR)',
    shortName: 'Mastère Recherche',
    duration: 'M1 / M2',
    badgeColor: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  {
    id: 'mastere_pro',
    name: 'Mastères Professionnels (MP)',
    shortName: 'Mastère Pro',
    duration: 'M1 / M2',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    id: 'doctorat',
    name: 'Doctorat & Recherche (Labo MIRACL)',
    shortName: 'Doctorat',
    duration: 'PhD',
    badgeColor: 'bg-rose-50 text-rose-800 border-rose-200',
  },
];

export const ISIMS_SPECIALTIES: IsimsSpecialty[] = [
  // 1. Licence en Sciences Informatiques (LSI)
  {
    id: 'l1-lsi',
    label: 'L1 LSI — Tronc Commun (Sciences Informatiques)',
    shortLabel: 'L1 LSI — Tronc Commun',
    cycleId: 'licence',
    level: 'L1',
    code: 'L1 LSI',
  },
  {
    id: 'l2-lsi-adbd',
    label: 'L2 LSI — Analyse de Données & Big Data (ADBD)',
    shortLabel: 'L2 LSI — Big Data (ADBD)',
    cycleId: 'licence',
    level: 'L2',
    code: 'L2 ADBD',
  },
  {
    id: 'l3-lsi-adbd',
    label: 'L3 LSI — Analyse de Données & Big Data (ADBD)',
    shortLabel: 'L3 LSI — Big Data (ADBD)',
    cycleId: 'licence',
    level: 'L3',
    code: 'L3 ADBD',
  },
  {
    id: 'l2-lsi-im',
    label: 'L2 LSI — Informatique & Multimédia (IM)',
    shortLabel: 'L2 LSI — Multimédia (IM)',
    cycleId: 'licence',
    level: 'L2',
    code: 'L2 IM',
  },
  {
    id: 'l3-lsi-im',
    label: 'L3 LSI — Informatique & Multimédia (IM)',
    shortLabel: 'L3 LSI — Multimédia (IM)',
    cycleId: 'licence',
    level: 'L3',
    code: 'L3 IM',
  },

  // 2. Cycle Préparatoire Intégré (CPI)
  {
    id: 'cpi-1',
    label: 'CPI 1 — Cycle Préparatoire Intégré (1ère année)',
    shortLabel: 'CPI 1 (1ère année)',
    cycleId: 'cpi',
    level: 'CPI 1',
    code: 'CPI1',
  },
  {
    id: 'cpi-2',
    label: 'CPI 2 — Cycle Préparatoire Intégré (2ème année)',
    shortLabel: 'CPI 2 (2ème année)',
    cycleId: 'cpi',
    level: 'CPI 2',
    code: 'CPI2',
  },

  // 3. Cycle Ingénieur — Génie Logiciel (IGL)
  {
    id: 'ing-1-igl',
    label: 'ING 1 — Génie Logiciel (IGL 1ère année)',
    shortLabel: 'ING 1 — Génie Logiciel',
    cycleId: 'ingenieur',
    level: 'ING 1',
    code: 'IGL1',
  },
  {
    id: 'ing-2-igl',
    label: 'ING 2 — Génie Logiciel (IGL 2ème année)',
    shortLabel: 'ING 2 — Génie Logiciel',
    cycleId: 'ingenieur',
    level: 'ING 2',
    code: 'IGL2',
  },
  {
    id: 'ing-3-igl',
    label: 'ING 3 — Génie Logiciel (IGL 3ème année)',
    shortLabel: 'ING 3 — Génie Logiciel',
    cycleId: 'ingenieur',
    level: 'ING 3',
    code: 'IGL3',
  },

  // 4. Mastères de Recherche (MR)
  {
    id: 'm1-mrsi',
    label: "M1 MRSI — Sciences de l'Informatique (SI)",
    shortLabel: "M1 — Sciences de l'Informatique (SI)",
    cycleId: 'mastere_recherche',
    level: 'M1',
    code: 'M1 SI',
  },
  {
    id: 'm2-mrsi',
    label: "M2 MRSI — Sciences de l'Informatique (SI)",
    shortLabel: "M2 — Sciences de l'Informatique (SI)",
    cycleId: 'mastere_recherche',
    level: 'M2',
    code: 'M2 SI',
  },
  {
    id: 'm1-mrese',
    label: 'M1 MRESE — Enterprise System Engineering (ESE)',
    shortLabel: 'M1 — Enterprise System Eng. (ESE)',
    cycleId: 'mastere_recherche',
    level: 'M1',
    code: 'M1 ESE',
  },
  {
    id: 'm2-mrese',
    label: 'M2 MRESE — Enterprise System Engineering (ESE)',
    shortLabel: 'M2 — Enterprise System Eng. (ESE)',
    cycleId: 'mastere_recherche',
    level: 'M2',
    code: 'M2 ESE',
  },
  {
    id: 'm1-mrds',
    label: 'M1 MRDS — Data Science (DS)',
    shortLabel: 'M1 — Data Science (DS)',
    cycleId: 'mastere_recherche',
    level: 'M1',
    code: 'M1 DS',
  },
  {
    id: 'm2-mrds',
    label: 'M2 MRDS — Data Science (DS)',
    shortLabel: 'M2 — Data Science (DS)',
    cycleId: 'mastere_recherche',
    level: 'M2',
    code: 'M2 DS',
  },
  {
    id: 'm1-mscps',
    label: 'M1 MSCPS — Science on Cyber Physical Systems (CPS)',
    shortLabel: 'M1 — Cyber Physical Systems (CPS)',
    cycleId: 'mastere_recherche',
    level: 'M1',
    code: 'M1 CPS',
  },
  {
    id: 'm2-mscps',
    label: 'M2 MSCPS — Science on Cyber Physical Systems (CPS)',
    shortLabel: 'M2 — Cyber Physical Systems (CPS)',
    cycleId: 'mastere_recherche',
    level: 'M2',
    code: 'M2 CPS',
  },
  {
    id: 'm1-msdht',
    label: 'M1 MSDHT — Digital Technologies for Health Care (DHT)',
    shortLabel: 'M1 — Digital Tech for Health Care (DHT)',
    cycleId: 'mastere_recherche',
    level: 'M1',
    code: 'M1 DHT',
  },
  {
    id: 'm2-msdht',
    label: 'M2 MSDHT — Digital Technologies for Health Care (DHT)',
    shortLabel: 'M2 — Digital Tech for Health Care (DHT)',
    cycleId: 'mastere_recherche',
    level: 'M2',
    code: 'M2 DHT',
  },

  // 5. Mastères Professionnels (MP)
  {
    id: 'm1-mpigp',
    label: 'M1 MPIGP — Innovation et Gestion de Projets (IGP)',
    shortLabel: 'M1 — Innovation & Gestion de Projets (IGP)',
    cycleId: 'mastere_pro',
    level: 'M1',
    code: 'M1 IGP',
  },
  {
    id: 'm2-mpigp',
    label: 'M2 MPIGP — Innovation et Gestion de Projets (IGP)',
    shortLabel: 'M2 — Innovation & Gestion de Projets (IGP)',
    cycleId: 'mastere_pro',
    level: 'M2',
    code: 'M2 IGP',
  },
  {
    id: 'm1-mpdedi',
    label: "M1 MPDEDI — Design d'Expérience et Design d'Interface (DEDI)",
    shortLabel: 'M1 — UX/UI Design (DEDI)',
    cycleId: 'mastere_pro',
    level: 'M1',
    code: 'M1 DEDI',
  },
  {
    id: 'm2-mpdedi',
    label: "M2 MPDEDI — Design d'Expérience et Design d'Interface (DEDI)",
    shortLabel: 'M2 — UX/UI Design (DEDI)',
    cycleId: 'mastere_pro',
    level: 'M2',
    code: 'M2 DEDI',
  },

  // 6. Doctorat
  {
    id: 'phd-miracl',
    label: 'Doctorat — Sciences Informatiques (Labo MIRACL)',
    shortLabel: 'Doctorat — Labo MIRACL',
    cycleId: 'doctorat',
    level: 'PhD',
    code: 'PhD',
  },
];

export const DEFAULT_ISIMS_SPECIALTY = ISIMS_SPECIALTIES[0].label;

export const CLUB_SUGGESTED_SKILLS = [
  'Web Development',
  'Mobile Development',
  'UI/UX Design',
  'Data Science & AI',
  'Graphic Design & 3D',
  'Video Production & Photo',
  'Climate Action & Carbon Audits',
  'Social Entrepreneurship',
  'Event Organization & Logistics',
  'Marketing & Social Media',
  'Finance & Sponsorships',
  'IoT & Embedded Systems',
  'Community Management',
  'Public Speaking',
  'Project Management',
];

export const IMPACT_PILLARS = [
  {
    id: 'Zero Exclusion',
    label: 'Zero Exclusion',
    description: 'Inclusive campus, accessibility & equal opportunities',
    color: 'bg-sky-50 border-sky-200 text-sky-900',
    activeColor: 'bg-sky-700 border-sky-700 text-white',
  },
  {
    id: 'Zero Carbon',
    label: 'Zero Carbon',
    description: 'Green tech, sustainability & climate action',
    color: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    activeColor: 'bg-emerald-700 border-emerald-700 text-white',
  },
  {
    id: 'Zero Poverty',
    label: 'Zero Poverty',
    description: 'Social innovation, solidarity & youth empowerment',
    color: 'bg-amber-50 border-amber-200 text-amber-900',
    activeColor: 'bg-amber-600 border-amber-600 text-white',
  },
] as const;

export const AVAILABILITY_OPTIONS = [
  { id: '2-4h/week', label: '2–4 hours / week', desc: 'Light participation & meetings' },
  { id: '4-6h/week', label: '4–6 hours / week', desc: 'Active contributor in a unit' },
  { id: '6+h/week', label: '6+ hours / week', desc: 'Core project & leadership track' },
  { id: 'Events & Weekends', label: 'Events & Weekends', desc: 'Campus events, bootcamps & hackathons' },
] as const;

export const CLUB_DEPARTMENTS_FALLBACK = [
  {
    id: '099d1db2-5d20-49c6-91d0-9fc8a9c715a4',
    name: 'Training & Innovation',
    description: 'Workshops, tech bootcamps, AI & green engineering',
  },
  {
    id: '3ffc2c42-b04d-4c83-a764-a1bcbac793d1',
    name: 'Communications & Media',
    description: 'Design, video, photography & social media',
  },
  {
    id: 'b63e6baf-df40-4599-b917-e6527ba69814',
    name: 'Events & Logistics',
    description: 'Summits, hackathons & campus operations',
  },
  {
    id: '72856269-e382-42e1-8526-7d9dd3ccd3e8',
    name: 'Partnerships & Sponsorships',
    description: 'Sponsors, external relations & fundraising',
  },
  {
    id: '3dd6e459-84ef-42c7-9ba8-7a817a4f98fc',
    name: 'General Secretariat & Governance',
    description: 'Coordination, HR, documentation & member care',
  },
];

export function detectCycleForSpecialty(value?: string | null): IsimsCycleId {
  if (!value) return 'licence';
  const match = ISIMS_SPECIALTIES.find((s) => s.label === value);
  if (match) return match.cycleId;
  const lower = value.toLowerCase();
  if (lower.includes('cpi') || lower.includes('préparatoire')) return 'cpi';
  if (lower.includes('ing') || lower.includes('igl') || lower.includes('génie')) return 'ingenieur';
  if (lower.includes('mp') || lower.includes('igp') || lower.includes('dedi')) return 'mastere_pro';
  if (lower.includes('mr') || lower.includes('master') || lower.includes('mastère') || lower.includes('m1') || lower.includes('m2')) return 'mastere_recherche';
  if (lower.includes('doc') || lower.includes('phd')) return 'doctorat';
  return 'licence';
}
