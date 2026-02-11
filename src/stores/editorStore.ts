/**
 * Editor Zustand store — manages canvas state, layers, history, and validation.
 */

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { EditorLayer, ValidationError, ZoneRule, ViewType, ElementType, Pattern } from '../types';
import { dataService } from '../services/dataService';

interface EditorActions {
    // Pattern & view
    setPattern: (patternId: string) => void;
    setPatterns: (patterns: any[]) => void;
    loadPatternDetails: (patternId: string) => Promise<void>;
    setView: (view: ViewType) => void;

    // Layers
    addLayer: (layer: Omit<EditorLayer, 'id' | 'zIndex'>) => void;
    addLayers: (layers: Omit<EditorLayer, 'id' | 'zIndex'>[]) => void;
    updateLayer: (id: string, updates: Partial<EditorLayer>) => void;
    removeLayer: (id: string) => void;
    duplicateLayer: (id: string) => void;
    selectLayer: (id: string | null) => void;

    // Z-index
    moveLayerUp: (id: string) => void;
    moveLayerDown: (id: string) => void;
    bringToFront: (id: string) => void;
    sendToBack: (id: string) => void;

    // Lock/Hide
    toggleLock: (id: string) => void;
    toggleHidden: (id: string) => void;

    // Zones
    setZones: (zones: ZoneRule[]) => void;

    // History
    pushHistory: () => void;
    undo: () => void;
    redo: () => void;

    // Validation
    setValidationErrors: (errors: ValidationError[]) => void;

    // Panels
    togglePanel: (panel: 'left' | 'right') => void;
    updatePanelColor: (view: ViewType, panelId: string, color: string) => void;

    // Bulk
    saveDesign: (name: string) => Promise<void>;
    setLayers: (view: ViewType, layers: EditorLayer[]) => void;
    clearAll: () => void;
}

interface EditorStore extends EditorActions {
    currentPatternId: string | null;
    currentView: ViewType;
    layers: Record<ViewType, EditorLayer[]>;
    selectedLayerId: string | null;
    zones: ZoneRule[];
    validationErrors: ValidationError[];
    history: Record<ViewType, EditorLayer[][]>;
    historyIndex: Record<ViewType, number>;
    isPanelCollapsed: { left: boolean; right: boolean };
    patterns: Pattern[];
    panelColors: Record<ViewType, Record<string, string>>;
}

const initialLayers: Record<ViewType, EditorLayer[]> = {
    front: [],
    back: [],
    left_sleeve: [],
    right_sleeve: [],
};

const initialHistory: Record<ViewType, EditorLayer[][]> = {
    front: [[]],
    back: [[]],
    left_sleeve: [[]],
    right_sleeve: [[]],
};

const initialHistoryIndex: Record<ViewType, number> = {
    front: 0,
    back: 0,
    left_sleeve: 0,
    right_sleeve: 0,
};

