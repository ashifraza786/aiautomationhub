import Offering, { offerings } from "./pages/Offering";
import { useLayoutEffect } from "react";
import { useLocation } from "wouter";
import Legal from "./pages/Legal";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";

import NotFound from "@/pages/NotFound";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import Home from "./pages/Home";
import LeadsDashboard from "./pages/LeadsDashboard";
import StartProject from "./pages/StartProject";
import Solutions from "./pages/Solutions";
import AIAutomation from "./pages/solutions/AIAutomation";
import CustomSoftware from "./pages/solutions/CustomSoftware";
import ERPBusinessSystems from "./pages/solutions/ERPBussinessSystem";
import WebsitesDigitalSolutions from "./pages/solutions/WebsitesDigitalSolutions";
import BusinessGrowth from "./pages/solutions/BussinessGrowth";
import BusinessWebsiteCaseStudy from "@/pages/BussinessWebsiteCaseStudy";
import AIAutomationCaseStudy from "@/pages/AiAutomationCaseStudy";
import Technology from "./pages/Technology";
import ERPCaseStudy from "@/pages/ERPCaseStudy";
import Process from "./pages/Process";
import About from "./pages/About";
import AcademicProject from "./pages/AcademicProject";
import Work from "./pages/Work";

function Router() {
  const [path] = useLocation();
  useLayoutEffect(() => {
    if (
      !window.location.hash &&
      /^\/(solutions|services|start-project)(\/|$)/.test(path)
    )
      window.scrollTo({ top: 0, behavior: "instant" });
  }, [path]);
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <div className="flex-1">
        <Switch>
          <Route path="/" component={Home} />

          {offerings.map((item) => (
            <Route key={item.path} path={item.path}>
              <Offering item={item} />
            </Route>
          ))}
          <Route path="/solutions" component={Solutions} />
          <Route path="/solutions/ai-automation" component={AIAutomation} />
          <Route path="/solutions/custom-software" component={CustomSoftware} />
          <Route
            path="/solutions/erp-business-systems"
            component={ERPBusinessSystems}
          />
          <Route
            path="/solutions/websites-digital-solutions"
            component={WebsitesDigitalSolutions}
          />
          <Route path="/solutions/business-growth" component={BusinessGrowth} />

          <Route path="/technology" component={Technology} />
          <Route path="/work" component={Work} />
          <Route
            path="/work/ai-based-early-detection-of-medication-non-adherence"
            component={AcademicProject}
          />
          <Route path="/process" component={Process} />
          <Route path="/about" component={About} />

          <Route path="/start-project" component={StartProject} />
          <Route path="/leads" component={LeadsDashboard} />
          <Route
            path="/work/business-website-digital-store"
            component={BusinessWebsiteCaseStudy}
          />
          <Route
            path="/work/ai-automation-case-study"
            component={AIAutomationCaseStudy}
          />
          <Route path="/work/erp-management-system" component={ERPCaseStudy} />
          <Route path="/privacy-policy">
            <Legal policy="privacy" />
          </Route>
          <Route path="/terms-and-conditions">
            <Legal policy="terms" />
          </Route>
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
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
