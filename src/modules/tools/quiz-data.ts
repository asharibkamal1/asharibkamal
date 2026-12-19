// .NET interview quiz questions — stored in the database (quiz_questions), edited in /admin/quiz.
import { cacheLife, cacheTag } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { FREE_TAG } from "@/modules/free/roadmap";

/** `answer` is the index of the correct option. */
export type QuizQuestion = { id: string; topic: string; question: string; options: string[]; answer: number; explanation: string };

export async function getQuizQuestions(): Promise<QuizQuestion[]> {
  "use cache";
  cacheTag(FREE_TAG);
  cacheLife("days");
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.quizQuestions)
    .where(eq(schema.quizQuestions.published, true))
    .orderBy(asc(schema.quizQuestions.sortOrder));
  return rows.map((r) => ({ id: r.id, topic: r.topic, question: r.question, options: r.options, answer: r.answer, explanation: r.explanation }));
}
