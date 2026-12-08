import type { ExampleCardProps, ExampleStep } from '../components/conjurer/ExampleCard';
import embeddedPhoto from '../assets/photos/embedded-firmware-bench.jpg';
import softwarePhoto from '../assets/photos/software-order-entry.jpg';

export type Example = Omit<ExampleCardProps, 'kind'>;

/** Where the full worked examples live: one anchor per example on the accelerator page. */
const SOFTWARE_DETAIL_HREF = '/ai-engineering-accelerator/#example-software';
const EMBEDDED_DETAIL_HREF = '/ai-engineering-accelerator/#example-embedded';
const DISCUSS_HREF = '/contact';

export const SOFTWARE_EXAMPLE: Example = {
  image: {
    src: softwarePhoto.src,
    alt: 'Two people at a desk reviewing an order-entry screen beside a panel of test results',
  },
  title: 'Changing the discount calculation in an established order-entry system.',
  intro: 'The rules have grown over years of customer terms and special cases. Nobody is sure what else depends on them.',
  steps: [
    {
      title: 'Capture existing behaviour',
      text: 'Engineers use AI to read the calculation code and draft tests that record what the system does today across real order shapes: quantity breaks, customer terms, VAT and rounding.',
    },
    {
      title: 'Agree which outcomes to preserve',
      text: 'The team reviews those cases with the people who own the commercial rules and marks each one: keep, change on purpose, or correct.',
    },
    {
      title: 'Check the change before release',
      text: 'The new calculation runs against the agreed cases. An engineer reviews every difference and approves the change before it ships.',
    },
  ],
  detailHref: SOFTWARE_DETAIL_HREF,
  discussHref: DISCUSS_HREF,
};

export const EMBEDDED_EXAMPLE: Example = {
  image: {
    src: embeddedPhoto.src,
    alt: 'An engineer probing a circuit board beside a laptop showing signal traces and an oscilloscope',
  },
  title: 'Making progress on firmware while the next board is still on its way.',
  intro: 'The design is with the manufacturer. Until boards arrive, the team has little to run their code against.',
  steps: [
    {
      title: 'Build a simulated device',
      text: 'Engineers use AI to draft a software stand-in for the board’s peripherals from the datasheets and existing drivers, then review it against what they know of the hardware.',
    },
    {
      title: 'Exercise firmware earlier',
      text: 'Control logic, protocol handling and fault paths run against the simulation on every change, weeks before hardware is on the bench.',
    },
    {
      title: 'Keep a list for the bench',
      text: 'Signal timing margins, interrupt latency under load, power sequencing and analogue behaviour still need a probe on the real board. The simulation does not replace that.',
    },
  ],
  detailHref: EMBEDDED_DETAIL_HREF,
  discussHref: DISCUSS_HREF,
};

/** The full version shown on the accelerator page. The image, title and label come from the card above. */
export interface ExampleDetail {
  intro: string;
  steps: readonly ExampleStep[];
  /** Labelled lists summarising the example. */
  summary: readonly { label: string; items: readonly string[] }[];
}

export const SOFTWARE_DETAIL: ExampleDetail = {
  intro:
    'Sales want a new tiered discount. The calculation sits in code that has absorbed years of customer terms, and the engineer who wrote most of it has moved on. The risk is not the new rule. It is breaking an old one nobody remembers.',
  steps: [
    {
      title: 'Capture existing behaviour',
      text: 'Engineers use AI to trace how an order total is built up and to draft characterisation tests: fixed inputs with the outputs the system produces today. They cover quantity breaks, customer-specific terms, promotions that overlap, VAT and rounding at the pence.',
    },
    {
      title: 'Agree which outcomes to preserve',
      text: 'The captured cases go in front of the people who own the commercial rules. Each is marked to keep, to change on purpose, or to correct because it was never intended. That list becomes the definition of a safe change.',
    },
    {
      title: 'Check the change before release',
      text: 'The new calculation runs against every agreed case. Differences are either expected or investigated. An engineer reviews the code and the results, and approves the release in the usual way.',
    },
  ],
  summary: [
    { label: 'AI helps with', items: ['Reading unfamiliar code, proposing cases, drafting tests.'] },
    { label: 'Your team decides', items: ['Which behaviour is correct, and whether the change ships.'] },
    { label: 'You keep', items: ['A regression suite for the calculation, in your repository.'] },
  ],
};

export const EMBEDDED_DETAIL: ExampleDetail = {
  intro:
    'A board revision is with the manufacturer. The firmware team has drivers and control logic to write for it, but nothing to run them on for several weeks. Problems that could be found now will otherwise be found at bring-up.',
  steps: [
    {
      title: 'Build a simulated device',
      text: 'Engineers use AI to draft a software model of the peripherals the firmware talks to, working from the datasheets, the schematic and existing drivers: registers, bus responses and fault conditions. They review it against what they know of the parts.',
    },
    {
      title: 'Exercise firmware earlier',
      text: 'State machines, protocol handling and error paths run against the model on every change. Faults that are awkward to provoke on a bench, such as a sensor that stops answering, can be injected on demand.',
    },
    {
      title: 'Keep a list for the bench',
      text: 'A model only knows what was written into it. The team keeps an explicit list of what it cannot establish, ready for when the board arrives.',
    },
  ],
  summary: [
    {
      label: 'The simulation can show',
      items: ['Logic and sequencing errors', 'Protocol and register-level mistakes', 'Handling of injected faults'],
    },
    {
      label: 'Still needs bench verification',
      items: ['Signal timing and margins on the real bus', 'Interrupt latency under load', 'Power sequencing, noise and analogue behaviour'],
    },
  ],
};
