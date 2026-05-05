/**
 * Copyright (c) 2026 Custom Agile LLC. All rights reserved.
 */

import React, { useState, useEffect, useCallback } from 'react';
import '@customagile/widget-ai/styles/rally-app-tokens.css';

import type { RallyContext } from '@customagile/widget-ai/types/rally-context';
import { AppHeader } from '@customagile/widget-ai/components/AppHeader';
import { EditModePanel, SettingRow } from '@customagile/widget-ai/components/EditModePanel';
import { useWidgetSettings, defineWidgetSettings } from '@customagile/widget-ai/components/settings';
import { ToastContainer } from '@customagile/widget-ai/components/Toast';
import { useToast } from '@customagile/widget-ai/hooks';

import type { StoryMappingDataProvider, StoryMappingSettings, EpicItem, FeatureItem } from './types';
import { StoryMap } from './components/StoryMap';

// ── Settings defaults ──────────────────────────────────────────────────

const SETTINGS_DEFAULTS = defineWidgetSettings<StoryMappingSettings>({
  epicType: 'portfolioitem/epic',
  featureType: 'portfolioitem/feature',
  projectScopeDown: true,
});

const EPIC_TYPE_OPTIONS = [
  { value: 'portfolioitem/epic', label: 'Epic' },
  { value: 'portfolioitem/theme', label: 'Theme' },
];

const FEATURE_TYPE_OPTIONS = [
  { value: 'portfolioitem/feature', label: 'Feature' },
  { value: 'portfolioitem/epic', label: 'Epic' },
];

// ── App component ──────────────────────────────────────────────────────

interface AppProps {
  rallyContext: RallyContext;
  data: StoryMappingDataProvider;
}

