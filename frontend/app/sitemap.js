import { articles, picture } from '../lib/articles.js';
import { SITE } from '../lib/site.js';
import { THEMES } from '../lib/themes.js';
export const revalidate = 300;
export default async function sitemap() {
  const list = await articles();
  return [
    { url: `${SITE}/`, changeFrequency: 'weekly', priority: 1, images: [`${SITE}/home.jpg`] },
    ...THEMES.map(({ id }) => ({ url: `${SITE}/themes/${id}`, changeFrequency: 'monthly', priority: 0.8, images: [`${SITE}/studio/og/${id}.jpg?v=5`, `${SITE}/shots/${id}-hero.webp?v=5`] })),
    ...['games', 'services', 'reviews', 'about', 'contact'].map((p) => ({ url: `${SITE}/${p}`, changeFrequency: 'monthly', priority: 0.6 })),
    ...(list.length ? [{ url: `${SITE}/articles`, lastModified: list[0].updated_at, changeFrequency: 'weekly', priority: 0.7 }] : []),
    ...list.map((a) => ({ url: `${SITE}/articles/${a.slug}`, lastModified: a.updated_at, changeFrequency: 'monthly', priority: 0.7, ...(a.cover && { images: [new URL(picture(a.cover), SITE).href] }) })),
    { url: `${SITE}/refund`, changeFrequency: 'yearly', priority: 0.3 }, { url: `${SITE}/terms`, changeFrequency: 'yearly', priority: 0.3 }, { url: `${SITE}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
