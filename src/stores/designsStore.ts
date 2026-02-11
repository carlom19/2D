/**
 * Designs Zustand store — manages saved designs CRUD via Supabase.
 * Falls back to local storage if Supabase is not configured.
 */

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { LOCAL_USER_ID } from '../lib/constants';
import type { Design, DesignVersion } from '../types';

interface DesignsState {
    designs: Design[];
    loading: boolean;
    error: string | null;

    // Actions
    fetchDesigns: () => Promise<void>;
    saveDesign: (design: Omit<Design, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => Promise<Design>;
    updateDesign: (id: string, updates: Partial<Design>) => Promise<void>;
    deleteDesign: (id: string) => Promise<void>;
    duplicateDesign: (id: string) => Promise<Design | null>;
    createVersion: (designId: string, designJson: Record<string, unknown>, summary?: string) => Promise<void>;
    fetchVersions: (designId: string) => Promise<DesignVersion[]>;
}

export const useDesignsStore = create<DesignsState>((set, get) => ({
    designs: [],
    loading: false,
    error: null,

    fetchDesigns: async () => {
        set({ loading: true, error: null });
        try {
            if (isSupabaseConfigured && supabase) {
                const { data, error } = await supabase
                    .from('designs')
                    .select('*')
                    .order('updated_at', { ascending: false });
                if (error) throw error;
                set({ designs: data ?? [], loading: false });
            } else {
                // Local storage fallback
                const stored = localStorage.getItem('designs');
                set({ designs: stored ? JSON.parse(stored) : [], loading: false });
            }
        } catch (err) {
            set({ error: (err as Error).message, loading: false });
        }
    },

    saveDesign: async (designData) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        const design: Design = {
            ...designData,
            id,
            created_by: LOCAL_USER_ID,
            created_at: now,
            updated_at: now,
        };

        try {
            if (isSupabaseConfigured && supabase) {
                const { error } = await supabase.from('designs').insert(design);
                if (error) throw error;
            } else {
                const designs = [...get().designs, design];
                localStorage.setItem('designs', JSON.stringify(designs));
            }
            set({ designs: [...get().designs, design] });
            return design;
        } catch (err) {
            set({ error: (err as Error).message });
            throw err;
        }
    },

    updateDesign: async (id, updates) => {
        try {
            if (isSupabaseConfigured && supabase) {
                const { error } = await supabase
                    .from('designs')
                    .update({ ...updates, updated_at: new Date().toISOString() })
                    .eq('id', id);
                if (error) throw error;
            }
            const designs = get().designs.map((d) =>
                d.id === id ? { ...d, ...updates, updated_at: new Date().toISOString() } : d
            );
            if (!isSupabaseConfigured) {
                localStorage.setItem('designs', JSON.stringify(designs));
            }
            set({ designs });
        } catch (err) {
            set({ error: (err as Error).message });
        }
    },

    deleteDesign: async (id) => {
        try {
            if (isSupabaseConfigured && supabase) {
                const { error } = await supabase.from('designs').delete().eq('id', id);
                if (error) throw error;
            }
            const designs = get().designs.filter((d) => d.id !== id);
            if (!isSupabaseConfigured) {
                localStorage.setItem('designs', JSON.stringify(designs));
            }
            set({ designs });
        } catch (err) {
            set({ error: (err as Error).message });
        }
    },

    duplicateDesign: async (id) => {
        const original = get().designs.find((d) => d.id === id);
        if (!original) return null;

        return get().saveDesign({
            name: `${original.name} (Copy)`,
            pattern_id: original.pattern_id,
            status: 'draft',
            design_json: original.design_json,
            thumbnail_url: null,
        });
    },

    createVersion: async (designId, designJson, summary) => {
        try {
            // Get next version number
            const versions = await get().fetchVersions(designId);
            const nextVersion = versions.length > 0
                ? Math.max(...versions.map((v) => v.version_number)) + 1
                : 1;

            const version: DesignVersion = {
                id: uuidv4(),
                design_id: designId,
                version_number: nextVersion,
                design_json: designJson,
                change_summary: summary ?? null,
                created_by: LOCAL_USER_ID,
                created_at: new Date().toISOString(),
            };

            if (isSupabaseConfigured && supabase) {
                const { error } = await supabase.from('design_versions').insert(version);
                if (error) throw error;
            } else {
                const stored = localStorage.getItem('design_versions') ?? '[]';
                const all = JSON.parse(stored);
                all.push(version);
                localStorage.setItem('design_versions', JSON.stringify(all));
            }
        } catch (err) {
            set({ error: (err as Error).message });
        }
    },

    fetchVersions: async (designId) => {
        try {
            if (isSupabaseConfigured && supabase) {
                const { data, error } = await supabase
                    .from('design_versions')
                    .select('*')
                    .eq('design_id', designId)
                    .order('version_number', { ascending: false });
                if (error) throw error;
                return data ?? [];
            } else {
                const stored = localStorage.getItem('design_versions') ?? '[]';
                const all: DesignVersion[] = JSON.parse(stored);
                return all
                    .filter((v) => v.design_id === designId)
                    .sort((a, b) => b.version_number - a.version_number);
            }
        } catch (err) {
            set({ error: (err as Error).message });
            return [];
        }
    },
}));
