import rss from '@astrojs/rss';
import { getStories, SITE, DESKS } from '../lib/site';

export async function GET(context) {
  const stories = await getStories();
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: new URL(base + '/', context.site).toString(),
    items: stories.map((s) => ({
      title: s.data.title,
      description: s.data.dek,
      pubDate: s.data.date,
      categories: [DESKS[s.data.desk].name],
      link: `${base}/stories/${s.id}/`,
    })),
  });
}
