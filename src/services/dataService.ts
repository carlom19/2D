import { supabase } from '../lib/supabase';
import type { Pattern, PatternView, Zone, DesignJSON, Asset } from '../types';

export const dataService = {
    /**
     * Fetch all active patterns.
     */
    async getPatterns(): Promise<Pattern[]> {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('patterns')
            .select('*')
            .eq('is_active', true);

        if (error) throw error;
        return data || [];
    },

    /**
     * Fetch a full pattern with its views and zones.
     */
    async getFullPattern(patternId: string) {
        if (!supabase) return null;

        const [viewsResult, zonesResult] = await Promise.all([
            supabase.from('pattern_views').select('*').eq('pattern_id', patternId).order('sort_order'),
            supabase.from('zones').select('*, pattern_views!inner(pattern_id)').eq('pattern_views.pattern_id', patternId)
        ]);

        if (viewsResult.error) throw viewsResult.error;
        if (zonesResult.error) throw zonesResult.error;

        return {
            views: viewsResult.data as PatternView[],
            zones: zonesResult.data as Zone[]
        };
    },

    /**
     * Save a design to Supabase.
     */
    async saveDesign(design: {
        name: string;
        pattern_id: string;
        design_json: DesignJSON;
        thumbnail_url?: string;
        id?: string;
    }) {
        if (!supabase) return null;

        const designData = {
            name: design.name,
            pattern_id: design.pattern_id,
            design_json: design.design_json,
            thumbnail_url: design.thumbnail_url,
            updated_at: new Date().toISOString()
        };

        if (design.id) {
            const { data, error } = await supabase
                .from('designs')
                .update(designData)
                .eq('id', design.id)
                .select()
                .single();
            if (error) throw error;
            return data;
        } else {
            const { data, error } = await supabase
                .from('designs')
                .insert([{ ...designData, created_at: new Date().toISOString() }])
                .select()
                .single();
            if (error) throw error;
            return data;
        }
    },

    async getAssets(): Promise<Asset[]> {
        if (!supabase) return [];
        const { data, error } = await supabase
            .from('assets')
            .select('*')
            .order('name');

        if (error) throw error;
        return data || [];
    },

    /**
     * Upload a file to Supabase Storage and create an asset record.
     */
    async uploadAsset(file: File, name: string, type: 'logo' | 'pattern_bg' | 'icon'): Promise<Asset> {
        if (!supabase) throw new Error('Supabase not configured');

        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `assets/${fileName}`;

        // 1. Upload to storage
        const { error: uploadError } = await supabase.storage
            .from('editor-assets')
            .upload(filePath, file);

        if (uploadError) throw uploadError;

        // 2. Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from('editor-assets')
            .getPublicUrl(filePath);

        // 3. Insert into assets table
        const { data, error: insertError } = await supabase
            .from('assets')
            .insert([{
                name,
                file_url: publicUrl,
                asset_type: type,
                mime_type: file.type
            }])
            .select()
            .single();

        if (insertError) throw insertError;
        return data;
    },

    /**
     * Create a new pattern template.
     */
    async createPattern(patternData: Omit<Pattern, 'id' | 'created_at' | 'updated_at'>) {
        if (!supabase) throw new Error('Supabase not configured');
        const { data, error } = await supabase
            .from('patterns')
            .insert([patternData])
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    /**
     * Add a view to a pattern.
     */
    async addPatternView(viewData: Omit<PatternView, 'id' | 'created_at'>) {
        if (!supabase) throw new Error('Supabase not configured');
        const { data, error } = await supabase
            .from('pattern_views')
            .insert([viewData])
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    /**
     * Add a zone to a view.
     */
    async addZone(zoneData: Omit<Zone, 'id' | 'created_at'>) {
        if (!supabase) throw new Error('Supabase not configured');
        const { data, error } = await supabase
            .from('zones')
            .insert([zoneData])
            .select()
            .single();
        if (error) throw error;
        return data;
    }
};