export default function App({ rallyContext, data }: AppProps) {
  // ── Settings ───────────────────────────────────────────────────────
  const { settings, updateSetting, updateSettings } = useWidgetSettings<StoryMappingSettings>(
    rallyContext,
    SETTINGS_DEFAULTS,
  );

  // ── Selected epic ──────────────────────────────────────────────────
  const [selectedEpic, setSelectedEpic] = useState<EpicItem | null>(null);

  // ── Epic list ──────────────────────────────────────────────────────
  const epicType = settings.epicType ?? 'portfolioitem/epic';
  const featureType = settings.featureType ?? 'portfolioitem/feature';

  const [epics, setEpics] = useState<EpicItem[]>([]);
  const [loadingEpics, setLoadingEpics] = useState(true);
  const [errorEpics, setErrorEpics] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingEpics(true);
    setErrorEpics(null);
    data.fetchEpics(epicType).then((results) => {
      if (!cancelled) { setEpics(results); setLoadingEpics(false); }
    }).catch((err: unknown) => {
      if (!cancelled) {
        setErrorEpics(err instanceof Error ? err.message : 'Failed to load epics');
        setLoadingEpics(false);
      }
    });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, epicType]);

  // ── Features for selected epic ─────────────────────────────────────
  const [features, setFeatures] = useState<FeatureItem[]>([]);
  const [loadingFeatures, setLoadingFeatures] = useState(false);
  const [errorFeatures, setErrorFeatures] = useState<string | null>(null);
  const [featureTick, setFeatureTick] = useState(0);

  const refreshFeatures = useCallback(() => setFeatureTick((t) => t + 1), []);

  const epicRef = selectedEpic?._ref ?? null;

  useEffect(() => {
    if (!epicRef) { setFeatures([]); setLoadingFeatures(false); return; }
    let cancelled = false;
    setLoadingFeatures(true);
    setErrorFeatures(null);
    data.fetchFeaturesForEpic(featureType, epicRef).then((results) => {
      if (!cancelled) { setFeatures(results); setLoadingFeatures(false); }
    }).catch((err: unknown) => {
      if (!cancelled) {
        setErrorFeatures(err instanceof Error ? err.message : 'Failed to load features');
        setLoadingFeatures(false);
      }
    });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, featureType, epicRef ?? '', featureTick]);

  // ── Toast ──────────────────────────────────────────────────────────
  const toast = useToast();

  // ── Handle feature theme change (drag-drop) ────────────────────────
  const handleFeatureMove = useCallback(
    async (feature: FeatureItem, newTheme: string) => {
      try {
        await data.updateFeatureTheme(featureType, feature.ObjectID, newTheme);
        refreshFeatures();
      } catch (err) {
        toast.showError(err instanceof Error ? err.message : 'Failed to update feature theme');
      }
    },
    [data, featureType, refreshFeatures, toast],
  );

  // ── EditMode ───────────────────────────────────────────────────────
  if (rallyContext.isEditMode) {
    return (
      <EditModePanel
        appName="Portfolio Story Mapping"
        version="0.1.0"
        appSlug="portfolio-story-mapping"
        settings={settings as unknown as Record<string, unknown>}
        onSave={(dirty: Partial<StoryMappingSettings>) => updateSettings(dirty)}
        onClose={() => { /* Rally controls EditMode exit */ }}
      >
        <SettingRow label="Top-Level Portfolio Item Type" settingKey="epicType">
          <select
            value={epicType}
            onChange={(e) => updateSetting('epicType', e.target.value)}
            style={{
              padding: '4px 8px',
              fontSize: 'var(--ca-font-size-sm)',
              color: 'var(--ca-text-primary)',
              backgroundColor: 'var(--ca-surface-raised)',
              border: '1px solid var(--ca-border-default)',
              borderRadius: 'var(--ca-radius-xs)',
            }}
          >
            {EPIC_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </SettingRow>

        <SettingRow label="Child Portfolio Item Type (Swim Lanes)" settingKey="featureType">
          <select
            value={featureType}
            onChange={(e) => updateSetting('featureType', e.target.value)}
            style={{
              padding: '4px 8px',
              fontSize: 'var(--ca-font-size-sm)',
              color: 'var(--ca-text-primary)',
              backgroundColor: 'var(--ca-surface-raised)',
              border: '1px solid var(--ca-border-default)',
              borderRadius: 'var(--ca-radius-xs)',
            }}
          >
            {FEATURE_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </SettingRow>

        <SettingRow label="Include Child Projects" settingKey="projectScopeDown">
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--ca-space-1)',
              cursor: 'pointer',
              fontSize: 'var(--ca-font-size-sm)',
              color: 'var(--ca-text-primary)',
            }}
          >
            <input
              type="checkbox"
              checked={settings.projectScopeDown ?? true}
              onChange={(e) => updateSetting('projectScopeDown', e.target.checked)}
            />
            Scope down to child projects
          </label>
        </SettingRow>
      </EditModePanel>
    );
  }

  // ── Normal view ────────────────────────────────────────────────────
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        fontFamily: 'var(--ca-font-family)',
        backgroundColor: 'var(--ca-surface-page)',
        color: 'var(--ca-text-primary)',
        overflow: 'hidden',
      }}
    >
      <AppHeader
        title="Portfolio Story Mapping"
        help={{
          content: (
            <>
              <p>
                The Portfolio Story Mapping widget displays a two-panel story map.
                Select an Epic in the left panel to see its child Features organized
                into swim lane rows, grouped by Theme columns.
              </p>
              <p>
                <strong>Columns</strong> — derived from the Theme field on each Feature.
                Features with no Theme appear in the "No Entry" column.
              </p>
              <p>
                <strong>Drag and drop</strong> — drag a Feature card to a different
                Theme column to update its Theme in Rally.
              </p>
              <p>
                Use Edit Mode to change the portfolio item types used for the top-level
                list and swim lane rows.
              </p>
            </>
          ),
        }}
      />

      {/* Two-column layout */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left panel — Epic picker */}
        <div
          style={{
            width: '220px',
            flexShrink: 0,
            overflowY: 'auto',
            borderRight: '1px solid var(--ca-border-default)',
            padding: 'var(--ca-space-2)',
            backgroundColor: 'var(--ca-surface-page)',
          }}
        >
          <div
            style={{
              fontWeight: 600,
              fontSize: 'var(--ca-font-size-sm)',
              color: 'var(--ca-text-secondary)',
              marginBottom: 'var(--ca-space-2)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Epics
          </div>

          {/* ── Epic list ── */}
          {loadingEpics ? (
            <div aria-live="polite" aria-busy="true" style={{ padding: 'var(--ca-space-2)', color: 'var(--ca-text-secondary)', fontSize: 'var(--ca-font-size-sm)' }}>
              Loading epics…
            </div>
          ) : errorEpics ? (
            <div role="alert" style={{ padding: 'var(--ca-space-2)', color: 'var(--ca-status-red)', fontSize: 'var(--ca-font-size-sm)' }}>
              ⚠ {errorEpics}
            </div>
          ) : epics.length === 0 ? (
            <div style={{ padding: 'var(--ca-space-2)', color: 'var(--ca-text-secondary)', fontSize: 'var(--ca-font-size-sm)', fontStyle: 'italic' }}>
              No epics found.
            </div>
          ) : (
            <div role="list" aria-label="Epics">
              {epics.map((epic) => {
                const isSelected = epic.ObjectID === selectedEpic?.ObjectID;
                const detailUrl = rallyContext.Url?.origin
                  ? `${rallyContext.Url.origin}/#/detail${epic._ref}`
                  : undefined;
                return (
                  <div
                    key={epic.ObjectID}
                    role="listitem"
                    onClick={() => setSelectedEpic(epic)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedEpic(epic); } }}
                    tabIndex={0}
                    aria-current={isSelected ? 'true' : undefined}
                    style={{
                      padding: 'var(--ca-space-2)',
                      marginBottom: 'var(--ca-space-1)',
                      borderRadius: 'var(--ca-radius-sm)',
                      border: isSelected ? '2px solid var(--ca-status-blue)' : '2px solid transparent',
                      backgroundColor: isSelected ? 'var(--ca-surface-selected, var(--ca-surface-hover))' : 'var(--ca-surface-raised)',
                      cursor: 'pointer',
                      transition: 'border-color 0.15s, background-color 0.15s',
                      outline: 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ca-space-1)', marginBottom: '2px' }}>
                      <span style={{ fontSize: 'var(--ca-font-size-xs)', fontWeight: 600, color: 'var(--ca-link)' }}>
                        {epic.FormattedID}
                      </span>
                      {isSelected && (
                        <span aria-hidden="true" style={{ fontSize: 'var(--ca-font-size-xs)', color: 'var(--ca-status-blue)', marginLeft: 'auto' }}>
                          &#10003;
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 'var(--ca-font-size-sm)', color: 'var(--ca-text-primary)', fontWeight: isSelected ? 600 : 400, lineHeight: '1.3' }}>
                      {epic.Name}
                    </div>
                    <div style={{ marginTop: '4px', fontSize: 'var(--ca-font-size-xs)', color: 'var(--ca-text-secondary)' }}>
                      {epic.Children.length} feature{epic.Children.length !== 1 ? 's' : ''}
                    </div>
                    {detailUrl && (
                      <a
                        href={detailUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ display: 'block', marginTop: '4px', fontSize: 'var(--ca-font-size-xs)', color: 'var(--ca-link)', textDecoration: 'none' }}
                      >
                        View in Rally ↗
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right panel — Story map */}
        <div style={{ flex: 1, overflowX: 'auto', overflowY: 'auto', backgroundColor: 'var(--ca-surface-page)' }}>
          <StoryMap
            selectedEpic={selectedEpic}
            features={features}
            loadingFeatures={loadingFeatures}
            errorFeatures={errorFeatures}
            onFeatureMove={handleFeatureMove}
            rallyBaseUrl={rallyContext.Url?.origin}
          />
        </div>
      </div>

      <ToastContainer />
    </div>
  );
}
