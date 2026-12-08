import type { ExampleCardProps } from '../components/conjurer/ExampleCard';
import embeddedPhoto from '../assets/photos/embedded-firmware-bench.jpg';
import softwarePhoto from '../assets/photos/software-order-entry.jpg';

export type Example = Omit<ExampleCardProps, 'kind'>;

/** Where the full worked examples live: the accelerator page. */
const DETAIL_HREF = '/ai-engineering-accelerator/#examples';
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
  detailHref: DETAIL_HREF,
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
  detailHref: DETAIL_HREF,
  discussHref: DISCUSS_HREF,
};
