/**
 * Copyright (c) 2026 Custom Agile LLC. All rights reserved.
 */

import type { WidgetSettings } from '@customagile/widget-ai/components/settings';

// ── Portfolio Item (Epic / Feature) shapes ─────────────────────────────

/** A single Portfolio Item used as a top-level row selector (Epic). */
export interface EpicItem {
  ObjectID: number;
  FormattedID: string;
  Name: string;
  /** _ref path for the epic, e.g. "/portfolioitem/epic/12345" */
  _ref: string;
  /** Direct children (Features/MMFs) — populated when fetching the epic */
  Children: ChildRef[];
  /** Display rank for sorting */
  DragAndDropRank?: string | null;
}

/** A ref-only child pointer stored on an Epic's Children collection. */
export interface ChildRef {
  _ref: string;
  _refObjectName: string;
  ObjectID?: number;
  FormattedID?: string;
  Rank?: number;
}

/** A Feature (MMF) that is a direct child of an Epic. Acts as a swim lane row. */
export interface FeatureItem {
  ObjectID: number;
  FormattedID: string;
  Name: string;
  /** _ref path for the feature */
  _ref: string;
  /** Theme value — determines which column the feature appears in */
  Theme: string;
  /** Parent epic ref */
  Parent: ChildRef | null;
  /** Rank for ordering swim lanes */
  DragAndDropRank?: string | null;
  /** State of the feature */
  State?: string | null;
  /** Owner display name */
  OwnerName?: string | null;
}

// ── App settings ───────────────────────────────────────────────────────

export interface StoryMappingSettings extends WidgetSettings {
  /** Portfolio item type for top-level items, e.g. "portfolioitem/epic" */
  epicType: string;
  /** Portfolio item type for child items (swim lane rows), e.g. "portfolioitem/feature" */
  featureType: string;
  /** Include child project scope */
  projectScopeDown: boolean;
}

// ── DataProvider interface ─────────────────────────────────────────────

export interface StoryMappingDataProvider {
  /**
   * Fetch all top-level portfolio items (Epics) for the current project scope.
   * @param epicType  WSAPI type path, e.g. "portfolioitem/epic"
   */
  fetchEpics(epicType: string): Promise<EpicItem[]>;

  /**
   * Fetch all Features (children) that belong to the given epic ObjectIDs.
   * @param featureType  WSAPI type path, e.g. "portfolioitem/feature"
   * @param epicRefs     Array of epic _ref strings to filter by Parent
   */
  fetchFeaturesForEpic(featureType: string, epicRef: string): Promise<FeatureItem[]>;

  /**
   * Update a Feature's Theme field (column move).
   * @param featureType  WSAPI type path
   * @param oid          ObjectID of the feature
   * @param theme        New theme value (empty string for "No Entry")
   */
  updateFeatureTheme(featureType: string, oid: number, theme: string): Promise<void>;
}
