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

const About = lazy(() => import("./pages/About"));

const AcademicProject = lazy(() => import("./pages/AcademicProject"));

const Work = lazy(() => import("./pages/Work"));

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

  // Admin workspace routing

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

  // Public website routing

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
            <Route path="/" component={Home} />

            {offerings.map((item) => (
              <Route key={item.path} path={item.path}>
                <Offering item={item} />
              </Route>
            ))}

            <Route path="/solutions" component={Solutions} />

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

            <Route
              path="/solutions/business-growth"
              component={BusinessGrowth}
            />

            <Route path="/technology" component={Technology} />

            <Route path="/work" component={Work} />

            <Route
              path="/work/ai-based-early-detection-of-medication-non-adherence"
              component={AcademicProject}
            />

            <Route path="/process" component={Process} />

            <Route path="/about" component={About} />

            <Route path="/start-project" component={StartProject} />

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

            <Route path="/privacy-policy">
              <Legal policy="privacy" />
            </Route>

            <Route path="/terms-and-conditions">
              <Legal policy="terms" />
            </Route>

            <Route path="/404" component={NotFound} />

            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </div>

      <Footer />
    </div>
  );
}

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
