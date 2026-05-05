/**
 * Copyright (c) 2026 Custom Agile LLC. All rights reserved.
 */

import { DEFAULT_RALLY_CONTEXT } from '@customagile/widget-ai/types/rally-context';
import type { RallyContext } from '@customagile/widget-ai/types/rally-context';
import type { StoryMappingDataProvider, EpicItem, FeatureItem } from './types';

// ── Mock Epics ─────────────────────────────────────────────────────────
// Three epics representing product themes in a fictional SaaS platform.

const MOCK_EPICS: EpicItem[] = [
  {
    ObjectID: 5001,
    FormattedID: 'E5001',
    Name: 'Customer Onboarding Experience',
    _ref: '/portfolioitem/epic/5001',
    DragAndDropRank: '0000000000000001',
    Children: [
      { _ref: '/portfolioitem/feature/6001', _refObjectName: 'F6001 - Sign-Up Flow Redesign', ObjectID: 6001, FormattedID: 'F6001' },
      { _ref: '/portfolioitem/feature/6002', _refObjectName: 'F6002 - Welcome Email Campaign', ObjectID: 6002, FormattedID: 'F6002' },
      { _ref: '/portfolioitem/feature/6003', _refObjectName: 'F6003 - In-App Onboarding Wizard', ObjectID: 6003, FormattedID: 'F6003' },
      { _ref: '/portfolioitem/feature/6004', _refObjectName: 'F6004 - Trial Activation Tracking', ObjectID: 6004, FormattedID: 'F6004' },
    ],
  },
  {
    ObjectID: 5002,
    FormattedID: 'E5002',
    Name: 'Platform Security & Compliance',
    _ref: '/portfolioitem/epic/5002',
    DragAndDropRank: '0000000000000002',
    Children: [
      { _ref: '/portfolioitem/feature/6005', _refObjectName: 'F6005 - SSO / SAML Integration', ObjectID: 6005, FormattedID: 'F6005' },
      { _ref: '/portfolioitem/feature/6006', _refObjectName: 'F6006 - GDPR Data Retention', ObjectID: 6006, FormattedID: 'F6006' },
      { _ref: '/portfolioitem/feature/6007', _refObjectName: 'F6007 - Audit Log Viewer', ObjectID: 6007, FormattedID: 'F6007' },
      { _ref: '/portfolioitem/feature/6008', _refObjectName: 'F6008 - MFA Enforcement', ObjectID: 6008, FormattedID: 'F6008' },
    ],
  },
  {
    ObjectID: 5003,
    FormattedID: 'E5003',
    Name: 'Analytics & Reporting',
    _ref: '/portfolioitem/epic/5003',
    DragAndDropRank: '0000000000000003',
    Children: [
      { _ref: '/portfolioitem/feature/6009', _refObjectName: 'F6009 - Usage Dashboard v2', ObjectID: 6009, FormattedID: 'F6009' },
      { _ref: '/portfolioitem/feature/6010', _refObjectName: 'F6010 - Custom Report Builder', ObjectID: 6010, FormattedID: 'F6010' },
      { _ref: '/portfolioitem/feature/6011', _refObjectName: 'F6011 - Data Export (CSV/Excel)', ObjectID: 6011, FormattedID: 'F6011' },
    ],
  },
];

// ── Mock Features (by epic) ────────────────────────────────────────────
// Themes are: "UX", "Backend", "Infrastructure", "Data" (+ empty = "No Entry")

