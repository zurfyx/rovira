import { llms } from '../lib/markdown.ts';

export const GET = () => new Response(llms());
