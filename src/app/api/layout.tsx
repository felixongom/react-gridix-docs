import { ApiSidebar } from "../../components/ApiSidebar";
import { SiteFooter } from "../../components/SiteFooter";
import { api } from "../../lib/docs";

export default function ApiLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="shell">
        <ApiSidebar groups={api.groups} />
        {children}
      </div>
      <SiteFooter />
    </>
  );
}
