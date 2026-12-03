// One page and the agents' guide: the whole site.
export const GET = ({ site }: { site: URL }) => {
  const day = new Date().toISOString().slice(0, 10);
  const urls = ['/', '/llms.txt'].map((p) => `<url><loc>${new URL(p, site)}</loc><lastmod>${day}</lastmod></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
