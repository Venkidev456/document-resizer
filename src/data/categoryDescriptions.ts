export interface CategoryInfo {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
}

export const CATEGORY_DESCRIPTIONS: CategoryInfo[] = [
  {
    id: 'Central',
    name: 'Central Government Exams',
    slug: 'central',
    description: 'Prepare photos for India\'s most prestigious central government exams including UPSC, SSC, RRB, GATE, and more. Trusted by thousands of aspirants.',
    icon: '🏛️',
    color: 'from-blue-500 to-blue-600',
  },
  {
    id: 'Banking',
    name: 'Banking & Finance Exams',
    slug: 'banking',
    description: 'Get your banking exam photos ready — IBPS, SBI, RBI, NABARD, and other financial institution recruitment exams.',
    icon: '🏦',
    color: 'from-green-500 to-green-600',
  },
  {
    id: 'Police',
    name: 'Police & Law Enforcement',
    slug: 'police',
    description: 'Prepare for police recruitment exams across India — UP Police, MP Police, Maharashtra Police, Railway Police, and more.',
    icon: '👮',
    color: 'from-red-500 to-red-600',
  },
  {
    id: 'StatePSC',
    name: 'State Public Service Commission',
    slug: 'state-psc',
    description: 'State PSC exams from Odisha, West Bengal, Assam, Maharashtra, MP, and other states. Tailored for state-level recruitment.',
    icon: '📍',
    color: 'from-purple-500 to-purple-600',
  },
  {
    id: 'Judiciary',
    name: 'Judiciary & Legal Exams',
    slug: 'judiciary',
    description: 'Judicial exams from Delhi High Court, Patna High Court, Bombay High Court, and other judicial institutions.',
    icon: '⚖️',
    color: 'from-indigo-500 to-indigo-600',
  },
  {
    id: 'Academic',
    name: 'Academic & Teaching Exams',
    slug: 'academic',
    description: 'Prepare for teaching and academic exams — CTET, UGC-NET, ICSE, CBSE, ITI, and Polytechnic entrance exams.',
    icon: '🎓',
    color: 'from-yellow-500 to-yellow-600',
  },
  {
    id: 'Defence',
    name: 'Defence Force Exams',
    slug: 'defence',
    description: 'Army, Navy, and Air Force recruitment exams. Meet strict military photo requirements with precision.',
    icon: '🪖',
    color: 'from-orange-500 to-orange-600',
  },
  {
    id: 'Other',
    name: 'Other Government Exams',
    slug: 'other',
    description: 'Specialized and miscellaneous government exams. Your one-stop tool for all exam photo requirements.',
    icon: '📋',
    color: 'from-gray-500 to-gray-600',
  },
];

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORY_DESCRIPTIONS.find((cat) => cat.slug === slug);
}

export function getCategoryInfo(categoryId: string): CategoryInfo | undefined {
  return CATEGORY_DESCRIPTIONS.find((cat) => cat.id === categoryId);
}
