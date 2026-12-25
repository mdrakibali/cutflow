import { desc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { highlightSuggestions } from '../../db/schema';
import type { HighlightStatus, HighlightSuggestionEntity } from './highlight.interface';
import type { UpdateHighlightPayload } from './highlight.validation';

export async function listHighlightsByAnalysis(
  db: Database,
  analysisId: string,
): Promise<HighlightSuggestionEntity[]> {
  return db
    .select()
    .from(highlightSuggestions)
    .where(eq(highlightSuggestions.analysisId, analysisId))
    .orderBy(desc(highlightSuggestions.score));
}

export async function getHighlightById(
  db: Database,
  id: string,
): Promise<HighlightSuggestionEntity | null> {
  const [row] = await db.select().from(highlightSuggestions).where(eq(highlightSuggestions.id, id));
  return row ?? null;
}

export async function updateHighlight(
  db: Database,
  id: string,
  payload: UpdateHighlightPayload,
): Promise<HighlightSuggestionEntity | null> {
  const [updated] = await db
    .update(highlightSuggestions)
    .set({
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.startMs !== undefined ? { startMs: payload.startMs } : {}),
      ...(payload.endMs !== undefined ? { endMs: payload.endMs } : {}),
      updatedAt: new Date(),
    })
    .where(eq(highlightSuggestions.id, id))
    .returning();
  return updated ?? null;
}

export async function setHighlightStatus(
  db: Database,
  id: string,
  status: HighlightStatus,
): Promise<HighlightSuggestionEntity | null> {
  const [updated] = await db
    .update(highlightSuggestions)
    .set({ status, updatedAt: new Date() })
    .where(eq(highlightSuggestions.id, id))
    .returning();
  return updated ?? null;
}
