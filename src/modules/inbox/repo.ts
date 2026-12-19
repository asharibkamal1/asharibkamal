import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

// Writes never throw: a database problem must not break a visitor's form submission.

export async function saveContactMessage(input: {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
}): Promise<number | null> {
  try {
    const db = await getDb();
    const [row] = await db
      .insert(schema.contactMessages)
      .values({ ...input, budget: input.budget || null })
      .returning({ id: schema.contactMessages.id });
    return row.id;
  } catch (error) {
    console.error("[inbox] could not save contact message", error);
    return null;
  }
}

export async function markContactEmailSent(id: number) {
  try {
    const db = await getDb();
    await db.update(schema.contactMessages).set({ emailSent: true }).where(eq(schema.contactMessages.id, id));
  } catch (error) {
    console.error("[inbox] could not update contact message", error);
  }
}

export async function saveSubscriber(input: { email: string; source: string; kitOk: boolean }) {
  try {
    const db = await getDb();
    await db.insert(schema.subscribers).values(input);
  } catch (error) {
    console.error("[inbox] could not save subscriber", error);
  }
}
