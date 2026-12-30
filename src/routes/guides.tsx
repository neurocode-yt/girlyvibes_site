import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Download";
import styles from "./-guides.css?url";

export const Route = createFileRoute("/guides")({
  head: () => ({ links: [{ rel: "stylesheet", href: styles }] }),
  component: GuidesLayout,
});

function GuidesLayout() {
  return (
    <>
      <Header />
      <main id="main-content" className="gv-guides" lang="ar" dir="rtl" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
