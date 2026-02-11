/**
 * Design JSON schema — the complete serializable representation
 * of a design, used for storage and export.
 */

import type { ElementType, ViewType } from './database';

/** Transform within the design JSON */
export interface DesignTransform {
    x: number;
    y: number;
    scaleX: number;
    scaleY: number;
    rotation: number;
}

/** Style within the design JSON */
export interface DesignLayerStyle {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    opacity: number;
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: string;
}

/** Single layer in the design JSON */
export interface DesignLayer {
    id: string;
    type: ElementType;
    zone_key: string;
    content: string;
    asset_ref: string | null;
    image_url?: string;
    pathData?: string;
    clippingMode?: 'clip' | 'mask';
    role?: 'pattern_base' | 'user_content' | 'guide' | 'mask';
    transform: DesignTransform;
    style: DesignLayerStyle;
    zIndex: number;
    locked: boolean;
    hidden: boolean;
}

/** Per-view data in the design JSON */
export interface DesignViewData {
    view: ViewType;
    layers: DesignLayer[];
}

/** Validation summary embedded in the design */
export interface DesignValidationSummary {
    is_valid: boolean;
    errors_count: number;
    warnings_count: number;
    details: Array<{
        layer_id: string;
        zone_key: string;
        message: string;
        severity: 'error' | 'warning';
    }>;
}

/** Root design JSON object — the full specification */
export interface DesignJSON {
    schema_version: '1.0';
    pattern_id: string;
    views: DesignViewData[];
    validation_summary: DesignValidationSummary;
    created_at: string;
    updated_at: string;
    created_by: string;
}
