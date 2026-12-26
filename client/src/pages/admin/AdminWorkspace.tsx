import { useLocation } from "wouter";
import LeadsDashboard from "../LeadsDashboard";
import NotFound from "../NotFound";

export default function AdminWorkspace() {
  const [path] = useLocation();
  return /^\/admin(?:\/(?:dashboard|intelligence|enquiries|notifications|finance|invoices|projects(?:\/(?:new\/)?[1-9][0-9]{0,9})?|clients|leads(?:\/(?:new|[1-9][0-9]{0,9}))?|follow-ups))?\/?$/i.test(
    path,
  ) ? (
    <LeadsDashboard />
  ) : (
    <NotFound />
  );
}
