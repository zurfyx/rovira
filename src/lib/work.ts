import type { Job } from '../content/site.ts';

/** The company and the city, for one line of text. */
export const at = (w: Job) => [w.company, w.city].filter(Boolean).join(', ');
