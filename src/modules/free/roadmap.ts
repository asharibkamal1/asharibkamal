// ASP.NET Core Developer Roadmap 2026 — content for /free/dotnet-roadmap-2026.
// Each item has a stable id (used to save checklist progress in the browser) and an official docs link.

export type RoadmapItem = { id: string; title: string; why: string; link?: { label: string; href: string } };
export type RoadmapStage = { id: string; level: "Beginner" | "Intermediate" | "Advanced"; title: string; summary: string; items: RoadmapItem[] };

const ms = (path: string) => `https://learn.microsoft.com/${path}`;

export const roadmap: RoadmapStage[] = [
  {
    id: "csharp",
    level: "Beginner",
    title: "C# and .NET fundamentals",
    summary: "The language and runtime every other step builds on.",
    items: [
      { id: "cs-basics", title: "C# syntax, types and control flow", why: "Value vs. reference types, nullability and pattern matching come up in every code review.", link: { label: "C# docs", href: ms("dotnet/csharp/") } },
      { id: "cs-oop", title: "Classes, records, interfaces and generics", why: "Records and generics are how modern .NET models data cleanly.", link: { label: "C# type system", href: ms("dotnet/csharp/fundamentals/types/") } },
      { id: "cs-linq", title: "LINQ and collections", why: "You'll query in-memory data and databases with the same LINQ skills.", link: { label: "LINQ", href: ms("dotnet/csharp/linq/") } },
      { id: "cs-async", title: "async/await and Tasks", why: "Every web request is async; getting this wrong causes deadlocks and thread starvation.", link: { label: "Async programming", href: ms("dotnet/csharp/asynchronous-programming/") } },
      { id: "cs-cli", title: "The dotnet CLI, projects and NuGet", why: "Creating, building and packaging projects without an IDE is a core professional skill.", link: { label: ".NET CLI", href: ms("dotnet/core/tools/") } },
      { id: "cs-git", title: "Git and GitHub", why: "Branches, pull requests and clean commits are expected from day one in any team." },
    ],
  },
  {
    id: "web",
    level: "Beginner",
    title: "ASP.NET Core web APIs",
    summary: "Build and expose real HTTP APIs.",
    items: [
      { id: "web-http", title: "HTTP basics: methods, status codes, headers, JSON", why: "APIs are just HTTP — knowing it well makes debugging easy.", link: { label: "MDN HTTP", href: "https://developer.mozilla.org/docs/Web/HTTP" } },
      { id: "web-minimal", title: "Minimal APIs and controllers", why: "Know both styles; most new services start with minimal APIs.", link: { label: "ASP.NET Core docs", href: ms("aspnet/core/") } },
      { id: "web-di", title: "Dependency injection and service lifetimes", why: "Singleton vs. scoped vs. transient bugs are some of the most common in production.", link: { label: "Dependency injection", href: ms("aspnet/core/fundamentals/dependency-injection") } },
      { id: "web-config", title: "Configuration, options pattern and environments", why: "Secrets and settings per environment, without hard-coding.", link: { label: "Configuration", href: ms("aspnet/core/fundamentals/configuration/") } },
      { id: "web-validation", title: "Validation and error handling (ProblemDetails)", why: "Consistent, safe error responses are what separate hobby APIs from production APIs." },
      { id: "web-openapi", title: "OpenAPI documentation", why: "Front-end and mobile teams consume your API through its contract." },
    ],
  },
  {
    id: "data",
    level: "Intermediate",
    title: "Data and EF Core",
    summary: "Store and query data efficiently and safely.",
    items: [
      { id: "data-sql", title: "SQL fundamentals: joins, indexes, transactions", why: "EF Core writes SQL for you, but you still need to read and tune it.", link: { label: "SQL Server docs", href: ms("sql/sql-server/") } },
      { id: "data-ef", title: "EF Core: DbContext, migrations, relationships", why: "The default data-access tool for most .NET applications.", link: { label: "EF Core docs", href: ms("ef/core/") } },
      { id: "data-perf", title: "Query performance: N+1, tracking, projections", why: "Most slow .NET APIs are slow because of database access, not C#.", link: { label: "EF Core performance", href: ms("ef/core/performance/") } },
      { id: "data-cache", title: "Caching (in-memory, distributed, output caching)", why: "The cheapest way to make a busy API fast." },
    ],
  },
  {
    id: "security",
    level: "Intermediate",
    title: "Security and authentication",
    summary: "Protect users and data.",
    items: [
      { id: "sec-auth", title: "Authentication and authorization (cookies, JWT, policies)", why: "Every real application has users and permissions.", link: { label: "ASP.NET Core security", href: ms("aspnet/core/security/") } },
      { id: "sec-owasp", title: "OWASP Top 10", why: "Injection, broken access control and secrets in code are still the most common breaches.", link: { label: "OWASP Top 10", href: "https://owasp.org/www-project-top-ten/" } },
      { id: "sec-secrets", title: "Secrets management (user secrets, Key Vault, env vars)", why: "Leaked connection strings and API keys are an everyday incident." },
      { id: "sec-ratelimit", title: "Rate limiting and input validation", why: "Protects your API from abuse and your bill from surprises." },
    ],
  },
  {
    id: "architecture",
    level: "Intermediate",
    title: "Architecture and design",
    summary: "Keep codebases changeable as they grow.",
    items: [
      { id: "arch-solid", title: "SOLID and clean code", why: "Shared vocabulary for code reviews and design discussions." },
      { id: "arch-clean", title: "Clean Architecture", why: "A proven structure for long-lived business systems.", link: { label: "My practical guide", href: "/blog/clean-architecture-aspnet-core-practical-guide" } },
      { id: "arch-vsa", title: "Vertical Slice Architecture", why: "Organise by feature instead of by layer — great for fast-moving teams." },
      { id: "arch-patterns", title: "Design patterns: Strategy, Factory, Decorator, Result", why: "Recognising patterns makes unfamiliar code readable." },
      { id: "arch-background", title: "Background jobs and queues", why: "Emails, imports and scheduled work belong outside the request.", link: { label: "My BackgroundService guide", href: "/blog/background-services-dotnet-complete-guide" } },
    ],
  },
  {
    id: "quality",
    level: "Intermediate",
    title: "Testing and code quality",
    summary: "Ship with confidence.",
    items: [
      { id: "test-unit", title: "Unit testing with xUnit", why: "Fast feedback on business rules.", link: { label: ".NET testing", href: ms("dotnet/core/testing/") } },
      { id: "test-integration", title: "Integration tests with WebApplicationFactory", why: "Tests the real HTTP pipeline, DI and database together.", link: { label: "Integration tests", href: ms("aspnet/core/test/integration-tests") } },
      { id: "test-analyzers", title: "Analyzers, formatting and code review habits", why: "Automated rules catch problems before reviewers (and AI tools) do." },
    ],
  },
  {
    id: "ops",
    level: "Advanced",
    title: "Deployment, DevOps and cloud",
    summary: "Get code to production and keep it healthy.",
    items: [
      { id: "ops-docker", title: "Docker and containers", why: "The standard way to package and run .NET services anywhere.", link: { label: "Containerize .NET", href: ms("dotnet/core/docker/introduction") } },
      { id: "ops-ci", title: "CI/CD with GitHub Actions or Azure DevOps", why: "Every push built, tested and deployable." },
      { id: "ops-logging", title: "Structured logging, health checks and OpenTelemetry", why: "You can't fix what you can't see in production.", link: { label: "Observability", href: ms("dotnet/core/diagnostics/observability-with-otel") } },
      { id: "ops-cloud", title: "One cloud platform (Azure or AWS)", why: "App hosting, databases and storage — enough to deploy your own projects." },
      { id: "ops-linux", title: "Linux server basics, a reverse proxy and HTTPS", why: "Run your own VPS: SSH, firewalls, Nginx or Caddy, and free certificates." },
    ],
  },
  {
    id: "ai",
    level: "Advanced",
    title: "AI for .NET developers",
    summary: "Use AI well — as a tool and inside your products.",
    items: [
      { id: "ai-assist", title: "AI coding assistants, used responsibly", why: "Faster boilerplate and tests — but you review every line you merge." },
      { id: "ai-api", title: "Calling LLM APIs from .NET", why: "Summaries, classification and chat features are now common product requirements.", link: { label: ".NET AI docs", href: ms("dotnet/ai/") } },
      { id: "ai-rag", title: "Retrieval-augmented generation (RAG) and embeddings", why: "How AI answers questions about your own company data." },
      { id: "ai-agents", title: "Tool calling and agents", why: "Letting models call your APIs safely is the next big integration skill." },
    ],
  },
];

export const roadmapItemCount = roadmap.reduce((n, s) => n + s.items.length, 0);
