/**
 * Editor state types for react-konva canvas and Zustand store.
 */

import type { ElementType, ViewType } from './database';

/** Geometric transform applied to a layer element */
export interface Transform {
    x: number;
    y: number;
    scaleX: number;
    scaleY: number;
    rotation: number;
}

/** Visual style properties for a layer element */
export interface LayerStyle {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    opacity: number;
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: string;
    fontStyle?: string;
    textDecoration?: string;
    align?: 'left' | 'center' | 'right';
}

/** A single layer/element on the canvas */
export interface EditorLayer {
    id: string;
    type: ElementType;
    zone_key: string;
    /** Text content for text/name/number, or display label for logos */
    content: string;
    /** Reference to asset ID for logo type elements */
    asset_ref: string | null;
    /** URL of the loaded image (runtime only, not persisted) */
    image_url?: string;
    /** SVG path data for 'path' type elements */
    pathData?: string;
    /** Clipping mode for mask layers */
    clippingMode?: 'clip' | 'mask';
    /** Role of the layer in the pattern structure */
    role?: 'pattern_base' | 'user_content' | 'guide' | 'mask';
    transform: Transform;
    style: LayerStyle;
    zIndex: number;
    locked: boolean;
    hidden: boolean;
}

/** Validation error for a specific layer */
export interface ValidationError {
    layerId: string;
    zoneKey: string;
    message: string;
    severity: 'error' | 'warning';
}

/** Zone rule definition (derived from DB zone record) */
export interface ZoneRule {
    zone_key: string;
    display_name: string;
    x: number;
    y: number;
    width: number;
    height: number;
    allowed_types: ElementType[];
    min_scale: number;
    max_scale: number;
    allow_rotation: boolean;
    max_elements: number;
}

/** History entry for undo/redo */
export interface HistoryEntry {
    layers: EditorLayer[];
    timestamp: number;
}

/** Main editor state shape for Zustand */
export interface EditorState {
    // Pattern & view
    currentPatternId: string | null;
    currentView: ViewType;
    availableViews: ViewType[];

    // Canvas
    layers: Record<ViewType, EditorLayer[]>;
    selectedLayerId: string | null;
    zones: ZoneRule[];

    // Validation
    validationErrors: ValidationError[];

    // History (per view)
    history: Record<ViewType, HistoryEntry[]>;
    historyIndex: Record<ViewType, number>;

    // UI state
    isPanelCollapsed: { left: boolean; right: boolean };
}
