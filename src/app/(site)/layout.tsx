import { JsonLd, personSchema, websiteSchema } from "@/modules/seo";
import { AnnouncementBar, ReadOnlyBanner } from "@/shared/layout/announcement-bar";
import { SiteFooter } from "@/shared/layout/site-footer";
import { SiteHeader } from "@/shared/layout/site-header";

/** Public site chrome: announcement bar, header, footer. The /admin area has its own layout. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SkipLink />
      <ReadOnlyBanner />
      <AnnouncementBar />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <JsonLd data={personSchema()} />
      <JsonLd data={websiteSchema()} />
    </>
  );
}

function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2"
    >
      Skip to content
    </a>
  );
}
