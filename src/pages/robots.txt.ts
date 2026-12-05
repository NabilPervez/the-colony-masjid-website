import type { APIRoute } from 'astro';
import { SITE_URL } from '../lib/schema';

// Previews (deploy-preview-*.netlify.app) must not be indexed: only production allows crawling.
export const GET: APIRoute = () => {
  // Crawling is allowed only once LAUNCH=true is set in Netlify (and in local builds). Demo deploys stay hidden.
  const production = process.env.LAUNCH === 'true' || !process.env.CONTEXT;
  const body = production
    ? `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nDisallow: /thank-you\nDisallow: /offline\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
