# SEO playbook — asharibkamal.com

Based on Google Search Essentials (technical requirements, spam policies, key best practices).
Last reviewed: 2026-12-19.

## 1. Keyword map (one main keyword per page)

| Page | Main keyword | Supporting keywords | Intent |
|---|---|---|---|
| `/` | Asharib Kamal | Asharib Kamal .NET developer, senior .NET developer Pakistan | Brand |
| `/about` | About Asharib Kamal | .NET developer Islamabad | Brand / trust |
| `/hire-me` | freelance ASP.NET Core developer | hire .NET developer, freelance .NET developer Pakistan, .NET SaaS developer | Clients |
| `/portfolio` | .NET developer portfolio | ASP.NET Core case studies, SaaS portfolio | Clients |
| `/blog/clean-architecture-aspnet-core-practical-guide` | clean architecture asp.net core | clean architecture .NET example, asp.net core project structure | Readers |
| `/blog/background-services-dotnet-complete-guide` | background service .net | BackgroundService asp.net core, .NET hosted service, PeriodicTimer | Readers |
| `/products/dotnet-clean-architecture-starter-kit` | .NET clean architecture template | asp.net core starter template | Buyers |
| `/newsletter` | developer newsletter | .NET newsletter, earn online as a developer | Subscribers |

Realistic expectations: your **name** ranks first within days of indexing. **Long-tail** technical
keywords (above) can reach page 1 in 1–6 months with good articles. Broad keywords
(e.g. ".NET", "AI tools") are dominated by Microsoft and big sites — don't target them directly.

## 2. Content plan (next articles, highest value first)

Each targets a specific long-tail search and links to a product or the hire-me page.

1. **Earn in dollars from Pakistan as a developer** (draft exists) — keyword: *earn in dollars from Pakistan* — links to newsletter + side-income playbook.
2. **AI tools I actually use as a software engineer** (draft exists) — keyword: *AI tools for .NET developers*.
3. **How I built a SaaS while working full-time** (draft exists) — keyword: *build SaaS side project* — links to AppraisalKaro.
4. **Repository vs. no repository with EF Core** — keyword: *repository pattern EF Core*.
5. **Global error handling in ASP.NET Core** — keyword: *asp.net core global exception handling*.
6. **Result pattern in C#** — keyword: *result pattern c#* (natural follow-up to the Clean Architecture post).
7. **Migrating Web Forms to ASP.NET Core** — keyword: *web forms to asp.net core migration* (matches your modernisation service).
8. **Hosting ASP.NET Core / Next.js on a VPS with Docker + Caddy** — keyword: *deploy asp.net core docker caddy* (you did this for real).
9. **Freelancing on LinkedIn as a Pakistani developer** — keyword: *find freelance clients linkedin*.

Publishing rhythm: 1 article per week beats 10 in one month.

## 3. Writing checklist (every article)

- [ ] Main keyword in the **title**, the **first paragraph**, and at least one **H2** — naturally, never stuffed.
- [ ] Title ≤ 60 characters; description 120–155 characters (frontmatter `description`).
- [ ] Include **your own experience**: a real project, number, mistake or screenshot. This is what Google calls *Experience* (E-E-A-T) and what separates you from AI-generated content.
- [ ] 800+ words for guides, with code that actually compiles.
- [ ] 2–4 **internal links** to related posts, a product, or `/hire-me`.
- [ ] Images: descriptive `alt` text, compressed.
- [ ] Remove `draft: true` only when it's finished.

## 4. Google rules to never break (spam policies)

- No **scaled content**: don't mass-publish AI-written articles without adding your own experience and checking every fact.
- No **keyword stuffing**: write for people; repeat a keyword only where it reads naturally.
- No **hidden text or links**, no **cloaking**, no **sneaky redirects**.
- No **link spam**: never buy links or join link exchanges. Earn links by being useful (guides, tools, open-source).
- **Affiliate links** only with genuine personal recommendations (as on `/resources`), marked `rel="sponsored"` (automatic).
- Don't copy other sites' content.

## 5. Already done technically (keep it this way)

- HTTPS everywhere, `www` → apex redirect, one canonical URL per page.
- Mobile-friendly (tested at 375 px), fast (Lighthouse mobile 90–100), no layout shift.
- Unique title + description on every page; social share image on every page.
- Structured data: Person, WebSite, ProfilePage (`/about`), BlogPosting, BreadcrumbList, Product.
- `sitemap.xml` with accurate article dates; empty categories noindexed and excluded.
- Content is in the initial HTML (no client-side-only rendering).
- `robots.txt` + `noindex` controlled by `siteConfig.launched`.

## 6. Launch day

1. Set `launched: true` in `src/config/site.ts`, commit, `bash deploy/deploy.sh`.
2. Google Search Console → add **Domain** property `asharibkamal.com` → verify with the TXT record at Namecheap.
3. Submit `https://asharibkamal.com/sitemap.xml`.
4. Use **URL Inspection → Request indexing** for `/`, `/about`, `/hire-me` and both articles.
5. Also add the site to **Bing Webmaster Tools** (import from Search Console — one click).
6. Share both articles on LinkedIn — first real visitors and first links.

## 7. After launch (monthly)

- Search Console → **Performance**: which queries show you; improve titles of pages with many impressions but few clicks.
- Search Console → **Pages**: fix anything "not indexed" that should be.
- Search Console → **Core Web Vitals**: should stay green.
- Use Google Keyword Planner (free) or Search Console data to pick the next article topics.
