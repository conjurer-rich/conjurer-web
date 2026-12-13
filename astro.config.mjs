// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://conjurersolutions.co.uk',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // The enquiry form's no-JavaScript confirmation page is not for search engines.
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/contact/thank-you/') })],
});
