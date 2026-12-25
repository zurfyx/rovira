import type { APIRoute, GetStaticPaths } from 'astro';
import { type PageId, pages } from '../content/site.ts';
import { markdown } from '../lib/markdown.ts';

export const getStaticPaths = (() =>
  (Object.keys(pages) as PageId[]).map((id) => ({
    params: { page: id === 'home' ? 'index' : id },
    props: { id },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ id: PageId }> = ({ props }) => new Response(markdown(props.id));
