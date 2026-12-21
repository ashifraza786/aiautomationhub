import { useLocation } from "wouter";
import LeadsDashboard from "../LeadsDashboard";
import NotFound from "../NotFound";

export default function AdminWorkspace() {
  const [path] = useLocation();
  return /^\/admin(?:\/(?:dashboard|leads))?\/?$/i.test(path) ? (
    <LeadsDashboard />
  ) : (
    <NotFound />
  );
}
