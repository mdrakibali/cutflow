import { and, count, desc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { projects } from '../../db/schema';
import { ApiError } from '../../utils/apiError';
import type { ProjectEntity } from './project.interface';
import type { CreateProjectPayload, UpdateProjectPayload } from './project.validation';

export async function getProjects(
  db: Database,
  ownerId: string,
  limit: number,
  offset: number,
): Promise<{ items: ProjectEntity[]; total: number }> {
  const where = and(eq(projects.ownerId, ownerId), eq(projects.isDeleted, false));
  const [items, totalRow] = await Promise.all([
    db
      .select()
      .from(projects)
      .where(where)
      .orderBy(desc(projects.updatedAt))
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(projects).where(where),
  ]);
  return { items, total: totalRow[0]?.total ?? 0 };
}

export async function getProjectById(db: Database, id: string): Promise<ProjectEntity | null> {
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.isDeleted, false)));
  return row ?? null;
}

export async function createProject(
  db: Database,
  ownerId: string,
  payload: CreateProjectPayload,
): Promise<ProjectEntity> {
  const now = new Date();
  const [created] = await db
    .insert(projects)
    .values({
      id: crypto.randomUUID(),
      ownerId,
      name: payload.name.trim(),
      description: payload.description ?? null,
      aspectRatio: payload.aspectRatio ?? '9:16',
      status: 'draft',
      revision: 1,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!created) throw ApiError.internalServer('Failed to create project.');
  return created;
}

export async function updateProject(
  db: Database,
  id: string,
  currentRevision: number,
  payload: UpdateProjectPayload,
): Promise<ProjectEntity | null> {
  const [updated] = await db
    .update(projects)
    .set({
      ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
      ...(payload.description !== undefined ? { description: payload.description } : {}),
      ...(payload.aspectRatio !== undefined ? { aspectRatio: payload.aspectRatio } : {}),
      ...(payload.status !== undefined ? { status: payload.status } : {}),
      revision: currentRevision + 1,
      updatedAt: new Date(),
    })
    .where(and(eq(projects.id, id), eq(projects.isDeleted, false)))
    .returning();
  return updated ?? null;
}

export async function deleteProject(db: Database, id: string): Promise<boolean> {
  const deleted = await db
    .update(projects)
    .set({ isDeleted: true, updatedAt: new Date() })
    .where(and(eq(projects.id, id), eq(projects.isDeleted, false)))
    .returning({ id: projects.id });
  return deleted.length > 0;
}
