/**
 * Copyright (c) 2026 Custom Agile LLC. All rights reserved.
 */

import type { RallyContext } from '@customagile/widget-ai/types/rally-context';
import { wsapiQueryAll, wsapiUpdate } from '@customagile/widget-ai/data/wsapi';
import type { ArtifactTypeKey } from '@customagile/widget-ai/types/rally-registry';
import type { StoryMappingDataProvider, EpicItem, FeatureItem, ChildRef } from './types';

// ── Field fetch lists ──────────────────────────────────────────────────

const EPIC_FIELDS = 'ObjectID,FormattedID,Name,_ref,Children,DragAndDropRank';
const FEATURE_FIELDS = 'ObjectID,FormattedID,Name,_ref,Theme,Parent,DragAndDropRank,State,Owner';

// ── Mappers ────────────────────────────────────────────────────────────

function mapChildRef(r: Record<string, unknown>): ChildRef {
  return {
    _ref: (r._ref as string) ?? '',
    _refObjectName: (r._refObjectName as string) ?? '',
    ObjectID: r.ObjectID as number | undefined,
    FormattedID: r.FormattedID as string | undefined,
    Rank: r.Rank as number | undefined,
  };
}

function mapEpics(results: Record<string, unknown>[]): EpicItem[] {
  return results.map((r) => {
    const childrenRaw = r.Children as { _tagsNameArray?: unknown[]; Count?: number; _ref?: string } | null | undefined;
    let children: ChildRef[] = [];
    if (childrenRaw && Array.isArray((childrenRaw as Record<string, unknown>)._tagsNameArray)) {
      children = ((childrenRaw as Record<string, unknown>)._tagsNameArray as Record<string, unknown>[]).map(mapChildRef);
    }
    return {
      ObjectID: r.ObjectID as number,
      FormattedID: r.FormattedID as string,
      Name: (r.Name as string) ?? '',
      _ref: (r._ref as string) ?? '',
      Children: children,
      DragAndDropRank: (r.DragAndDropRank as string | null) ?? null,
    };
  });
}

function mapFeatures(results: Record<string, unknown>[]): FeatureItem[] {
  return results.map((r) => {
    const parent = r.Parent as Record<string, unknown> | null | undefined;
    const owner = r.Owner as { _refObjectName?: string } | null | undefined;
    const state = r.State as { _refObjectName?: string } | string | null | undefined;
    return {
      ObjectID: r.ObjectID as number,
      FormattedID: r.FormattedID as string,
      Name: (r.Name as string) ?? '',
      _ref: (r._ref as string) ?? '',
      Theme: (r.Theme as string) ?? '',
      Parent: parent ? mapChildRef(parent) : null,
      DragAndDropRank: (r.DragAndDropRank as string | null) ?? null,
      State: typeof state === 'string' ? state : (state?._refObjectName ?? null),
      OwnerName: owner?._refObjectName ?? null,
    };
  });
}

// ── Provider factory ───────────────────────────────────────────────────

export function createRallyProvider(ctx: RallyContext): StoryMappingDataProvider {
  const workspaceRef =
    typeof ctx.GlobalScope.Workspace === 'string'
      ? ctx.GlobalScope.Workspace
      : ctx.GlobalScope.Workspace._ref;

  const projectRef =
    typeof ctx.GlobalScope.Project === 'string'
      ? ctx.GlobalScope.Project
      : ctx.GlobalScope.Project._ref;

  return {
    async fetchEpics(epicType) {
      const results = await wsapiQueryAll(epicType as ArtifactTypeKey, {
        fetch: EPIC_FIELDS,
        workspace: workspaceRef || undefined,
        project: projectRef || undefined,
        projectScopeDown: ctx.GlobalScope.ProjectScopeDown,
        order: 'DragAndDropRank',
        pagesize: 200,
      });
      return mapEpics(results as Record<string, unknown>[]);
    },

    async fetchFeaturesForEpic(featureType, epicRef) {
      const results = await wsapiQueryAll(featureType as ArtifactTypeKey, {
        fetch: FEATURE_FIELDS,
        query: `(Parent = "${epicRef}")`,
        workspace: workspaceRef || undefined,
        project: projectRef || undefined,
        projectScopeDown: ctx.GlobalScope.ProjectScopeDown,
        order: 'DragAndDropRank',
        pagesize: 200,
      });
      return mapFeatures(results as Record<string, unknown>[]);
    },

    async updateFeatureTheme(featureType, oid, theme) {
      await wsapiUpdate(featureType as ArtifactTypeKey, oid, { Theme: theme } as never);
    },
  };
}
