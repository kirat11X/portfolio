import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { applyDocumentSeo, resolveRouteSeo } from '@/lib/seo';

/** Syncs document title, description, canonical URL, Open Graph, Twitter Card and robots tags. */
export function usePageTitle(title?: string) {
  const { pathname } = useLocation();
  useEffect(() => {
    applyDocumentSeo(resolveRouteSeo(pathname, title));
  }, [pathname, title]);
}
