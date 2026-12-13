/** The opportunity library: what each opportunity carries, in the order it is listed. */

export const CATEGORIES = [
  { id: 'capacity', label: 'Engineering capacity' },
  { id: 'quality', label: 'Quality and confidence' },
  { id: 'knowledge', label: 'Engineering knowledge' },
  { id: 'ways', label: 'Ways of working' },
  { id: 'new', label: 'New possibilities' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

/** Opportunity to explore: credible, not yet demonstrated by Conjurer. Practically demonstrated: a working example exists. Applied: in a customer environment, with permission. */
export type Evidence = 'explore' | 'demonstrated' | 'applied';

export const EVIDENCE: Record<Evidence, { label: string; legend: string }> = {
  explore: { label: 'Opportunity to explore', legend: 'Opportunity to explore: credible, not yet demonstrated by Conjurer' },
  demonstrated: { label: 'Practically demonstrated', legend: 'Practically demonstrated: a working example exists' },
  applied: { label: 'Applied in a customer environment', legend: 'Applied in a customer environment, with permission' },
};

export interface Opportunity {
  number: string;
  slug: string;
  title: string;
  categories: readonly CategoryId[];
  /** The recognition question. */
  question: string;
  description: string;
  benefit: string;
  evidence: Evidence;
  /** Only an opportunity with its own page is featured, linked and pictured. */
  hasPage: boolean;
}

export const OPPORTUNITIES: readonly Opportunity[] = [
  {
    number: '01',
    slug: 'develop-software-without-waiting-for-hardware',
    title: 'Develop software without waiting for hardware.',
    categories: ['capacity', 'quality'],
    question: 'What if your engineers could develop and verify more of their software without needing continuous access to physical equipment?',
    description: 'Explore simulation, virtual test environments and automated verification to reduce dependencies on physical products and test equipment.',
    benefit: 'Shorter engineering feedback loops and less time waiting for equipment.',
    evidence: 'explore',
    hasPage: true,
  },
  {
    number: '02',
    slug: 'make-legacy-firmware-easier-to-understand-and-change',
    title: 'Make legacy firmware easier to understand and change.',
    categories: ['quality', 'new'],
    question: 'What if changing your oldest products didn’t feel like your riskiest engineering work?',
    description: 'Use AI-assisted investigation, characterisation tests and documentation to understand existing behaviour and reduce the risks associated with changing mature products.',
    benefit: 'Previously deferred maintenance and modernisation become more achievable.',
    evidence: 'explore',
    hasPage: false,
  },
  {
    number: '03',
    slug: 'reduce-repetitive-engineering-verification',
    title: 'Reduce repetitive engineering verification.',
    categories: ['capacity', 'quality'],
    question: 'What if every engineering change didn’t require someone to repeat the same tests?',
    description: 'Make previously expensive test automation more achievable and integrate it into everyday engineering workflows.',
    benefit: 'Faster feedback, reduced manual effort and greater confidence in changes.',
    evidence: 'explore',
    hasPage: false,
  },
  {
    number: '04',
    slug: 'make-specialist-engineering-knowledge-more-accessible',
    title: 'Make specialist engineering knowledge more accessible.',
    categories: ['knowledge', 'ways'],
    question: 'What if your most experienced engineer didn’t need to answer every question?',
    description: 'Develop maintained engineering context that helps people and AI understand products, technical decisions and engineering constraints.',
    benefit: 'Greater business resilience, fewer interruptions and increased team autonomy.',
    evidence: 'explore',
    hasPage: false,
  },
  {
    number: '05',
    slug: 'turn-individual-ai-experiments-into-team-capability',
    title: 'Turn individual AI experiments into team capability.',
    categories: ['ways', 'knowledge'],
    question: 'What if every engineer could benefit from what your best AI users have discovered?',
    description: 'Introduce reusable instructions, shared engineering context, skills and appropriate verification mechanisms.',
    benefit: 'Extend the benefits of AI-enabled working practices across the team.',
    evidence: 'explore',
    hasPage: false,
  },
  {
    number: '06',
    slug: 'make-previously-unaffordable-engineering-improvements-possible',
    title: 'Make previously unaffordable engineering improvements possible.',
    categories: ['new', 'capacity'],
    question: 'What if the projects you’ve been putting off for years were finally worth doing?',
    description: 'Revisit valuable engineering projects, internal tools and product improvements that were deferred because the investigation or implementation effort was too high.',
    benefit: 'A wider range of commercially viable engineering opportunities.',
    evidence: 'explore',
    hasPage: false,
  },
];

export const categoryLabel = (id: CategoryId): string => CATEGORIES.find((c) => c.id === id)!.label;

export function opportunityHref(o: Opportunity): string {
  return `/whats-possible/${o.slug}/`;
}

export function countText(shown: number, total: number, category: CategoryId | 'all'): string {
  return category === 'all' ? `Showing all ${total} opportunities` : `Showing ${shown} of ${total} · ${categoryLabel(category)}`;
}
