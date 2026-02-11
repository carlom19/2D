/**
 * Database types matching Supabase schema.
 * Each type represents a row in the corresponding table.
 */

export interface Pattern {
    id: string;
    name: string;
    sport: string;
    description: string | null;
    thumbnail_url: string | null;
    is_active: boolean;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface PatternView {
    id: string;
    pattern_id: string;
    view_type: ViewType;
    display_name: string;
    width: number;
    height: number;
    background_svg: string | null;
    /** JSON definition of colorable panels: { [panelId: string]: { label: string, defaultColor: string } } */
    panels: Record<string, { label: string, defaultColor: string }>;
    sort_order: number;
    created_at: string;
}

export type ViewType = 'front' | 'back' | 'left_sleeve' | 'right_sleeve';

export interface Zone {
    id: string;
    pattern_view_id: string;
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
    sort_order: number;
    created_at: string;
}

export type ElementType = 'logo' | 'line' | 'text' | 'name' | 'number' | 'path' | 'group' | 'mask';

export interface Asset {
    id: string;
    name: string;
    file_url: string;
    asset_type: 'logo' | 'pattern_bg' | 'icon';
    mime_type: string | null;
    width: number | null;
    height: number | null;
    created_by: string;
    created_at: string;
}

export interface Design {
    id: string;
    name: string;
    pattern_id: string;
    status: 'draft' | 'completed' | 'archived';
    /** 
     * Extended design state including panel colors: 
     * { panels: { [panelId: string]: string }, ...layers } 
     */
    design_json: Record<string, unknown>;
    thumbnail_url: string | null;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface DesignVersion {
    id: string;
    design_id: string;
    version_number: number;
    design_json: Record<string, unknown>;
    change_summary: string | null;
    created_by: string;
    created_at: string;
}
