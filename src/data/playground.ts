/**
 * Live side projects shown in the homepage Playground ("Built After Hours").
 * Each card says what the thing is, the call Jitesh made on it, and a short
 * tool credit. Add a new build here and Playground.astro picks it up.
 */

import type { ImageMetadata } from 'astro';

import bridgePoster from '../assets/playground/bridge-poster.png';
import knucklesPoster from '../assets/playground/knuckles-poster.png';
import flatPoster from '../assets/playground/flat-poster.png';

export type Build = {
  href: string;
  title: string;
  /** One line on what it is. */
  what: string;
  /** The call Jitesh made, starting "I ...". */
  decided: string;
  tools: string;
  /** Month and year it went live. */
  date: string;
  /** Verb for the link, e.g. "Play it". */
  cta: string;
  poster: ImageMetadata;
  posterAlt: string;
  /** Short muted preview clip in public/, played on hover or once in view. */
  clip: string;
  /** Optional object-position for the poster crop. */
  focus?: string;
};

export const builds: readonly Build[] = [
  {
    href: '/what-does-a-designer-do',
    title: 'What Does a Designer Do?',
    what: 'A bridge that draws itself as you scroll, about how I approach a problem.',
    decided: 'I decided the story beats, the pacing and the moment the bridge lights up.',
    tools: 'Built with Claude Code',
    date: 'Dec 2026',
    cta: 'Scroll it',
    poster: bridgePoster,
    clip: '/playground/bridge.mp4',
    posterAlt: 'A technical drawing of a gold arch bridge between point A and point B, annotated with people, context and constraints',
  },
  {
    href: '/knuckles/',
    title: 'Highway Knuckles',
    what: 'An arcade brawler on a desert highway, made for phones, with a soundtrack written in the browser.',
    decided: 'I tuned the game feel, the touch controls and the music.',
    tools: 'Built with Claude Code',
    date: 'Oct 2026',
    cta: 'Play it',
    poster: knucklesPoster,
    clip: '/playground/knuckles.mp4',
    posterAlt: 'Pixel art title screen of Highway Knuckles: a rider on a motorbike heading down a desert road at sunset',
  },
  {
    href: '/flat',
    title: 'When Life Happens',
    what: 'A short film you play by scrolling.',
    decided: 'I set the scene order, the frame timing and the scroll pacing.',
    tools: 'Built with Claude Code',
    date: 'Sep 2026',
    cta: 'Scroll it',
    poster: flatPoster,
    clip: '/playground/flat.mp4',
    posterAlt: 'Illustrated still of two friends sitting in a dim living room lit by a lamp and a TV',
  },
];
