import Link from "next/link";
import { FreePageShell } from "@/modules/free/components";
import { pageMetadata } from "@/modules/seo";
import { PatternPicker } from "@/modules/tools/pattern-picker";

export const metadata = pageMetadata({
  title: "Software Architecture Picker for .NET Projects",
  description:
    "Not sure whether to use Clean Architecture, vertical slices, a modular monolith or microservices? Answer 5 questions and get a reasoned recommendation.",
  path: "/tools/architecture-pattern-picker",
});

export default function PatternPickerPage() {
  return (
    <FreePageShell
      eyebrow="Free tool · Architecture"
      title={
        <>
          Architecture <span className="text-gradient">Pattern Picker</span>
        </>
      }
      intro="Answer five questions about your team and project. You'll get the architecture that fits best, why, what to watch out for — and a runner-up."
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Tools", path: "/tools" },
        { name: "Architecture Pattern Picker", path: "/tools/architecture-pattern-picker" },
      ]}
      explainer={
        <>
          <h2>There is no &ldquo;best&rdquo; architecture</h2>
          <p>
            Every structure trades something. Microservices buy independent deployment at the cost of distributed-system
            complexity. Clean Architecture buys long-term changeability at the cost of more files and ceremony. A simple
            layered app is fastest to build and hardest to keep tidy as it grows.
          </p>
          <p>
            The picker weighs team size, domain complexity, expected lifetime, deployment needs and what matters most to
            you right now. Treat the result as a starting point for a conversation, not a rule.
          </p>
          <h2>Learn more</h2>
          <p>
            Read <Link href="/blog/clean-architecture-aspnet-core-practical-guide">Clean Architecture in ASP.NET Core</Link>{" "}
            for a hands-on example, or{" "}
            <Link href="/hire-me">get in touch</Link> if you want a second opinion on your project.
          </p>
        </>
      }
    >
      <div className="mx-auto max-w-4xl">
        <PatternPicker />
      </div>
    </FreePageShell>
  );
}
