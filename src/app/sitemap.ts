import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${site.siteUrl}/` }, { url: `${site.siteUrl}/work/socialsync` }, { url: `${site.siteUrl}/privacy` }];
}
