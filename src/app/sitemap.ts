import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const routes = [
    '',
    '/marketplace',
    '/businesses',
    '/advertising',
    '/ask-kigezi',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/auth/login',
    '/auth/register',
  ];

  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/marketplace' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : route === '/marketplace' || route === '/businesses' ? 0.9 : 0.7,
  }));
}
