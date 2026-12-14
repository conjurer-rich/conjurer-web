/** What’s possible: six opportunities in three equal groups, in the order the page shows them. */

/** An optional interaction offered beside an opportunity. The page reads the same without opening it. */
export type Interaction = 'virtual-instrument' | 'viability';

export interface Possibility {
  /** The in-page anchor, so other pages can link to the opportunity. */
  id: string;
  title: string;
  /** The “Imagine …” line. */
  imagine: string;
  text: string;
  interaction?: Interaction;
}

export interface PossibilityGroup {
  id: string;
  number: string;
  title: string;
  possibilities: readonly [Possibility, Possibility];
}

export const GROUPS: readonly PossibilityGroup[] = [
  {
    id: 'improve-how-you-work',
    number: '01',
    title: 'Improve how you work',
    possibilities: [
      {
        id: 'reduce-repetitive-verification',
        title: 'Reduce repetitive engineering verification',
        imagine: 'Imagine making a product change without having to manually repeat the same tests.',
        text: 'AI-assisted test development and automation could provide earlier feedback, improve confidence in changes and free engineers from repetitive work.',
      },
      {
        id: 'develop-without-waiting-for-hardware',
        title: 'Develop without waiting for hardware',
        imagine: 'Imagine your engineers being able to make progress even when physical test equipment is unavailable.',
        text: 'Virtual devices and simulated environments could allow more development and verification to happen independently of physical equipment, while retaining appropriate real-world testing.',
        interaction: 'virtual-instrument',
      },
    ],
  },
  {
    id: 'make-more-of-your-expertise',
    number: '02',
    title: 'Make more of your expertise',
    possibilities: [
      {
        id: 'make-specialist-knowledge-accessible',
        title: 'Make specialist knowledge more accessible',
        imagine: 'Imagine your most experienced engineer not having to answer every technical question.',
        text: 'Make valuable product knowledge and technical decisions more accessible to your team and the AI tools they use, reducing interruptions and dependence on individuals.',
      },
      {
        id: 'turn-ai-experiments-into-team-capability',
        title: 'Turn individual AI experiments into team capability',
        imagine: 'Imagine everyone benefiting from what your most enthusiastic AI users have discovered.',
        text: 'Turn effective individual practices into shared instructions, reusable tools and dependable engineering workflows that the whole team can benefit from.',
      },
    ],
  },
  {
    id: 'expand-whats-achievable',
    number: '03',
    title: 'Expand what’s achievable',
    possibilities: [
      {
        id: 'make-legacy-products-easier-to-change',
        title: 'Make legacy products easier to change',
        imagine: 'Imagine being able to evolve your oldest products with greater confidence.',
        text: 'AI-assisted investigation, documentation and testing could help your engineers understand existing systems and make changes while preserving important product behaviour.',
      },
      {
        id: 'make-unaffordable-improvements-possible',
        title: 'Make previously unaffordable improvements possible',
        imagine: 'Imagine revisiting the engineering projects you’ve ruled out over the years.',
        text: 'AI-assisted engineering could reduce the investment needed to develop bespoke tools, modernise products or explore new ideas, changing which opportunities make commercial sense.',
        interaction: 'viability',
      },
    ],
  },
];

export const POSSIBILITIES: readonly Possibility[] = GROUPS.flatMap((g) => g.possibilities);

/** The link to an opportunity on the What’s possible page. */
export function possibilityHref(id: string): string {
  if (!POSSIBILITIES.some((p) => p.id === id)) throw new Error(`No opportunity with id “${id}”`);
  return `/whats-possible/#${id}`;
}