export const useEditorStore = create<EditorStore>((set, get) => ({
    // State
    currentPatternId: null,
    currentView: 'front',
    layers: { ...initialLayers },
    selectedLayerId: null,
    zones: [],
    validationErrors: [],
    history: { ...initialHistory },
    historyIndex: { ...initialHistoryIndex },
    isPanelCollapsed: { left: false, right: false },
    patterns: [],
    panelColors: {
        front: {},
        back: {},
        left_sleeve: {},
        right_sleeve: {},
    },

    // Pattern & view
    setPattern: (patternId) => {
        set({ currentPatternId: patternId });
        get().loadPatternDetails(patternId);
    },

    setPatterns: (patterns) => set({ patterns }),

    loadPatternDetails: async (patternId) => {
        try {
            const data = await dataService.getFullPattern(patternId);
            if (!data) return;

            const { views, zones } = data;

            // Convert Supabase zones to ZoneRule
            const zoneRules: ZoneRule[] = zones.map(z => ({
                id: z.id,
                pattern_view_id: z.pattern_view_id,
                zone_key: z.zone_key,
                display_name: z.display_name,
                x: z.x,
                y: z.y,
                width: z.width,
                height: z.height,
                allowed_types: z.allowed_types as ElementType[],
                min_scale: Number(z.min_scale),
                max_scale: Number(z.max_scale),
                allow_rotation: z.allow_rotation,
                max_elements: z.max_elements,
                sort_order: z.sort_order,
                created_at: z.created_at
            }));

            set({ zones: zoneRules });

            // Advanced Pattern: Load SVG structure for each view
            import('../lib/svgParser').then(({ parseSvgToLayers }) => {
                const newLayers: Record<ViewType, EditorLayer[]> = { ...initialLayers };
                const newPanelColors: Record<ViewType, Record<string, string>> = {
                    front: {},
                    back: {},
                    left_sleeve: {},
                    right_sleeve: {},
                };

                views.forEach((viewData) => {
                    const viewType = viewData.view_type as ViewType;
                    if (viewData.background_svg) {
                        const patternLayers = parseSvgToLayers(viewData.background_svg, 'background');
                        newLayers[viewType] = patternLayers.map((l, i) => ({
                            ...l,
                            zIndex: i + 1,
                        }));

                        // Initialize panel colors from layers
                        patternLayers.forEach(l => {
                            if (l.role === 'pattern_base' && l.zone_key !== 'background' && l.style.fill) {
                                newPanelColors[viewType][l.zone_key] = l.style.fill;
                            }
                        });
                    }
                });

                set({ layers: newLayers, panelColors: newPanelColors });
                // Reset history
                set({
                    history: {
                        front: [newLayers.front],
                        back: [newLayers.back],
                        left_sleeve: [newLayers.left_sleeve],
                        right_sleeve: [newLayers.right_sleeve],
                    },
                    historyIndex: {
                        front: 0,
                        back: 0,
                        left_sleeve: 0,
                        right_sleeve: 0,
                    },
                });
            });
        } catch (error) {
            console.error('Failed to load pattern details:', error);
        }
    },

    saveDesign: async (name) => {
        const state = get();
        if (!state.currentPatternId) return;

        const designJson = {
            schema_version: '1.0',
            pattern_id: state.currentPatternId,
            views: (['front', 'back', 'left_sleeve', 'right_sleeve'] as ViewType[]).map(view => ({
                view,
                layers: state.layers[view].map(l => ({
                    id: l.id,
                    type: l.type,
                    zone_key: l.zone_key,
                    content: l.content,
                    asset_ref: l.asset_ref,
                    pathData: l.pathData,
                    role: l.role,
                    transform: l.transform,
                    style: l.style,
                    zIndex: l.zIndex,
                    locked: l.locked,
                    hidden: l.hidden
                }))
            })),
            validation_summary: {
                is_valid: state.validationErrors.length === 0,
                errors_count: state.validationErrors.filter(e => e.severity === 'error').length,
                warnings_count: state.validationErrors.filter(e => e.severity === 'warning').length,
                details: state.validationErrors.map(e => ({
                    layer_id: e.layerId || '',
                    zone_key: e.zoneKey || '',
                    message: e.message,
                    severity: e.severity
                }))
            },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            created_by: 'dev-user-001'
        };

        try {
            await dataService.saveDesign({
                name,
                pattern_id: state.currentPatternId,
                design_json: designJson as any
            });
        } catch (error) {
            console.error('Failed to save design:', error);
        }
    },

    setView: (view) => set({ currentView: view, selectedLayerId: null }),

    // Layers
    addLayer: (layerData) => {
        const state = get();
        const view = state.currentView;
        const currentLayers = state.layers[view];
        const maxZ = currentLayers.length > 0
            ? Math.max(...currentLayers.map((l) => l.zIndex))
            : 0;

        const newLayer: EditorLayer = {
            ...layerData,
            id: uuidv4(),
            zIndex: maxZ + 1,
        };

        const newLayers = [...currentLayers, newLayer];
        set({
            layers: { ...state.layers, [view]: newLayers },
            selectedLayerId: newLayer.id,
        });
        get().pushHistory();
    },

    addLayers: (layersData) => {
        const state = get();
        const view = state.currentView;
        const currentLayers = state.layers[view];
        let maxZ = currentLayers.length > 0
            ? Math.max(...currentLayers.map((l) => l.zIndex))
            : 0;

        const newLayersToAdd = layersData.map((data) => {
            maxZ += 1;
            return {
                ...data,
                id: uuidv4(),
                zIndex: maxZ,
            } as EditorLayer;
        });

        const newLayers = [...currentLayers, ...newLayersToAdd];
        set({
            layers: { ...state.layers, [view]: newLayers },
            // Select the last added layer ?? or none
            selectedLayerId: newLayersToAdd.length > 0 ? newLayersToAdd[newLayersToAdd.length - 1].id : null,
        });
        get().pushHistory();
    },

    updateLayer: (id, updates) => {
        const state = get();
        const view = state.currentView;
        const newLayers = state.layers[view].map((l) =>
            l.id === id ? { ...l, ...updates } : l
        );
        set({ layers: { ...state.layers, [view]: newLayers } });
    },

    removeLayer: (id) => {
        const state = get();
        const view = state.currentView;
        const newLayers = state.layers[view].filter((l) => l.id !== id);
        set({
            layers: { ...state.layers, [view]: newLayers },
            selectedLayerId: state.selectedLayerId === id ? null : state.selectedLayerId,
        });
        get().pushHistory();
    },

    duplicateLayer: (id) => {
        const state = get();
        const view = state.currentView;
        const original = state.layers[view].find((l) => l.id === id);
        if (!original) return;

        const maxZ = Math.max(...state.layers[view].map((l) => l.zIndex), 0);
        const duplicate: EditorLayer = {
            ...original,
            id: uuidv4(),
            transform: {
                ...original.transform,
                x: original.transform.x + 20,
                y: original.transform.y + 20,
            },
            zIndex: maxZ + 1,
            locked: false,
        };

        const newLayers = [...state.layers[view], duplicate];
        set({
            layers: { ...state.layers, [view]: newLayers },
            selectedLayerId: duplicate.id,
        });
        get().pushHistory();
    },

    selectLayer: (id) => set({ selectedLayerId: id }),

    // Z-index manipulation
    moveLayerUp: (id) => {
        const state = get();
        const view = state.currentView;
        const sorted = [...state.layers[view]].sort((a, b) => a.zIndex - b.zIndex);
        const idx = sorted.findIndex((l) => l.id === id);
        if (idx < sorted.length - 1) {
            const tempZ = sorted[idx].zIndex;
            sorted[idx] = { ...sorted[idx], zIndex: sorted[idx + 1].zIndex };
            sorted[idx + 1] = { ...sorted[idx + 1], zIndex: tempZ };
            set({ layers: { ...state.layers, [view]: sorted } });
        }
    },

    moveLayerDown: (id) => {
        const state = get();
        const view = state.currentView;
        const sorted = [...state.layers[view]].sort((a, b) => a.zIndex - b.zIndex);
        const idx = sorted.findIndex((l) => l.id === id);
        if (idx > 0) {
            const tempZ = sorted[idx].zIndex;
            sorted[idx] = { ...sorted[idx], zIndex: sorted[idx - 1].zIndex };
            sorted[idx - 1] = { ...sorted[idx - 1], zIndex: tempZ };
            set({ layers: { ...state.layers, [view]: sorted } });
        }
    },

    bringToFront: (id) => {
        const state = get();
        const view = state.currentView;
        const maxZ = Math.max(...state.layers[view].map((l) => l.zIndex), 0);
        const newLayers = state.layers[view].map((l) =>
            l.id === id ? { ...l, zIndex: maxZ + 1 } : l
        );
        set({ layers: { ...state.layers, [view]: newLayers } });
    },

    sendToBack: (id) => {
        const state = get();
        const view = state.currentView;
        const minZ = Math.min(...state.layers[view].map((l) => l.zIndex), 0);
        const newLayers = state.layers[view].map((l) =>
            l.id === id ? { ...l, zIndex: minZ - 1 } : l
        );
        set({ layers: { ...state.layers, [view]: newLayers } });
    },

    // Lock/Hide
    toggleLock: (id) => {
        const state = get();
        const view = state.currentView;
        const newLayers = state.layers[view].map((l) =>
            l.id === id ? { ...l, locked: !l.locked } : l
        );
        set({ layers: { ...state.layers, [view]: newLayers } });
    },

    toggleHidden: (id) => {
        const state = get();
        const view = state.currentView;
        const newLayers = state.layers[view].map((l) =>
            l.id === id ? { ...l, hidden: !l.hidden } : l
        );
        set({ layers: { ...state.layers, [view]: newLayers } });
    },

    // Zones
    setZones: (zones) => set({ zones }),

    // History
    pushHistory: () => {
        const state = get();
        const view = state.currentView;
        const currentHistory = state.history[view];
        const currentIndex = state.historyIndex[view];

        // Truncate any future history after current index
        const newHistory = [
            ...currentHistory.slice(0, currentIndex + 1),
            [...state.layers[view].map((l) => ({ ...l }))],
        ];

        // Keep max 100 history entries
        const trimmed = newHistory.length > 100 ? newHistory.slice(-100) : newHistory;

        set({
            history: { ...state.history, [view]: trimmed },
            historyIndex: { ...state.historyIndex, [view]: trimmed.length - 1 },
        });
    },

    undo: () => {
        const state = get();
        const view = state.currentView;
        const idx = state.historyIndex[view];
        if (idx > 0) {
            const newIdx = idx - 1;
            const restoredLayers = state.history[view][newIdx].map((l) => ({ ...l }));
            set({
                layers: { ...state.layers, [view]: restoredLayers },
                historyIndex: { ...state.historyIndex, [view]: newIdx },
                selectedLayerId: null,
            });
        }
    },

    redo: () => {
        const state = get();
        const view = state.currentView;
        const idx = state.historyIndex[view];
        const maxIdx = state.history[view].length - 1;
        if (idx < maxIdx) {
            const newIdx = idx + 1;
            const restoredLayers = state.history[view][newIdx].map((l) => ({ ...l }));
            set({
                layers: { ...state.layers, [view]: restoredLayers },
                historyIndex: { ...state.historyIndex, [view]: newIdx },
                selectedLayerId: null,
            });
        }
    },

    // Validation
    setValidationErrors: (errors) => set({ validationErrors: errors }),

    updatePanelColor: (view, panelId, color) => {
        const state = get();
        const viewPanels = { ...state.panelColors[view], [panelId]: color };

        // Update state
        set({
            panelColors: { ...state.panelColors, [view]: viewPanels }
        });

        // Also update all layers that have this panelId as their zone_key
        const newLayers = state.layers[view].map(l => {
            if (l.zone_key === panelId && l.role === 'pattern_base') {
                return { ...l, style: { ...l.style, fill: color } };
            }
            return l;
        });

        set({ layers: { ...state.layers, [view]: newLayers } });
    },

    // Panels
    togglePanel: (panel) => {
        const state = get();
        set({
            isPanelCollapsed: {
                ...state.isPanelCollapsed,
                [panel]: !state.isPanelCollapsed[panel],
            },
        });
    },

    // Bulk
    setLayers: (view, layers) => {
        const state = get();
        set({ layers: { ...state.layers, [view]: layers } });
    },

    clearAll: () =>
        set({
            layers: { ...initialLayers },
            selectedLayerId: null,
            history: { ...initialHistory },
            historyIndex: { ...initialHistoryIndex },
            validationErrors: [],
            panelColors: {
                front: {},
                back: {},
                left_sleeve: {},
                right_sleeve: {},
            },
        }),
}));

