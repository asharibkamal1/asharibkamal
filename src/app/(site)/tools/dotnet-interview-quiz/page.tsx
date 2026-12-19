import Link from "next/link";
import { FreePageShell } from "@/modules/free/components";
import { pageMetadata } from "@/modules/seo";
import { InterviewQuiz } from "@/modules/tools/interview-quiz";
import { getQuizQuestions } from "@/modules/tools/quiz-data";

export async function generateMetadata() {
  const quizQuestions = await getQuizQuestions();
  return pageMetadata({
  title: ".NET Interview Questions Quiz (C#, ASP.NET Core, EF Core)",
  absoluteTitle: true,
  description: `Practise ${quizQuestions.length} real .NET interview questions on C#, async, dependency injection, ASP.NET Core, EF Core and architecture, with an explanation for each answer.`,
  path: "/tools/dotnet-interview-quiz",
  });
}

export default async function QuizPage() {
  const quizQuestions = await getQuizQuestions();
  const topics = [...new Set(quizQuestions.map((q) => q.topic))];
  return (
    <FreePageShell
      eyebrow="Free tool · Interview prep"
      title={
        <>
          .NET <span className="text-gradient">Interview Quiz</span>
        </>
      }
      intro={`${quizQuestions.length} questions I'd actually ask in a .NET interview — each with an explanation, so you learn from every answer.`}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Tools", path: "/tools" },
        { name: ".NET Interview Quiz", path: "/tools/dotnet-interview-quiz" },
      ]}
      explainer={
        <>
          <h2>What the quiz covers</h2>
          <p>Topics: {topics.join(", ")}.</p>
          <p>
            These aren&apos;t trivia — they&apos;re the concepts behind real production bugs: captive dependencies,
            thread-pool starvation, N+1 queries and leaked secrets. If you can explain each answer in your own words,
            you&apos;re in good shape for most mid-level .NET interviews.
          </p>
          <h2>Keep learning</h2>
          <p>
            Follow the <Link href="/free/dotnet-roadmap-2026">ASP.NET Core Roadmap 2026</Link>, or go deeper with{" "}
            <Link href="/blog/background-services-dotnet-complete-guide">Background Services in .NET</Link> and{" "}
            <Link href="/blog/clean-architecture-aspnet-core-practical-guide">Clean Architecture in ASP.NET Core</Link>.
          </p>
        </>
      }
    >
      <div className="mx-auto max-w-3xl">
        <InterviewQuiz questions={quizQuestions} />
      </div>
    </FreePageShell>
  );
}
