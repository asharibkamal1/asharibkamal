import { SiteFooter } from "@/shared/layout/site-footer";
import { SiteHeader } from "@/shared/layout/site-header";
import { ButtonLink, Container } from "@/shared/ui/primitives";

// Rendered for unknown URLs, outside the (site) layout, so it adds the header and footer itself.
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Container className="flex flex-col items-center py-32 text-center">
          <p className="text-gradient text-7xl font-extrabold">404</p>
          <h1 className="mt-4 text-2xl font-bold">This page doesn&apos;t exist</h1>
          <p className="mt-2 text-muted">It may have moved, or the link is wrong.</p>
          <ButtonLink href="/" className="mt-8">
            Back to home
          </ButtonLink>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