/** Helper to get current view layers sorted by zIndex */
export function useSortedLayers(): EditorLayer[] {
    const layers = useEditorStore((s) => s.layers[s.currentView]);
    return [...layers].sort((a, b) => a.zIndex - b.zIndex);
}

/** Helper to get the selected layer */
export function useSelectedLayer(): EditorLayer | null {
    const selectedId = useEditorStore((s) => s.selectedLayerId);
    const layers = useEditorStore((s) => s.layers[s.currentView]);
    return layers.find((l) => l.id === selectedId) ?? null;
}

/** Helper to get default transform for a zone */
export function getDefaultTransform(zone: ZoneRule) {
    return {
        x: zone.x + zone.width / 2,
        y: zone.y + zone.height / 2,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
    };
}

/** Helper to get default style for an element type */
export function getDefaultStyle(type: ElementType) {
    const base = { opacity: 1 };
    switch (type) {
        case 'text':
        case 'name':
            return { ...base, fill: '#ffffff', fontFamily: 'Inter', fontSize: 28, fontWeight: '700' };
        case 'number':
            return { ...base, fill: '#ffffff', fontFamily: 'Inter', fontSize: 72, fontWeight: '900' };
        case 'line':
            return { ...base, stroke: '#6366f1', strokeWidth: 4 };
        case 'logo':
        default:
            return base;
    }
}
