import { notFound } from "next/navigation";
import { categories, getCategory, getPostsByCategory, PostCard } from "@/modules/blog";
import { breadcrumbSchema, JsonLd, pageMetadata } from "@/modules/seo";
import { Container, Eyebrow } from "@/shared/ui/primitives";
import { CategoryNav } from "../../category-nav";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/category/[category]">) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  // Empty categories are thin pages: keep them out of Google until they have articles.
  const isEmpty = (await getPostsByCategory(slug)).filter((p) => !p.draft).length === 0;
  return pageMetadata({
    title: `${category.name} Articles`,
    description: category.description,
    path: `/blog/category/${slug}`,
    noIndex: isEmpty,
  });
}

// Pre-rendered at build for every known slug, so the content ships in the HTML (no loading skeleton).
// Unknown slugs render the not-found page; Next.js marks it noindex.
export const instant = false;

export default async function CategoryPage({ params }: PageProps<"/blog/category/[category]">) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  const posts = await getPostsByCategory(slug);

  return (
    <>
      <section className="hero-glow">
        <Container className="py-16 sm:py-20">
          <Eyebrow>Category</Eyebrow>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{category.name}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{category.description}</p>
        </Container>
      </section>
      <Container>
        <CategoryNav categories={categories} active={slug} />
        {posts.length === 0 ? (
          <p className="py-20 text-center text-muted">No articles in this category yet — check back soon.</p>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} headingLevel="h2" />
            ))}
          </div>
        )}
      </Container>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: category.name, path: `/blog/category/${slug}` },
        ])}
      />
    </>
  );
}

