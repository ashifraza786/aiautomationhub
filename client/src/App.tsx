import { lazy, Suspense, useLayoutEffect } from "react";
import { Route, Switch, useLocation } from "wouter";

import Offering, { offerings } from "./pages/Offering";
import Legal from "./pages/Legal";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import Home from "./pages/Home";

// ==========================================
// LAZY-LOADED PAGES
// ==========================================

const NotFound = lazy(() => import("@/pages/NotFound"));
const AdminWorkspace = lazy(() => import("./pages/admin/AdminWorkspace"));
const StartProject = lazy(() => import("./pages/StartProject"));
const Solutions = lazy(() => import("./pages/Solutions"));
const AIAutomation = lazy(() => import("./pages/solutions/AIAutomation"));
const CustomSoftware = lazy(() => import("./pages/solutions/CustomSoftware"));
const ERPBusinessSystems = lazy(
  () => import("./pages/solutions/ERPBussinessSystem"),
);
const WebsitesDigitalSolutions = lazy(
  () => import("./pages/solutions/WebsitesDigitalSolutions"),
);
const BusinessGrowth = lazy(() => import("./pages/solutions/BussinessGrowth"));
const BusinessWebsiteCaseStudy = lazy(
  () => import("@/pages/BussinessWebsiteCaseStudy"),
);
const AIAutomationCaseStudy = lazy(
  () => import("@/pages/AiAutomationCaseStudy"),
);
const Technology = lazy(() => import("./pages/Technology"));
const ERPCaseStudy = lazy(() => import("@/pages/ERPCaseStudy"));
const Process = lazy(() => import("./pages/Process"));
const AutomotiveRetailCaseStudy = lazy(
  () => import("@/pages/AutomotiveRetailCaseStudy"),
);
const SkincareEcommerceCaseStudy = lazy(
  () => import("@/pages/SkincareEcommerceCaseStudy"),
);
const About = lazy(() => import("./pages/About"));

const AcademicProject = lazy(() => import("./pages/AcademicProject"));

const Work = lazy(() => import("./pages/Work"));

// ==========================================
// LEGACY BUSINESS SOLUTION ROUTES
// ==========================================

const legacySolutionRoutes = [
  {
    from: "/solutions/reception",
    to: "/solutions#solution-reception",
  },
  {
    from: "/solutions/payments",
    to: "/solutions#solution-payments",
  },
  {
    from: "/solutions/access",
    to: "/solutions#solution-access",
  },
  {
    from: "/solutions/energy",
    to: "/solutions#solution-energy",
  },
  {
    from: "/solutions/inventory",
    to: "/solutions#solution-inventory",
  },
] as const;

// ==========================================
// PROTECT EXISTING SERVICE ROUTES
// ==========================================

const removedSolutionPaths = new Set<string>(
  legacySolutionRoutes.map(({ from }) => from),
);

const activeOfferings = offerings.filter(
  (item) => !removedSolutionPaths.has(item.path),
);

// ==========================================
// LEGACY ROUTE REDIRECT
// ==========================================

function LegacySolutionRedirect({ to }: { to: string }) {
  useLayoutEffect(() => {
    window.location.replace(to);
  }, [to]);

  return (
    <div className="container py-24 text-center">
      <p role="status" className="text-sm text-muted-foreground">
        Redirecting to our updated solutions page…
      </p>

      <a
        href={to}
        className="mt-4 inline-block text-sm font-medium text-primary"
      >
        Continue to solution
      </a>
    </div>
  );
}

// ==========================================
// APPLICATION ROUTER
// ==========================================

function Router() {
  const [path] = useLocation();

  useLayoutEffect(() => {
    if (
      !window.location.hash &&
      /^\/(solutions|services|start-project)(\/|$)/.test(path)
    ) {
      window.scrollTo({
        top: 0,
        behavior: "instant",
      });
    }
  }, [path]);

  // ========================================
  // ADMIN WORKSPACE — EXISTING ROUTING
  // ========================================

  if (/^\/admin(?:\/|$)/i.test(path)) {
    return (
      <Suspense
        fallback={
          <p role="status" className="p-6">
            Loading admin…
          </p>
        }
      >
        <AdminWorkspace />
      </Suspense>
    );
  }

  // ========================================
  // PUBLIC WEBSITE ROUTING
  // ========================================

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <div className="flex-1">
        <Suspense
          fallback={
            <p role="status" className="px-6 pt-40 text-center">
              Loading page…
            </p>
          }
        >
          <Switch>
            {/* HOME */}

            <Route path="/" component={Home} />

            {/* LEGACY BUSINESS SOLUTION REDIRECTS */}

            {legacySolutionRoutes.map(({ from, to }) => (
              <Route key={from} path={from}>
                <LegacySolutionRedirect to={to} />
              </Route>
            ))}

            {/* CONSOLIDATED BUSINESS SOLUTIONS */}

            <Route path="/solutions" component={Solutions} />

            {/* FOUR CORE SERVICE PAGES */}

            <Route path="/solutions/ai-automation" component={AIAutomation} />

            <Route
              path="/solutions/custom-software"
              component={CustomSoftware}
            />

            <Route
              path="/solutions/erp-business-systems"
              component={ERPBusinessSystems}
            />

            <Route
              path="/solutions/websites-digital-solutions"
              component={WebsitesDigitalSolutions}
            />

            {/* BUSINESS GROWTH */}

            <Route
              path="/solutions/business-growth"
              component={BusinessGrowth}
            />

            {/* ADDITIONAL OFFERINGS */}

            {activeOfferings.map((item) => (
              <Route key={item.path} path={item.path}>
                <Offering item={item} />
              </Route>
            ))}

            {/* TECHNOLOGY */}

            <Route path="/technology" component={Technology} />

            {/* PORTFOLIO */}

            <Route path="/work" component={Work} />

            <Route
              path="/work/ai-based-early-detection-of-medication-non-adherence"
              component={AcademicProject}
            />

            <Route
              path="/work/business-website-digital-store"
              component={BusinessWebsiteCaseStudy}
            />

            <Route
              path="/work/ai-automation-case-study"
              component={AIAutomationCaseStudy}
            />

            <Route
              path="/work/erp-management-system"
              component={ERPCaseStudy}
            />
            <Route
              path="/work/erp-management-system"
              component={ERPCaseStudy}
            />

            <Route
              path="/work/automotive-retail-platform"
              component={AutomotiveRetailCaseStudy}
            />
            <Route
              path="/work/intelligent-skincare-ecommerce"
              component={SkincareEcommerceCaseStudy}
            />

            {/* COMPANY */}

            <Route path="/process" component={Process} />

            <Route path="/about" component={About} />

            {/* CONSULTATION */}

            <Route path="/start-project" component={StartProject} />

            {/* LEGAL */}

            <Route path="/privacy-policy">
              <Legal policy="privacy" />
            </Route>

            <Route path="/terms-and-conditions">
              <Legal policy="terms" />
            </Route>

            {/* ERROR HANDLING */}

            <Route path="/404" component={NotFound} />

            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </div>

      <Footer />
    </div>
  );
}

// ==========================================
// APPLICATION PROVIDERS
// ==========================================

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster richColors closeButton position="top-right" />

          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
