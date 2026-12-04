import * as React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HomePage } from "@/pages/HomePage";

const DemosPage = React.lazy(() =>
  import("@/pages/DemosPage").then((m) => ({ default: m.DemosPage }))
);
const CatalogPage = React.lazy(() =>
  import("@/pages/CatalogPage").then((m) => ({ default: m.CatalogPage }))
);
const UsePage = React.lazy(() =>
  import("@/pages/UsePage").then((m) => ({ default: m.UsePage }))
);
const RightsPage = React.lazy(() =>
  import("@/pages/RightsPage").then((m) => ({ default: m.RightsPage }))
);
const PrivacyPage = React.lazy(() =>
  import("@/pages/PrivacyPage").then((m) => ({ default: m.PrivacyPage }))
);
const TakedownPage = React.lazy(() =>
  import("@/pages/TakedownPage").then((m) => ({ default: m.TakedownPage }))
);
const NotFoundPage = React.lazy(() =>
  import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);
import { RouterProvider, useRouter } from "@/lib/router";
import { useDocumentMeta } from "@/lib/page-meta";

function CurrentPage() {
  const { path, navigate } = useRouter();

  React.useEffect(() => {
    if (path === "/" && window.location.hash.startsWith("#demo-")) {
      navigate(`/demos${window.location.hash}`, { replace: true });
    }
  }, [path, navigate]);

  switch (path) {
    case "/":
      return <HomePage />;
    case "/demos":
      return <DemosPage />;
    case "/catalog":
      return <CatalogPage />;
    case "/use":
      return <UsePage />;
    case "/rights":
      return <RightsPage />;
    case "/privacy":
      return <PrivacyPage />;
    case "/takedown":
      return <TakedownPage />;
    default:
      return <NotFoundPage />;
  }
}

function Shell() {
  useDocumentMeta();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-amber focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-graphite"
      >
        Skip to content
      </a>

      <SiteHeader />

      <main id="main" tabIndex={-1} className="outline-none">
        <React.Suspense
          fallback={
            <div className="mx-auto max-w-[1200px] px-5 py-20 text-sm text-ink/50 sm:px-8">
              Loading...
            </div>
          }
        >
          <CurrentPage />
        </React.Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <Shell />
    </RouterProvider>
  );
}
