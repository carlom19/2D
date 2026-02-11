/**
 * Local mock data for development without Supabase.
 * Mirrors the seed.sql data structure.
 */

import type { Pattern, PatternView, Zone, Asset, ViewType } from '../types';

export const MOCK_PATTERNS: Pattern[] = [
    {
        id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        name: 'Hockey Classic',
        sport: 'hockey',
        description: 'Classic hockey jersey template with front/back panels and sleeve details.',
        thumbnail_url: null,
        is_active: true,
        created_by: 'dev-user-001',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
];

export const MOCK_PATTERN_VIEWS: PatternView[] = [
    {
        id: 'v1',
        pattern_id: 'p1',
        view_type: 'front',
        display_name: 'Front',
        width: 600,
        height: 700,
        background_svg: `
<svg viewBox="0 0 600 700">
  <path id="body" d="M 150 100 L 450 100 L 450 600 L 150 600 Z" fill="#ffffff" stroke="#e2e8f0" stroke-width="2" />
  <path id="left-sleeve" d="M 150 100 L 50 200 L 100 250 L 150 150 Z" fill="#ffffff" stroke="#e2e8f0" stroke-width="2" />
  <path id="right-sleeve" d="M 450 100 L 550 200 L 500 250 L 450 150 Z" fill="#ffffff" stroke="#e2e8f0" stroke-width="2" />
  <path id="collar" d="M 250 100 Q 300 150 350 100 L 300 120 Z" fill="#f1f5f9" stroke="#e2e8f0" stroke-width="2" />
</svg>
`,
        panels: {},
        sort_order: 1,
        created_at: new Date().toISOString(),
    },
    {
        id: 'v2',
        pattern_id: 'p1',
        view_type: 'back',
        display_name: 'Back',
        width: 600,
        height: 700,
        background_svg: `<svg viewBox="0 0 600 700" xmlns="http://www.w3.org/2000/svg"><rect x="100" y="50" width="400" height="600" rx="20" fill="#1e293b" stroke="#475569" stroke-width="2"/></svg>`,
        panels: {},
        sort_order: 2,
        created_at: new Date().toISOString(),
    },
    {
        id: 'v3',
        pattern_id: 'p1',
        view_type: 'left_sleeve',
        display_name: 'Left Sleeve',
        width: 600,
        height: 700,
        background_svg: `<svg viewBox="0 0 600 700" xmlns="http://www.w3.org/2000/svg"><path d="M100 150 L30 250 L30 350 L100 300" fill="#334155" stroke="#475569"/></svg>`,
        panels: {},
        sort_order: 3,
        created_at: new Date().toISOString(),
    },
    {
        id: 'v4',
        pattern_id: 'p1',
        view_type: 'right_sleeve',
        display_name: 'Right Sleeve',
        width: 600,
        height: 700,
        background_svg: `<svg viewBox="0 0 600 700" xmlns="http://www.w3.org/2000/svg"><path d="M500 150 L570 250 L570 350 L500 300" fill="#334155" stroke="#475569"/></svg>`,
        panels: {},
        sort_order: 4,
        created_at: new Date().toISOString(),
    },
];

export const MOCK_ZONES: Record<ViewType, Zone[]> = {
    front: [
        { id: 'z-f1', pattern_view_id: 'v001-front-0000-0000-000000000001', zone_key: 'front_chest_logo', display_name: 'Chest Logo', x: 200, y: 180, width: 200, height: 150, allowed_types: ['logo'], min_scale: 0.3, max_scale: 1.5, allow_rotation: false, max_elements: 1, sort_order: 1, created_at: '' },
        { id: 'z-f2', pattern_view_id: 'v001-front-0000-0000-000000000001', zone_key: 'front_chest_text', display_name: 'Chest Text', x: 150, y: 340, width: 300, height: 60, allowed_types: ['text', 'name'], min_scale: 0.5, max_scale: 2.0, allow_rotation: false, max_elements: 2, sort_order: 2, created_at: '' },
        { id: 'z-f3', pattern_view_id: 'v001-front-0000-0000-000000000001', zone_key: 'front_number', display_name: 'Front Number', x: 230, y: 400, width: 140, height: 120, allowed_types: ['number'], min_scale: 0.5, max_scale: 2.0, allow_rotation: false, max_elements: 1, sort_order: 3, created_at: '' },
        { id: 'z-f4', pattern_view_id: 'v001-front-0000-0000-000000000001', zone_key: 'front_bottom_stripe', display_name: 'Bottom Stripe', x: 120, y: 560, width: 360, height: 40, allowed_types: ['line'], min_scale: 0.5, max_scale: 3.0, allow_rotation: false, max_elements: 2, sort_order: 4, created_at: '' },
    ],
    back: [
        { id: 'z-b1', pattern_view_id: 'v002-back-0000-0000-000000000002', zone_key: 'back_name', display_name: 'Player Name', x: 170, y: 120, width: 260, height: 60, allowed_types: ['name', 'text'], min_scale: 0.5, max_scale: 2.0, allow_rotation: false, max_elements: 1, sort_order: 1, created_at: '' },
        { id: 'z-b2', pattern_view_id: 'v002-back-0000-0000-000000000002', zone_key: 'back_number', display_name: 'Back Number', x: 200, y: 200, width: 200, height: 200, allowed_types: ['number'], min_scale: 0.8, max_scale: 3.0, allow_rotation: false, max_elements: 1, sort_order: 2, created_at: '' },
        { id: 'z-b3', pattern_view_id: 'v002-back-0000-0000-000000000002', zone_key: 'back_logo', display_name: 'Back Logo', x: 220, y: 450, width: 160, height: 120, allowed_types: ['logo'], min_scale: 0.3, max_scale: 1.5, allow_rotation: false, max_elements: 1, sort_order: 3, created_at: '' },
        { id: 'z-b4', pattern_view_id: 'v002-back-0000-0000-000000000002', zone_key: 'back_stripe', display_name: 'Back Stripe', x: 120, y: 560, width: 360, height: 40, allowed_types: ['line'], min_scale: 0.5, max_scale: 3.0, allow_rotation: false, max_elements: 2, sort_order: 4, created_at: '' },
    ],
    left_sleeve: [
        { id: 'z-ls1', pattern_view_id: 'v003-lslv-0000-0000-000000000003', zone_key: 'left_sleeve_logo', display_name: 'Sleeve Logo', x: 75, y: 80, width: 150, height: 120, allowed_types: ['logo'], min_scale: 0.3, max_scale: 1.2, allow_rotation: false, max_elements: 1, sort_order: 1, created_at: '' },
        { id: 'z-ls2', pattern_view_id: 'v003-lslv-0000-0000-000000000003', zone_key: 'left_sleeve_text', display_name: 'Sleeve Text', x: 60, y: 220, width: 180, height: 50, allowed_types: ['text'], min_scale: 0.5, max_scale: 1.5, allow_rotation: false, max_elements: 1, sort_order: 2, created_at: '' },
        { id: 'z-ls3', pattern_view_id: 'v003-lslv-0000-0000-000000000003', zone_key: 'left_sleeve_stripe', display_name: 'Sleeve Stripe', x: 40, y: 300, width: 220, height: 30, allowed_types: ['line'], min_scale: 0.5, max_scale: 2.0, allow_rotation: false, max_elements: 2, sort_order: 3, created_at: '' },
    ],
    right_sleeve: [
        { id: 'z-rs1', pattern_view_id: 'v004-rslv-0000-0000-000000000004', zone_key: 'right_sleeve_logo', display_name: 'Sleeve Logo', x: 75, y: 80, width: 150, height: 120, allowed_types: ['logo'], min_scale: 0.3, max_scale: 1.2, allow_rotation: false, max_elements: 1, sort_order: 1, created_at: '' },
        { id: 'z-rs2', pattern_view_id: 'v004-rslv-0000-0000-000000000004', zone_key: 'right_sleeve_text', display_name: 'Sleeve Text', x: 60, y: 220, width: 180, height: 50, allowed_types: ['text'], min_scale: 0.5, max_scale: 1.5, allow_rotation: false, max_elements: 1, sort_order: 2, created_at: '' },
        { id: 'z-rs3', pattern_view_id: 'v004-rslv-0000-0000-000000000004', zone_key: 'right_sleeve_stripe', display_name: 'Sleeve Stripe', x: 40, y: 300, width: 220, height: 30, allowed_types: ['line'], min_scale: 0.5, max_scale: 2.0, allow_rotation: false, max_elements: 2, sort_order: 3, created_at: '' },
    ],
};

export const MOCK_ASSETS: Asset[] = [
    { id: 'asset-logo-0001-0000-000000000001', name: 'Team Eagles Logo', file_url: 'https://placehold.co/200x200/6366f1/ffffff?text=EAGLES', asset_type: 'logo', mime_type: 'image/png', width: 200, height: 200, created_by: 'dev-user-001', created_at: '' },
    { id: 'asset-logo-0002-0000-000000000002', name: 'Sponsor Alpha', file_url: 'https://placehold.co/300x100/22c55e/ffffff?text=SPONSOR+A', asset_type: 'logo', mime_type: 'image/png', width: 300, height: 100, created_by: 'dev-user-001', created_at: '' },
    { id: 'asset-logo-0003-0000-000000000003', name: 'League Badge', file_url: 'https://placehold.co/150x150/f59e0b/ffffff?text=LEAGUE', asset_type: 'logo', mime_type: 'image/png', width: 150, height: 150, created_by: 'dev-user-001', created_at: '' },
    { id: 'asset-logo-0004-0000-000000000004', name: 'Brand Mark', file_url: 'https://placehold.co/180x180/ef4444/ffffff?text=BRAND', asset_type: 'logo', mime_type: 'image/png', width: 180, height: 180, created_by: 'dev-user-001', created_at: '' },
];
