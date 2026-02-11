-- ============================================
-- Seed Data: Hockey Pattern + Zones + Demo Assets
-- ============================================

-- Hockey Pattern
INSERT INTO patterns (id, name, sport, description, is_active)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'Hockey Classic',
  'hockey',
  'Classic hockey jersey template with front/back panels and sleeve details.',
  true
);

-- Pattern Views
INSERT INTO pattern_views (id, pattern_id, view_type, display_name, width, height, sort_order, background_svg) VALUES
('v001-front-0000-0000-000000000001', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'front', 'Front', 600, 700, 1,
 '<svg viewBox="0 0 600 700" xmlns="http://www.w3.org/2000/svg"><rect x="100" y="50" width="400" height="600" rx="20" fill="#1e293b" stroke="#475569" stroke-width="2"/><path d="M100 150 Q100 50 200 50 L400 50 Q500 50 500 150" fill="#334155" stroke="#475569"/><path d="M100 150 L30 250 L30 350 L100 300" fill="#334155" stroke="#475569"/><path d="M500 150 L570 250 L570 350 L500 300" fill="#334155" stroke="#475569"/></svg>'),

('v002-back-0000-0000-000000000002', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'back', 'Back', 600, 700, 2,
 '<svg viewBox="0 0 600 700" xmlns="http://www.w3.org/2000/svg"><rect x="100" y="50" width="400" height="600" rx="20" fill="#1e293b" stroke="#475569" stroke-width="2"/><path d="M100 150 Q100 50 200 50 L400 50 Q500 50 500 150" fill="#334155" stroke="#475569"/><rect x="200" y="80" width="200" height="40" rx="5" fill="none" stroke="#475569" stroke-dasharray="4"/></svg>'),

('v003-lslv-0000-0000-000000000003', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'left_sleeve', 'Left Sleeve', 300, 400, 3,
 '<svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg"><path d="M50 50 L250 50 L280 350 L20 350 Z" fill="#1e293b" stroke="#475569" stroke-width="2"/></svg>'),

('v004-rslv-0000-0000-000000000004', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'right_sleeve', 'Right Sleeve', 300, 400, 4,
 '<svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg"><path d="M50 50 L250 50 L280 350 L20 350 Z" fill="#1e293b" stroke="#475569" stroke-width="2"/></svg>');

-- Zones for FRONT view
INSERT INTO zones (pattern_view_id, zone_key, display_name, x, y, width, height, allowed_types, min_scale, max_scale, allow_rotation, max_elements, sort_order) VALUES
('v001-front-0000-0000-000000000001', 'front_chest_logo', 'Chest Logo', 200, 180, 200, 150, '{"logo"}', 0.3, 1.5, false, 1, 1),
('v001-front-0000-0000-000000000001', 'front_chest_text', 'Chest Text', 150, 340, 300, 60, '{"text","name"}', 0.5, 2.0, false, 2, 2),
('v001-front-0000-0000-000000000001', 'front_number', 'Front Number', 230, 400, 140, 120, '{"number"}', 0.5, 2.0, false, 1, 3),
('v001-front-0000-0000-000000000001', 'front_bottom_stripe', 'Bottom Stripe', 120, 560, 360, 40, '{"line"}', 0.5, 3.0, false, 2, 4);

-- Zones for BACK view
INSERT INTO zones (pattern_view_id, zone_key, display_name, x, y, width, height, allowed_types, min_scale, max_scale, allow_rotation, max_elements, sort_order) VALUES
('v002-back-0000-0000-000000000002', 'back_name', 'Player Name', 170, 120, 260, 60, '{"name","text"}', 0.5, 2.0, false, 1, 1),
('v002-back-0000-0000-000000000002', 'back_number', 'Back Number', 200, 200, 200, 200, '{"number"}', 0.8, 3.0, false, 1, 2),
('v002-back-0000-0000-000000000002', 'back_logo', 'Back Logo', 220, 450, 160, 120, '{"logo"}', 0.3, 1.5, false, 1, 3),
('v002-back-0000-0000-000000000002', 'back_stripe', 'Back Stripe', 120, 560, 360, 40, '{"line"}', 0.5, 3.0, false, 2, 4);

-- Zones for LEFT SLEEVE
INSERT INTO zones (pattern_view_id, zone_key, display_name, x, y, width, height, allowed_types, min_scale, max_scale, allow_rotation, max_elements, sort_order) VALUES
('v003-lslv-0000-0000-000000000003', 'left_sleeve_logo', 'Sleeve Logo', 75, 80, 150, 120, '{"logo"}', 0.3, 1.2, false, 1, 1),
('v003-lslv-0000-0000-000000000003', 'left_sleeve_text', 'Sleeve Text', 60, 220, 180, 50, '{"text"}', 0.5, 1.5, false, 1, 2),
('v003-lslv-0000-0000-000000000003', 'left_sleeve_stripe', 'Sleeve Stripe', 40, 300, 220, 30, '{"line"}', 0.5, 2.0, false, 2, 3);

-- Zones for RIGHT SLEEVE
INSERT INTO zones (pattern_view_id, zone_key, display_name, x, y, width, height, allowed_types, min_scale, max_scale, allow_rotation, max_elements, sort_order) VALUES
('v004-rslv-0000-0000-000000000004', 'right_sleeve_logo', 'Sleeve Logo', 75, 80, 150, 120, '{"logo"}', 0.3, 1.2, false, 1, 1),
('v004-rslv-0000-0000-000000000004', 'right_sleeve_text', 'Sleeve Text', 60, 220, 180, 50, '{"text"}', 0.5, 1.5, false, 1, 2),
('v004-rslv-0000-0000-000000000004', 'right_sleeve_stripe', 'Sleeve Stripe', 40, 300, 220, 30, '{"line"}', 0.5, 2.0, false, 2, 3);

-- Demo Assets (logos)
INSERT INTO assets (id, name, file_url, asset_type, width, height) VALUES
('asset-logo-0001-0000-000000000001', 'Team Eagles Logo', 'https://placehold.co/200x200/6366f1/ffffff?text=EAGLES', 'logo', 200, 200),
('asset-logo-0002-0000-000000000002', 'Sponsor Alpha', 'https://placehold.co/300x100/22c55e/ffffff?text=SPONSOR+A', 'logo', 300, 100),
('asset-logo-0003-0000-000000000003', 'League Badge', 'https://placehold.co/150x150/f59e0b/ffffff?text=LEAGUE', 'logo', 150, 150),
('asset-logo-0004-0000-000000000004', 'Brand Mark', 'https://placehold.co/180x180/ef4444/ffffff?text=BRAND', 'logo', 180, 180);
