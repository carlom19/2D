/**
 * Application constants and configuration.
 * Business data comes from DB — these are structural constants only.
 */

/** Simulated local user ID for development (no auth phase) */
export const LOCAL_USER_ID = 'dev-user-001';

/** Ordered list of view types for UI display */
export const VIEW_TYPES = ['front', 'back', 'left_sleeve', 'right_sleeve'] as const;

/** Human-readable labels for view types */
export const VIEW_LABELS: Record<string, string> = {
    front: 'Front',
    back: 'Back',
    left_sleeve: 'Left Sleeve',
    right_sleeve: 'Right Sleeve',
};

/** Element type options for the editor */
export const ELEMENT_TYPES = ['logo', 'line', 'text', 'name', 'number'] as const;

/** Human-readable labels for element types */
export const ELEMENT_LABELS: Record<string, string> = {
    logo: 'Logo',
    line: 'Line / Shape',
    text: 'Free Text',
    name: 'Player Name',
    number: 'Player Number',
};

/** Default canvas dimensions */
export const CANVAS_CONFIG = {
    width: 600,
    height: 700,
    padding: 20,
} as const;

/** Design JSON schema version */
export const DESIGN_SCHEMA_VERSION = '1.0' as const;

/** Zone highlight colors by element type */
export const ZONE_COLORS: Record<string, string> = {
    logo: 'rgba(99, 102, 241, 0.15)',
    text: 'rgba(34, 197, 94, 0.15)',
    name: 'rgba(245, 158, 11, 0.15)',
    number: 'rgba(239, 68, 68, 0.15)',
    line: 'rgba(59, 130, 246, 0.15)',
    default: 'rgba(148, 163, 184, 0.1)',
};

/** Zone border colors */
export const ZONE_BORDER_COLORS: Record<string, string> = {
    logo: 'rgba(99, 102, 241, 0.5)',
    text: 'rgba(34, 197, 94, 0.5)',
    name: 'rgba(245, 158, 11, 0.5)',
    number: 'rgba(239, 68, 68, 0.5)',
    line: 'rgba(59, 130, 246, 0.5)',
    default: 'rgba(148, 163, 184, 0.3)',
};
