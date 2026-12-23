import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { getShopBySlugSync, loadShopBySlug } from './data/shops';
import type { ShopConfig } from './lib/site-schema';
import { AgencyHome } from './pages/AgencyHome';
import type { VerticalKind } from './pages/VerticalLanding';

const LiveSandboxPage = lazy(() =>
  import('./pages/LiveSandboxPage').then((m) => ({ default: m.LiveSandboxPage })),
);
const VerticalLanding = lazy(() =>
  import('./pages/VerticalLanding').then((m) => ({ default: m.VerticalLanding })),
);
const SalesDeckPage = lazy(() =>
  import('./pages/SalesDeckPage').then((m) => ({ default: m.SalesDeckPage })),
);
const CafeMenuTemplate = lazy(() =>
  import('./templates/CafeMenuTemplate').then((m) => ({ default: m.CafeMenuTemplate })),
);
const ClinicSalonTemplate = lazy(() =>
  import('./templates/ClinicSalonTemplate').then((m) => ({ default: m.ClinicSalonTemplate })),
);
const SalePageTemplate = lazy(() =>
  import('./templates/SalePageTemplate').then((m) => ({ default: m.SalePageTemplate })),
);
const FreeQrStandeePage = lazy(() =>
  import('./tools/FreeQrStandeePage').then((m) => ({ default: m.FreeQrStandeePage })),
);
const GpCalculatorPage = lazy(() =>
  import('./tools/GpCalculatorPage').then((m) => ({ default: m.GpCalculatorPage })),
);
const QrPosterPage = lazy(() =>
  import('./tools/QrPosterPage').then((m) => ({ default: m.QrPosterPage })),
);
const InvoiceGenerator = lazy(() =>
  import('./tools/InvoiceGenerator').then((m) => ({ default: m.InvoiceGenerator })),
);

function RouteSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-[#0B2923]">
      <div className="text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-emerald-200 border-t-[#059669]" />
        <p className="mt-3 text-xs font-semibold text-slate-500">Loading storefront...</p>
      </div>
    </div>
  );
}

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
    | 'gp-calc'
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
  if (clean === 'gp-calc' || clean === 'gp' || clean === 'calculator') return { route: 'gp-calc' };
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
    return (
      <Suspense fallback={<RouteSpinner />}>
        <InvoiceGenerator onNavigate={navigate} />
      </Suspense>
    );
  }

  if (parsed.route === 'free-qr') {
    return (
      <Suspense fallback={<RouteSpinner />}>
        <FreeQrStandeePage onNavigate={navigate} />
      </Suspense>
    );
  }

  if (parsed.route === 'gp-calc') {
    return (
      <Suspense fallback={<RouteSpinner />}>
        <GpCalculatorPage onNavigate={navigate} />
      </Suspense>
    );
  }

  if (parsed.route === 'try') {
    return (
      <Suspense fallback={<RouteSpinner />}>
        <LiveSandboxPage onNavigate={navigate} />
      </Suspense>
    );
  }

  if (
    parsed.route === 'tourism' ||
    parsed.route === 'restaurant' ||
    parsed.route === 'villa' ||
    parsed.route === 'clinic'
  ) {
    return (
      <Suspense fallback={<RouteSpinner />}>
        <VerticalLanding
          key={parsed.route}
          vertical={parsed.route as VerticalKind}
          onNavigate={navigate}
        />
      </Suspense>
    );
  }

  if (parsed.route === 'deck') {
    return (
      <Suspense fallback={<RouteSpinner />}>
        <SalesDeckPage onNavigate={navigate} />
      </Suspense>
    );
  }

  if ((parsed.route === 'poster' || parsed.route === 'shop') && slug) {
    if (loadingSlug === slug) {
      return <RouteSpinner />;
    }

    if (loadedShop && loadedShop.slug === slug) {
      return (
        <Suspense fallback={<RouteSpinner />}>
          {parsed.route === 'poster' ? (
            <QrPosterPage shop={loadedShop} onNavigate={navigate} />
          ) : loadedShop.template === 'cafe-menu' ? (
            <CafeMenuTemplate shop={loadedShop} onNavigate={navigate} />
          ) : loadedShop.template === 'clinic-salon' ? (
            <ClinicSalonTemplate shop={loadedShop} onNavigate={navigate} />
          ) : (
            <SalePageTemplate shop={loadedShop} onNavigate={navigate} />
          )}
        </Suspense>
      );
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
