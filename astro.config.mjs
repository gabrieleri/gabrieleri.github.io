// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * Deployment target: GitHub Pages **user site** (repo `gabrieleri.github.io`).
 *
 * Because this is a user site and not a project site, the app is served from the
 * domain root. `base` therefore stays at its default `/`, and no `import.meta.env.BASE_URL`
 * prefixing is required for internal links or assets. If this ever moves to a project
 * site, `base` must be set here AND every internal href/asset must be re-audited.
 */
export default defineConfig({
  site: 'https://gabrieleri.github.io',

  // Emit `about/index.html` rather than `about.html` so URLs stay extension-less
  // and trailing-slash behaviour is consistent on GitHub Pages' static server.
  build: {
    format: 'directory',
  },
  trailingSlash: 'ignore',

  // No UI framework integrations by design. The site is HTML-first; GSAP is loaded
  // from bundled module scripts, not from framework islands.
  //
  // @astrojs/sitemap is build-time only — it ships zero runtime bytes and emits
  // sitemap-index.xml, which robots.txt points at.
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],

  image: {
    // The GAR monogram is the only raster brand asset. AVIF/WebP variants are
    // generated at build time by Astro's built-in sharp pipeline.
    responsiveStyles: true,
  },

  vite: {
    build: {
      // GSAP is the only meaningful runtime dependency; keeping it in its own chunk
      // lets the browser cache it independently of our own animation modules.
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/gsap')) return 'gsap';
            return undefined;
          },
        },
      },
    },
  },
});
