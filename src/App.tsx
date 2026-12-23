import { useCallback, useEffect, useState } from 'react';
import { getShopBySlugSync, loadShopBySlug } from './data/shops';
import type { ShopConfig } from './lib/site-schema';
import { AgencyHome } from './pages/AgencyHome';
import { LiveSandboxPage } from './pages/LiveSandboxPage';
import { VerticalLanding, type VerticalKind } from './pages/VerticalLanding';
import { SalesDeckPage } from './pages/SalesDeckPage';
import { CafeMenuTemplate } from './templates/CafeMenuTemplate';
import { ClinicSalonTemplate } from './templates/ClinicSalonTemplate';
import { SalePageTemplate } from './templates/SalePageTemplate';
import { FreeQrStandeePage } from './tools/FreeQrStandeePage';
import { QrPosterPage } from './tools/QrPosterPage';
import { InvoiceGenerator } from './tools/InvoiceGenerator';

function parseHashRoute(hash: string): {
  route:
    | 'home'
    | 'home-en'
    | 'tourism'
    | 'restaurant'
    | 'villa'
    | 'clinic'
    | 'try'
    | 'free-qr'
    | 'deck'
    | 'shop'
    | 'poster'
    | 'invoice';
  slug?: string;
} {
  const clean = hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '');
  if (!clean) return { route: 'home' };
  if (clean === 'en' || clean === 'global') return { route: 'home-en' };
  if (clean === 'tourism' || clean === 'expat') return { route: 'tourism' };
  if (clean === 'restaurant' || clean === 'cafe') return { route: 'restaurant' };
  if (clean === 'villa' || clean === 'resort' || clean === 'villas') return { route: 'villa' };
  if (clean === 'clinic' || clean === 'salon' || clean === 'spa') return { route: 'clinic' };
  if (clean === 'try' || clean === 'builder' || clean === 'sandbox') return { route: 'try' };
  if (clean === 'free-qr' || clean === 'qr' || clean === 'standee') return { route: 'free-qr' };
  if (clean === 'deck' || clean === 'brochure') return { route: 'deck' };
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
  const parsed = parseHashRoute(hash);
  const slug = parsed.slug;

  const [loadedShop, setLoadedShop] = useState<ShopConfig | undefined>(() =>
    slug ? getShopBySlugSync(slug) : undefined,
  );
  const [loadingSlug, setLoadingSlug] = useState<string | null>(() =>
    slug && !getShopBySlugSync(slug) ? slug : null,
  );

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash || '#/');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!slug) {
      setLoadedShop(undefined);
      setLoadingSlug(null);
      return;
    }

    const syncHit = getShopBySlugSync(slug);
    if (syncHit) {
      setLoadedShop(syncHit);
      setLoadingSlug(null);
      return;
    }

    let cancelled = false;
    setLoadingSlug(slug);
    loadShopBySlug(slug)
      .then((shop) => {
        if (!cancelled) {
          setLoadedShop(shop);
          setLoadingSlug(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadedShop(undefined);
          setLoadingSlug(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const navigate = useCallback((nextHash: string) => {
    window.location.hash = nextHash;
  }, []);

  if (parsed.route === 'invoice') {
    return <InvoiceGenerator onNavigate={navigate} />;
  }

  if (parsed.route === 'free-qr') {
    return <FreeQrStandeePage onNavigate={navigate} />;
  }

  if (parsed.route === 'try') {
    return <LiveSandboxPage onNavigate={navigate} />;
  }

  if (
    parsed.route === 'tourism' ||
    parsed.route === 'restaurant' ||
    parsed.route === 'villa' ||
    parsed.route === 'clinic'
  ) {
    return (
      <VerticalLanding
        key={parsed.route}
        vertical={parsed.route as VerticalKind}
        onNavigate={navigate}
      />
    );
  }

  if (parsed.route === 'deck') {
    return <SalesDeckPage onNavigate={navigate} />;
  }

  if ((parsed.route === 'poster' || parsed.route === 'shop') && slug) {
    if (loadingSlug === slug) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-[#0B2923]">
          <div className="text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-emerald-200 border-t-[#059669]" />
            <p className="mt-3 text-xs font-semibold text-slate-500">Loading storefront...</p>
          </div>
        </div>
      );
    }

    if (loadedShop && loadedShop.slug === slug) {
      if (parsed.route === 'poster') {
        return <QrPosterPage shop={loadedShop} onNavigate={navigate} />;
      }
      if (loadedShop.template === 'cafe-menu') {
        return <CafeMenuTemplate shop={loadedShop} onNavigate={navigate} />;
      }
      if (loadedShop.template === 'clinic-salon') {
        return <ClinicSalonTemplate shop={loadedShop} onNavigate={navigate} />;
      }
      return <SalePageTemplate shop={loadedShop} onNavigate={navigate} />;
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
