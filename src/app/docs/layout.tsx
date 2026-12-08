// The docs: the sidebar on the left, the page on the right.
import { Sidebar } from "../../components/Sidebar";
import { SiteFooter } from "../../components/SiteFooter";
import { docs } from "../../lib/docs";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="shell">
        <Sidebar nav={docs.nav} />
        {children}
      </div>
      <SiteFooter />
    </>
  );
}
