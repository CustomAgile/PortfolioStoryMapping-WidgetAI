/**
 * Copyright (c) 2026 Custom Agile LLC. All rights reserved.
 */

import React, { useState } from 'react';
import type { EpicItem, FeatureItem } from '../types';

// ── Constants ──────────────────────────────────────────────────────────

const NO_ENTRY = '';
const NO_ENTRY_LABEL = 'No Entry';
const COL_MIN_WIDTH = 180;
const COL_PREFERRED_WIDTH = 220;

// ── Helpers ────────────────────────────────────────────────────────────

function deriveThemeColumns(features: FeatureItem[]): string[] {
  const themes = Array.from(new Set(features.map((f) => f.Theme)))
    .filter((t) => t !== NO_ENTRY)
    .sort();
  return [NO_ENTRY, ...themes];
}

function stateStyle(state: string | null | undefined): React.CSSProperties {
  switch (state) {
    case 'In-Progress':
      return { backgroundColor: 'var(--ca-status-blue)', color: '#fff' };
    case 'Completed':
    case 'Accepted':
      return { backgroundColor: 'var(--ca-status-green)', color: '#fff' };
    default:
      return { backgroundColor: 'var(--ca-surface-raised)', color: 'var(--ca-text-secondary)', border: '1px solid var(--ca-border-default)' };
  }
}

// ── StoryMap ───────────────────────────────────────────────────────────

interface StoryMapProps {
  selectedEpic: EpicItem | null;
  features: FeatureItem[];
  loadingFeatures: boolean;
  errorFeatures: string | null;
  onFeatureMove: (feature: FeatureItem, newTheme: string) => Promise<void>;
  rallyBaseUrl?: string;
}

export function StoryMap({
  selectedEpic,
  features,
  loadingFeatures,
  errorFeatures,
  onFeatureMove,
  rallyBaseUrl,
}: StoryMapProps) {
  const themes = deriveThemeColumns(features);

  if (!selectedEpic) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--ca-text-secondary)', fontSize: 'var(--ca-font-size-lg)', fontStyle: 'italic' }}>
        Select an epic to view its story map.
      </div>
    );
  }

  if (loadingFeatures) {
    return (
      <div aria-live="polite" aria-busy="true" style={{ padding: 'var(--ca-space-4)', textAlign: 'center', color: 'var(--ca-text-secondary)', fontSize: 'var(--ca-font-size-sm)' }}>
        Loading features for {selectedEpic.FormattedID}…
      </div>
    );
  }

  if (errorFeatures) {
    return (
      <div role="alert" style={{ margin: 'var(--ca-space-2)', padding: 'var(--ca-space-2)', backgroundColor: 'var(--ca-status-red-bg)', color: 'var(--ca-status-red)', borderRadius: 'var(--ca-radius-sm)', fontSize: 'var(--ca-font-size-sm)' }}>
        ⚠ Error loading features: {errorFeatures}
      </div>
    );
  }

  if (features.length === 0) {
    return (
      <div style={{ padding: 'var(--ca-space-4)', color: 'var(--ca-text-secondary)', fontSize: 'var(--ca-font-size-sm)', fontStyle: 'italic' }}>
        {selectedEpic.FormattedID} has no features.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'auto' }}>
      {/* Theme header row */}
      <div style={{ display: 'flex', borderBottom: '2px solid var(--ca-border-default)', backgroundColor: 'var(--ca-surface-page)', position: 'sticky', top: 0, zIndex: 1 }}>
        <div style={{ minWidth: 180, width: 180, flexShrink: 0, padding: 'var(--ca-space-2)', fontWeight: 600, fontSize: 'var(--ca-font-size-sm)', color: 'var(--ca-text-secondary)', borderRight: '1px solid var(--ca-border-default)', backgroundColor: 'var(--ca-surface-page)' }}>
          Feature / MMF
        </div>
        {themes.map((theme) => (
          <div key={theme} style={{ flex: 1, minWidth: COL_MIN_WIDTH, maxWidth: COL_PREFERRED_WIDTH, padding: 'var(--ca-space-2)', fontWeight: 600, fontSize: 'var(--ca-font-size-sm)', color: 'var(--ca-text-primary)', borderRight: '1px solid var(--ca-border-default)', textAlign: 'center', backgroundColor: 'var(--ca-surface-page)' }}>
            {theme === NO_ENTRY ? NO_ENTRY_LABEL : theme}
          </div>
        ))}
      </div>

      {/* Swim lane rows — one per Feature/MMF */}
      {features.map((mmf) => (
        <SwimLaneRow
          key={mmf.ObjectID}
          mmf={mmf}
          themes={themes}
          allFeatures={features}
          onFeatureMove={onFeatureMove}
          rallyBaseUrl={rallyBaseUrl}
        />
      ))}
    </div>
  );
}

