// "What does a designer do?" (/what-does-a-designer-do). One entry per
// drawing stage. `start` is the scroll progress (0 to 1 through the pinned
// scene) at which the stage's caption takes over; the drawing timings
// themselves live as data-draw / data-fade attributes in BridgeScene.astro.

// A second caption inside a stage: same sheet, same label. Its heading takes
// over at `start`; the copy follows, fading in across `copyIn`.
export interface BridgeBeat {
  heading: string;
  copy: string;
  start: number;
  copyIn: [number, number];
}

export interface BridgeStage {
  n: string;
  label: string;
  title: string;
  heading: string;
  headingMuted?: string;
  copy: string;
  start: number;
  then?: BridgeBeat;
}

export const stages: BridgeStage[] = [
  {
    n: '01',
    label: 'The destination',
    title: 'The destination',
    heading: 'What does a',
    headingMuted: 'designer do?',
    copy: "Knowing where you want to go doesn't always mean knowing how to get there.",
    start: 0,
  },
  {
    n: '02',
    label: 'The constraint',
    title: 'The constraint',
    heading: "What's in the way.",
    copy: "Sometimes the barriers are obvious. Sometimes they're so embedded in everyday experiences that we stop questioning them.",
    start: 0.16,
  },
  {
    n: '03',
    label: 'The design process',
    title: 'The design process',
    heading: 'Read the ground first.',
    copy: "Design begins by understanding what's standing in the way, questioning existing assumptions and exploring better possibilities.",
    start: 0.36,
  },
  {
    n: '04',
    label: 'The bridge',
    title: 'The bridge',
    heading: 'Design is the crossing.',
    copy: 'Not just defining where people want to go, but figuring out how to make it possible.',
    start: 0.74,
    then: {
      heading: 'No two crossings are the same.',
      copy: 'The people, the context and the constraints shape the way forward.',
      start: 0.815,
      copyIn: [0.835, 0.855],
    },
  },
  {
    n: '05',
    label: 'The journey forward',
    title: 'The journey forward',
    heading: 'A to B.',
    copy: "There's always a better way forward.",
    start: 0.88,
  },
];

export interface TitleBlockRow {
  term: string;
  value: string;
}

// Static rows of the drawing title block. Sheet and Title are rendered
// separately because the script keeps them in sync with the active stage.
export const titleBlockBefore: TitleBlockRow[] = [{ term: 'Project', value: 'The bridge' }];

export const titleBlockAfter: TitleBlockRow[] = [
  { term: 'Scale', value: 'Not to scale' },
  { term: 'Drawn by', value: 'Jitesh Thakker' },
  { term: 'Revision', value: 'A, December 2026' },
];
