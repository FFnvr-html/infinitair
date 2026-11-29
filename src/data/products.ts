/**
 * Curated product range. PLACEHOLDER VALUES.
 * Guillermo defines the sizes and signs off on every figure and bullet before launch
 * (features.specsSignedOff in src/config/site.ts). Model IDs are placeholders until the
 * team decides whether to show real Sollant model numbers.
 */

export interface Model {
  id: string;
  kw: number;
  pressure: string; // bar
  m3min: number; // m³/min
}

export interface Category {
  slug: string;
  tab: string;
  title: string;
  useCase: string;
  bullets: string[];
  maxNote: string;
  columns: 'compressor' | 'treatment';
  models: Model[];
}

const hp = (kw: number) => Math.round(kw * 1.341);
const cfm = (m3: number) => Math.round(m3 * 35.315);
export const units = { hp, cfm };

export const categories: Category[] = [
  {
    slug: 'fixed-speed',
    tab: 'Fixed-speed screw',
    title: 'Fixed-speed rotary screw',
    useCase:
      'Built for lines running steady demand, shift after shift. Rugged, simple, and easy to maintain.',
    bullets: [
      'Rated for continuous 24/7 duty',
      'Lower upfront cost than VSD',
      'Straightforward servicing and parts',
    ],
    maxNote: 'Need more than [X] kW? Larger units available on request.',
    columns: 'compressor',
    models: [
      { id: 'IF-7.5', kw: 7.5, pressure: '8 / 10', m3min: 1.2 },
      { id: 'IF-11', kw: 11, pressure: '8 / 10', m3min: 1.7 },
      { id: 'IF-15', kw: 15, pressure: '8 / 10', m3min: 2.4 },
      { id: 'IF-22', kw: 22, pressure: '8 / 10', m3min: 3.6 },
      { id: 'IF-37', kw: 37, pressure: '8 / 10', m3min: 6.2 },
      { id: 'IF-55', kw: 55, pressure: '8 / 10', m3min: 9.8 },
      { id: 'IF-75', kw: 75, pressure: '8 / 10', m3min: 13.2 },
    ],
  },
  {
    slug: 'vsd',
    tab: 'Variable speed (VSD)',
    title: 'Variable speed drive (VSD)',
    useCase:
      "For plants where air demand rises and falls. The motor matches your load in real time, so you stop paying for air you don't use.",
    bullets: [
      'Lower energy use under variable demand',
      'Steady pressure without constant load/unload cycling',
      "Soft start that's easier on your electrical system",
    ],
    maxNote: 'Need more than [X] kW? Larger units available on request.',
    columns: 'compressor',
    models: [
      { id: 'IV-11', kw: 11, pressure: '7 to 10', m3min: 1.8 },
      { id: 'IV-15', kw: 15, pressure: '7 to 10', m3min: 2.5 },
      { id: 'IV-22', kw: 22, pressure: '7 to 10', m3min: 3.8 },
      { id: 'IV-37', kw: 37, pressure: '7 to 10', m3min: 6.4 },
      { id: 'IV-55', kw: 55, pressure: '7 to 10', m3min: 10.1 },
      { id: 'IV-75', kw: 75, pressure: '7 to 10', m3min: 13.6 },
    ],
  },
  {
    slug: 'dryers-receivers',
    tab: 'Air dryers and receivers',
    title: 'Air dryers and receivers',
    useCase:
      'Compressed air carries moisture and pressure swings. Dryers and receivers clean and steady it before it reaches your tools and processes.',
    bullets: [
      'Refrigerated dryers to remove moisture',
      'Receiver tanks to absorb demand spikes',
      "Matched to your compressor's output",
    ],
    maxNote: 'Receiver tanks are sized to your compressor and demand. Larger dryers available on request.',
    columns: 'treatment',
    models: [
      { id: 'RD-2', kw: 0.4, pressure: '16 max', m3min: 2.0 },
      { id: 'RD-4', kw: 0.7, pressure: '16 max', m3min: 4.0 },
      { id: 'RD-8', kw: 1.3, pressure: '16 max', m3min: 8.0 },
      { id: 'RD-14', kw: 2.2, pressure: '13 max', m3min: 14.0 },
    ],
  },
];
