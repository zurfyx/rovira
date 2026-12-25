import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://rovira.sh',
  trailingSlash: 'never',
  // /projects is projects.html: one file per page, and no redirect to a slash.
  // Nothing is inlined, so the content security policy needs no exceptions.
  build: { format: 'file', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
