import { SITE } from '../lib/site.js';
export default function sitemap() { return [{ url: `${SITE}/`, changeFrequency: 'weekly', priority: 1 }, { url: `${SITE}/refund`, changeFrequency: 'yearly', priority: 0.3 }, { url: `${SITE}/terms`, changeFrequency: 'yearly', priority: 0.3 }, { url: `${SITE}/privacy`, changeFrequency: 'yearly', priority: 0.2 }]; }
