import { pageHead, structuredData } from "@/lib/pageHead";
import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { PlayCorner } from "@/components/site/PlayCorner";
import { Discover } from "@/components/site/Explore";
import { Hero } from "@/components/site/Hero";
import { About, Features } from "@/components/site/About";
import { Maryam } from "@/components/site/Maryam";
import { AppPreview } from "@/components/site/AppPreview";
import { StickerPlayground } from "@/components/site/StickerPlayground";
import { CalmRoom } from "@/components/site/CalmRoom";
import { GlowPoints } from "@/components/site/GlowPoints";
import { YouTubeHub } from "@/components/site/YouTubeHub";
import { Themes, Widgets, Updates, FAQ } from "@/components/site/Misc";
import { DownloadCTA, Footer } from "@/components/site/Download";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    ...pageHead(
      "/",
      "جيرلي فايبس | روتين البنات وألعاب وأفكار للدراسة مع مريم | Girly Vibes",
      "اكتشفي تطبيق جيرلي فايبس بالعربية. رتّبي روتينكِ، وصمّمي لوحة أحلامكِ، وجرّبي ألعاب الأزياء، واقرئي أدلة فيديوهات مريم للدراسة والعطلة.",
    ),
    scripts: [
      structuredData({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Girly Vibes",
        alternateName: "جيرلي فايبس",
        url: "https://girly-vibes.com/",
        inLanguage: "ar",
      }),
    ],
  }),
});

function Index() {
  return (
    <div className="min-h-screen bg-[color:var(--background)] text-[color:var(--mauve)] overflow-x-hidden relative">
      <div className="relative z-10">
        <Header />
        <main className="home-story" id="main-content" tabIndex={-1}>
          <Hero />
          <About />
          <Features />
          <Maryam />
          <AppPreview />
          <PlayCorner />
          <Discover />
          <StickerPlayground />
          <CalmRoom />
          <GlowPoints />
          <YouTubeHub />
          <Themes />
          <Widgets />
          <Updates />
          <DownloadCTA />
          <FAQ />
        </main>
        <Footer />
      </div>
    </div>
  );
}