// ── SwimLaneRow ────────────────────────────────────────────────────────

interface SwimLaneRowProps {
  mmf: FeatureItem;
  themes: string[];
  allFeatures: FeatureItem[];
  onFeatureMove: (feature: FeatureItem, newTheme: string) => Promise<void>;
  rallyBaseUrl?: string;
}

function SwimLaneRow({ mmf, themes, allFeatures, onFeatureMove, rallyBaseUrl }: SwimLaneRowProps) {
  const [dragOverTheme, setDragOverTheme] = useState<string | null>(null);

  return (
    <div style={{ display: 'flex', borderBottom: '1px solid var(--ca-border-default)', minHeight: 80 }}>
      {/* Swim lane label */}
      <div style={{ minWidth: 180, width: 180, flexShrink: 0, padding: 'var(--ca-space-2)', borderRight: '1px solid var(--ca-border-default)', backgroundColor: 'var(--ca-surface-raised)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2px' }}>
        <span style={{ fontWeight: 600, fontSize: 'var(--ca-font-size-xs)', color: 'var(--ca-link)' }}>
          {mmf.FormattedID}
        </span>
        <span style={{ fontSize: 'var(--ca-font-size-sm)', color: 'var(--ca-text-primary)', lineHeight: '1.3' }}>
          {mmf.Name}
        </span>
        {mmf.State && (
          <span style={{ fontSize: 'var(--ca-font-size-xs)', color: 'var(--ca-text-secondary)' }}>
            {mmf.State}
          </span>
        )}
      </div>

      {/* Theme columns */}
      {themes.map((theme) => {
        const isActive = mmf.Theme === theme;
        const isDragTarget = dragOverTheme === theme;
        const detailUrl = rallyBaseUrl ? `${rallyBaseUrl}/#/detail${mmf._ref}` : undefined;

        return (
          <div
            key={theme}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverTheme(null);
              const oidStr = e.dataTransfer.getData('text/plain');
              if (!oidStr) return;
              const droppedFeature = allFeatures.find((f) => f.ObjectID === parseInt(oidStr, 10));
              if (!droppedFeature || droppedFeature.Theme === theme) return;
              void onFeatureMove(droppedFeature, theme);
            }}
            onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOverTheme(theme); }}
            onDragLeave={() => setDragOverTheme(null)}
            style={{
              flex: 1,
              minWidth: COL_MIN_WIDTH,
              maxWidth: COL_PREFERRED_WIDTH,
              padding: 'var(--ca-space-1)',
              borderRight: '1px solid var(--ca-border-default)',
              backgroundColor: isDragTarget ? 'var(--ca-surface-hover)' : 'transparent',
              transition: 'background-color 0.1s',
            }}
          >
            {isActive && (
              <div
                draggable
                onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(mmf.ObjectID)); e.dataTransfer.effectAllowed = 'move'; }}
                style={{ cursor: 'grab' }}
                aria-label={`${mmf.FormattedID} — drag to change theme`}
              >
                {/* ── FeatureCard (inlined) ── */}
                <div style={{ backgroundColor: 'var(--ca-surface-raised)', border: '1px solid var(--ca-border-default)', borderRadius: 'var(--ca-radius-sm)', padding: 'var(--ca-space-2)', marginBottom: 'var(--ca-space-1)', fontSize: 'var(--ca-font-size-sm)', cursor: 'default' }}>
                  <div style={{ marginBottom: '2px' }}>
                    {detailUrl ? (
                      <a href={detailUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ca-link)', fontWeight: 600, textDecoration: 'none', fontSize: 'var(--ca-font-size-xs)' }}>
                        {mmf.FormattedID}
                      </a>
                    ) : (
                      <span style={{ color: 'var(--ca-text-secondary)', fontWeight: 600, fontSize: 'var(--ca-font-size-xs)' }}>
                        {mmf.FormattedID}
                      </span>
                    )}
                  </div>
                  <div style={{ color: 'var(--ca-text-primary)', fontWeight: 500, lineHeight: '1.3', marginBottom: 'var(--ca-space-1)' }}>
                    {mmf.Name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ca-space-1)', flexWrap: 'wrap' }}>
                    {mmf.State && (
                      <span style={{ ...stateStyle(mmf.State), fontSize: 'var(--ca-font-size-xs)', padding: '1px 6px', borderRadius: 'var(--ca-radius-xs)', whiteSpace: 'nowrap' }}>
                        {mmf.State}
                      </span>
                    )}
                    {mmf.OwnerName && (
                      <span style={{ color: 'var(--ca-text-secondary)', fontSize: 'var(--ca-font-size-xs)' }}>
                        {mmf.OwnerName}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
