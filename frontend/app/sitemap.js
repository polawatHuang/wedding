import { SITE } from '../lib/site.js';
import { THEMES } from '../lib/themes.js';
export default function sitemap() {
  return [
    { url: `${SITE}/`, changeFrequency: 'weekly', priority: 1, images: [`${SITE}/home.jpg`] },
    ...THEMES.map(({ id }) => ({ url: `${SITE}/themes/${id}`, changeFrequency: 'monthly', priority: 0.8, images: [`${SITE}/studio/og/${id}.jpg`, `${SITE}/shots/${id}-hero.webp`] })),
    ...['games', 'services', 'about', 'contact'].map((p) => ({ url: `${SITE}/${p}`, changeFrequency: 'monthly', priority: 0.6 })),
    { url: `${SITE}/refund`, changeFrequency: 'yearly', priority: 0.3 }, { url: `${SITE}/terms`, changeFrequency: 'yearly', priority: 0.3 }, { url: `${SITE}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