const MOCK_FEATURES: Record<number, FeatureItem[]> = {
  // Epic 5001 — Customer Onboarding
  5001: [
    {
      ObjectID: 6001,
      FormattedID: 'F6001',
      Name: 'Sign-Up Flow Redesign',
      _ref: '/portfolioitem/feature/6001',
      Theme: 'UX',
      Parent: { _ref: '/portfolioitem/epic/5001', _refObjectName: 'E5001', ObjectID: 5001 },
      DragAndDropRank: '0000000000000001',
      State: 'In-Progress',
      OwnerName: 'Alice Smith',
    },
    {
      ObjectID: 6002,
      FormattedID: 'F6002',
      Name: 'Welcome Email Campaign',
      _ref: '/portfolioitem/feature/6002',
      Theme: 'UX',
      Parent: { _ref: '/portfolioitem/epic/5001', _refObjectName: 'E5001', ObjectID: 5001 },
      DragAndDropRank: '0000000000000002',
      State: 'Defined',
      OwnerName: 'Bob Jones',
    },
    {
      ObjectID: 6003,
      FormattedID: 'F6003',
      Name: 'In-App Onboarding Wizard',
      _ref: '/portfolioitem/feature/6003',
      Theme: 'UX',
      Parent: { _ref: '/portfolioitem/epic/5001', _refObjectName: 'E5001', ObjectID: 5001 },
      DragAndDropRank: '0000000000000003',
      State: 'Defined',
      OwnerName: 'Alice Smith',
    },
    {
      ObjectID: 6004,
      FormattedID: 'F6004',
      Name: 'Trial Activation Tracking',
      _ref: '/portfolioitem/feature/6004',
      Theme: 'Backend',
      Parent: { _ref: '/portfolioitem/epic/5001', _refObjectName: 'E5001', ObjectID: 5001 },
      DragAndDropRank: '0000000000000004',
      State: 'Backlog',
      OwnerName: null,
    },
  ],

  // Epic 5002 — Security & Compliance
  5002: [
    {
      ObjectID: 6005,
      FormattedID: 'F6005',
      Name: 'SSO / SAML Integration',
      _ref: '/portfolioitem/feature/6005',
      Theme: 'Infrastructure',
      Parent: { _ref: '/portfolioitem/epic/5002', _refObjectName: 'E5002', ObjectID: 5002 },
      DragAndDropRank: '0000000000000001',
      State: 'In-Progress',
      OwnerName: 'Carol Lee',
    },
    {
      ObjectID: 6006,
      FormattedID: 'F6006',
      Name: 'GDPR Data Retention',
      _ref: '/portfolioitem/feature/6006',
      Theme: 'Backend',
      Parent: { _ref: '/portfolioitem/epic/5002', _refObjectName: 'E5002', ObjectID: 5002 },
      DragAndDropRank: '0000000000000002',
      State: 'Defined',
      OwnerName: 'Alice Smith',
    },
    {
      ObjectID: 6007,
      FormattedID: 'F6007',
      Name: 'Audit Log Viewer',
      _ref: '/portfolioitem/feature/6007',
      Theme: 'UX',
      Parent: { _ref: '/portfolioitem/epic/5002', _refObjectName: 'E5002', ObjectID: 5002 },
      DragAndDropRank: '0000000000000003',
      State: 'Backlog',
      OwnerName: 'Bob Jones',
    },
    {
      ObjectID: 6008,
      FormattedID: 'F6008',
      Name: 'MFA Enforcement',
      _ref: '/portfolioitem/feature/6008',
      Theme: '',
      Parent: { _ref: '/portfolioitem/epic/5002', _refObjectName: 'E5002', ObjectID: 5002 },
      DragAndDropRank: '0000000000000004',
      State: 'Defined',
      OwnerName: null,
    },
  ],

  // Epic 5003 — Analytics & Reporting
  5003: [
    {
      ObjectID: 6009,
      FormattedID: 'F6009',
      Name: 'Usage Dashboard v2',
      _ref: '/portfolioitem/feature/6009',
      Theme: 'UX',
      Parent: { _ref: '/portfolioitem/epic/5003', _refObjectName: 'E5003', ObjectID: 5003 },
      DragAndDropRank: '0000000000000001',
      State: 'In-Progress',
      OwnerName: 'Carol Lee',
    },
    {
      ObjectID: 6010,
      FormattedID: 'F6010',
      Name: 'Custom Report Builder',
      _ref: '/portfolioitem/feature/6010',
      Theme: 'UX',
      Parent: { _ref: '/portfolioitem/epic/5003', _refObjectName: 'E5003', ObjectID: 5003 },
      DragAndDropRank: '0000000000000002',
      State: 'Defined',
      OwnerName: 'Bob Jones',
    },
    {
      ObjectID: 6011,
      FormattedID: 'F6011',
      Name: 'Data Export (CSV/Excel)',
      _ref: '/portfolioitem/feature/6011',
      Theme: 'Data',
      Parent: { _ref: '/portfolioitem/epic/5003', _refObjectName: 'E5003', ObjectID: 5003 },
      DragAndDropRank: '0000000000000003',
      State: 'Completed',
      OwnerName: 'Alice Smith',
    },
  ],
};

// ── Mutable mock stores ────────────────────────────────────────────────

const EPIC_STORE = new Map(MOCK_EPICS.map((e) => [e.ObjectID, { ...e }]));
const FEATURE_STORE = new Map<number, FeatureItem>(
  Object.values(MOCK_FEATURES)
    .flat()
    .map((f) => [f.ObjectID, { ...f }]),
);

// ── Mock provider ──────────────────────────────────────────────────────

export const mockProvider: StoryMappingDataProvider = {
  async fetchEpics(_epicType) {
    return [...EPIC_STORE.values()].sort((a, b) =>
      (a.DragAndDropRank ?? '').localeCompare(b.DragAndDropRank ?? ''),
    );
  },

  async fetchFeaturesForEpic(_featureType, epicRef) {
    // Match by _ref (normalised lower-case comparison for robustness)
    const epicOid = [...EPIC_STORE.values()].find(
      (e) => e._ref === epicRef,
    )?.ObjectID;
    if (epicOid === undefined) return [];

    return [...FEATURE_STORE.values()]
      .filter((f) => f.Parent?.ObjectID === epicOid)
      .sort((a, b) =>
        (a.DragAndDropRank ?? '').localeCompare(b.DragAndDropRank ?? ''),
      );
  },

  async updateFeatureTheme(_featureType, oid, theme) {
    const feature = FEATURE_STORE.get(oid);
    if (feature) {
      FEATURE_STORE.set(oid, { ...feature, Theme: theme });
    }
  },
};

// ── Mock context ───────────────────────────────────────────────────────

export const mockContext: RallyContext = {
  ...DEFAULT_RALLY_CONTEXT,
  User: {
    _ref: '/user/999',
    DisplayName: 'Mock User',
    EmailAddress: 'mock@example.com',
    UserName: 'mockuser',
    ObjectID: 999,
  },
  WidgetName: 'Portfolio Story Mapping',
  WidgetUUID: 'mock-portfolio-story-mapping-uuid',
  isEditMode: false,
  Settings: {
    epicType: 'portfolioitem/epic',
    featureType: 'portfolioitem/feature',
    projectScopeDown: true,
  },
};
