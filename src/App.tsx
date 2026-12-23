import { useCallback, useEffect, useState } from 'react';
import { getShopBySlug } from './data/shops';
import { AgencyHome } from './pages/AgencyHome';
import { CafeMenuTemplate } from './templates/CafeMenuTemplate';
import { ClinicSalonTemplate } from './templates/ClinicSalonTemplate';
import { SalePageTemplate } from './templates/SalePageTemplate';
import { QrPosterPage } from './tools/QrPosterPage';
import { InvoiceGenerator } from './tools/InvoiceGenerator';

function parseHashRoute(hash: string): {
  route: 'home' | 'home-en' | 'shop' | 'poster' | 'invoice';
  slug?: string;
} {
  const clean = hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '');
  if (!clean) return { route: 'home' };
  if (clean === 'en' || clean === 'global') return { route: 'home-en' };
  if (clean === 'invoice') return { route: 'invoice' };
  if (clean.startsWith('s/')) {
    return { route: 'shop', slug: clean.slice(2) };
  }
  if (clean.startsWith('poster/')) {
    return { route: 'poster', slug: clean.slice(7) };
  }
  return { route: 'home' };
}

export function App() {
  const [hash, setHash] = useState<string>(() => window.location.hash || '#/');

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash || '#/');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextHash: string) => {
    window.location.hash = nextHash;
  }, []);

  const parsed = parseHashRoute(hash);

  if (parsed.route === 'invoice') {
    return <InvoiceGenerator onNavigate={navigate} />;
  }

  if (parsed.route === 'poster' && parsed.slug) {
    const shop = getShopBySlug(parsed.slug);
    if (shop) {
      return <QrPosterPage shop={shop} onNavigate={navigate} />;
    }
  }

  if (parsed.route === 'shop' && parsed.slug) {
    const shop = getShopBySlug(parsed.slug);
    if (shop) {
      if (shop.template === 'cafe-menu') {
        return <CafeMenuTemplate shop={shop} onNavigate={navigate} />;
      }
      if (shop.template === 'clinic-salon') {
        return <ClinicSalonTemplate shop={shop} onNavigate={navigate} />;
      }
      return <SalePageTemplate shop={shop} onNavigate={navigate} />;
    }
  }

  return (
    <AgencyHome
      initialLang={parsed.route === 'home-en' ? 'en' : 'th'}
      onNavigate={navigate}
    />
  );
}

export default App;
