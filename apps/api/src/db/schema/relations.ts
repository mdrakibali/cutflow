import { relations } from 'drizzle-orm';

import { account, session, user } from './auth.schema';
import { captions } from './caption.schema';
import { clips } from './clip.schema';
import { exportConfigs } from './export.schema';
import { mediaAssets } from './media.schema';
import { projects } from './project.schema';

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  projects: many(projects),
  mediaAssets: many(mediaAssets),
}));

export const projectRelations = relations(projects, ({ one, many }) => ({
  owner: one(user, { fields: [projects.ownerId], references: [user.id] }),
  assets: many(mediaAssets),
  clips: many(clips),
  captions: many(captions),
  exportConfig: one(exportConfigs),
}));

export const mediaAssetRelations = relations(mediaAssets, ({ one, many }) => ({
  owner: one(user, { fields: [mediaAssets.ownerId], references: [user.id] }),
  project: one(projects, { fields: [mediaAssets.projectId], references: [projects.id] }),
  clips: many(clips),
}));

export const clipRelations = relations(clips, ({ one, many }) => ({
  project: one(projects, { fields: [clips.projectId], references: [projects.id] }),
  sourceAsset: one(mediaAssets, { fields: [clips.sourceAssetId], references: [mediaAssets.id] }),
  captions: many(captions),
}));

export const captionRelations = relations(captions, ({ one }) => ({
  project: one(projects, { fields: [captions.projectId], references: [projects.id] }),
  clip: one(clips, { fields: [captions.clipId], references: [clips.id] }),
}));

export const exportConfigRelations = relations(exportConfigs, ({ one }) => ({
  project: one(projects, { fields: [exportConfigs.projectId], references: [projects.id] }),
}));
