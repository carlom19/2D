/**
 * Property panel — edit selected element's properties.
 */

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEditorStore, useSelectedLayer } from '../../stores/editorStore';
import { LayerPanel } from './LayerPanel';
import { ValidationWarnings } from './ValidationWarnings';

export function PropertyPanel() {
    const { updateLayer, isPanelCollapsed, togglePanel } = useEditorStore();
    const selectedLayer = useSelectedLayer();

    if (isPanelCollapsed.right) {
        return (
            <div className="w-10 bg-[#0c1222] border-l border-[#1e293b] flex flex-col items-center pt-3">
                <button
                    onClick={() => togglePanel('right')}
                    className="p-1.5 text-slate-500 hover:text-white rounded-md hover:bg-[#1e293b] transition-colors"
                >
                    <ChevronLeft size={14} />
                </button>
            </div>
        );
    }

    return (
        <div className="w-64 bg-[#0c1222] border-l border-[#1e293b] flex flex-col overflow-hidden shrink-0">
            {/* Panel Header */}
            <div className="flex items-center justify-between px-3 py-3 border-b border-[#1e293b]">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Properties</span>
                <button
                    onClick={() => togglePanel('right')}
                    className="p-1 text-slate-500 hover:text-white rounded transition-colors"
                >
                    <ChevronRight size={14} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto">
                {/* Selected element properties */}
                {selectedLayer ? (
                    <div className="p-3 space-y-4">
                        {/* Info header */}
                        <div className="flex items-center gap-2 px-2 py-1.5 bg-indigo-600/10 rounded-lg">
                            <span className={`w-2 h-2 rounded-full ${selectedLayer.type === 'logo' ? 'bg-indigo-400' :
                                selectedLayer.type === 'text' ? 'bg-emerald-400' :
                                    selectedLayer.type === 'name' ? 'bg-amber-400' :
                                        selectedLayer.type === 'number' ? 'bg-red-400' :
                                            'bg-blue-400'
                                }`} />
                            <span className="text-xs font-medium text-indigo-300 uppercase">{selectedLayer.type}</span>
                            <span className="text-[10px] text-slate-500 ml-auto">Zone: {selectedLayer.zone_key}</span>
                        </div>

                        {/* Content */}
                        {selectedLayer.type !== 'logo' && selectedLayer.type !== 'line' && selectedLayer.type !== 'path' && (
                            <div>
                                <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Content</label>
                                <input
                                    type="text"
                                    value={selectedLayer.content}
                                    onChange={(e) => updateLayer(selectedLayer.id, { content: e.target.value })}
                                    className="w-full px-3 py-2 bg-[#1e293b] border border-[#334155] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                            </div>
                        )}

                        {/* Position */}
                        <div>
                            <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Position</label>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <span className="text-[9px] text-slate-600">X</span>
                                    <input
                                        type="number"
                                        value={Math.round(selectedLayer.transform.x)}
                                        onChange={(e) => updateLayer(selectedLayer.id, {
                                            transform: { ...selectedLayer.transform, x: Number(e.target.value) },
                                        })}
                                        className="w-full px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div>
                                    <span className="text-[9px] text-slate-600">Y</span>
                                    <input
                                        type="number"
                                        value={Math.round(selectedLayer.transform.y)}
                                        onChange={(e) => updateLayer(selectedLayer.id, {
                                            transform: { ...selectedLayer.transform, y: Number(e.target.value) },
                                        })}
                                        className="w-full px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Scale */}
                        <div>
                            <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Scale</label>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <span className="text-[9px] text-slate-600">X</span>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={selectedLayer.transform.scaleX.toFixed(2)}
                                        onChange={(e) => updateLayer(selectedLayer.id, {
                                            transform: { ...selectedLayer.transform, scaleX: Number(e.target.value) },
                                        })}
                                        className="w-full px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div>
                                    <span className="text-[9px] text-slate-600">Y</span>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={selectedLayer.transform.scaleY.toFixed(2)}
                                        onChange={(e) => updateLayer(selectedLayer.id, {
                                            transform: { ...selectedLayer.transform, scaleY: Number(e.target.value) },
                                        })}
                                        className="w-full px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Rotation */}
                        <div>
                            <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Rotation</label>
                            <input
                                type="number"
                                value={Math.round(selectedLayer.transform.rotation)}
                                onChange={(e) => updateLayer(selectedLayer.id, {
                                    transform: { ...selectedLayer.transform, rotation: Number(e.target.value) },
                                })}
                                className="w-full px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                            />
                        </div>

                        {/* Style: Opacity */}
                        <div>
                            <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
                                Opacity: {Math.round(selectedLayer.style.opacity * 100)}%
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.05"
                                value={selectedLayer.style.opacity}
                                onChange={(e) => updateLayer(selectedLayer.id, {
                                    style: { ...selectedLayer.style, opacity: Number(e.target.value) },
                                })}
                                className="w-full accent-indigo-500"
                            />
                        </div>

                        {/* Style: Colors (text/line types) */}
                        {(selectedLayer.type === 'text' || selectedLayer.type === 'name' || selectedLayer.type === 'number') && (
                            <div>
                                <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Fill Color</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={selectedLayer.style.fill ?? '#ffffff'}
                                        onChange={(e) => updateLayer(selectedLayer.id, {
                                            style: { ...selectedLayer.style, fill: e.target.value },
                                        })}
                                        className="w-8 h-8 rounded border border-[#334155] cursor-pointer bg-transparent"
                                    />
                                    <input
                                        type="text"
                                        value={selectedLayer.style.fill ?? '#ffffff'}
                                        onChange={(e) => updateLayer(selectedLayer.id, {
                                            style: { ...selectedLayer.style, fill: e.target.value },
                                        })}
                                        className="flex-1 px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Font size (text types) */}
                        {(selectedLayer.type === 'text' || selectedLayer.type === 'name' || selectedLayer.type === 'number') && (
                            <div>
                                <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Font Size</label>
                                <input
                                    type="number"
                                    value={selectedLayer.style.fontSize ?? 28}
                                    onChange={(e) => updateLayer(selectedLayer.id, {
                                        style: { ...selectedLayer.style, fontSize: Number(e.target.value) },
                                    })}
                                    className="w-full px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                        )}

                        {/* Line stroke (line type) */}
                        {selectedLayer.type === 'line' && (
                            <>
                                <div>
                                    <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Stroke Color</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={selectedLayer.style.stroke ?? '#6366f1'}
                                            onChange={(e) => updateLayer(selectedLayer.id, {
                                                style: { ...selectedLayer.style, stroke: e.target.value },
                                            })}
                                            className="w-8 h-8 rounded border border-[#334155] cursor-pointer bg-transparent"
                                        />
                                        <input
                                            type="text"
                                            value={selectedLayer.style.stroke ?? '#6366f1'}
                                            onChange={(e) => updateLayer(selectedLayer.id, {
                                                style: { ...selectedLayer.style, stroke: e.target.value },
                                            })}
                                            className="flex-1 px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Stroke Width</label>
                                    <input
                                        type="number"
                                        value={selectedLayer.style.strokeWidth ?? 4}
                                        onChange={(e) => updateLayer(selectedLayer.id, {
                                            style: { ...selectedLayer.style, strokeWidth: Number(e.target.value) },
                                        })}
                                        className="w-full px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </>
                        )}

                        {/* Path styles */}
                        {selectedLayer.type === 'path' && (
                            <>
                                <div>
                                    <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Fill Color</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={selectedLayer.style.fill ?? '#ffffff'}
                                            onChange={(e) => updateLayer(selectedLayer.id, {
                                                style: { ...selectedLayer.style, fill: e.target.value },
                                            })}
                                            className="w-8 h-8 rounded border border-[#334155] cursor-pointer bg-transparent"
                                        />
                                        <input
                                            type="text"
                                            value={selectedLayer.style.fill ?? '#ffffff'}
                                            onChange={(e) => updateLayer(selectedLayer.id, {
                                                style: { ...selectedLayer.style, fill: e.target.value },
                                            })}
                                            className="flex-1 px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                                <div className="mt-2">
                                    <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Stroke Color</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={selectedLayer.style.stroke ?? '#000000'}
                                            onChange={(e) => updateLayer(selectedLayer.id, {
                                                style: { ...selectedLayer.style, stroke: e.target.value },
                                            })}
                                            className="w-8 h-8 rounded border border-[#334155] cursor-pointer bg-transparent"
                                        />
                                        <input
                                            type="text"
                                            value={selectedLayer.style.stroke ?? '#000000'}
                                            onChange={(e) => updateLayer(selectedLayer.id, {
                                                style: { ...selectedLayer.style, stroke: e.target.value },
                                            })}
                                            className="flex-1 px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                                <div className="mt-2">
                                    <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Stroke Width</label>
                                    <input
                                        type="number"
                                        value={selectedLayer.style.strokeWidth ?? 0}
                                        onChange={(e) => updateLayer(selectedLayer.id, {
                                            style: { ...selectedLayer.style, strokeWidth: Number(e.target.value) },
                                        })}
                                        className="w-full px-2 py-1.5 bg-[#1e293b] border border-[#334155] rounded text-xs text-white focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                    <GarmentPartsSection />
                )}

                {/* Layers section */}
                <div className="border-t border-[#1e293b]">
                    <div className="px-3 py-2">
                        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Layers</span>
                    </div>
                    <div className="px-2 pb-3">
                        <LayerPanel />
                    </div>
                </div>

                {/* Validation warnings */}
                <div className="border-t border-[#1e293b] px-3 py-2">
                    <ValidationWarnings />
                </div>
            </div>
        </div >
    );
}

function GarmentPartsSection() {
    const currentView = useEditorStore(s => s.currentView);
    const layers = useEditorStore(s => s.layers[currentView]);
    const updatePanelColor = useEditorStore(s => s.updatePanelColor);

    const panelIds = Array.from(new Set(
        layers
            .filter(l => l.role === 'pattern_base' && l.zone_key !== 'background')
            .map(l => l.zone_key)
    ));

    return (
        <div className="p-3 space-y-6">
            <div>
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Garment Parts</span>
                    <div className="h-px flex-1 bg-[#1e293b]" />
                </div>

                <div className="space-y-4">
                    {panelIds.map(panelId => {
                        const panelLayers = layers.filter(l => l.zone_key === panelId);
                        const currentColor = panelLayers[0]?.style.fill || '#ffffff';

                        return (
                            <div key={panelId} className="group">
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs text-slate-300 font-medium capitalize">
                                        {panelId.replace(/[-_]/g, ' ')}
                                    </span>
                                    <span className="text-[9px] text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {panelLayers.length} paths
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-10 h-8 rounded-lg border border-[#334155] cursor-pointer overflow-hidden relative"
                                        style={{ backgroundColor: currentColor }}
                                    >
                                        <input
                                            type="color"
                                            value={currentColor}
                                            onChange={(e) => updatePanelColor(currentView, panelId, e.target.value)}
                                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full scale-150"
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        value={currentColor}
                                        onChange={(e) => updatePanelColor(currentView, panelId, e.target.value)}
                                        className="flex-1 px-2.5 py-1.5 bg-[#1e293b] border border-[#334155] rounded-lg text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500/50"
                                    />
                                </div>
                            </div>
                        );
                    })}

                    {panelIds.length === 0 && (
                        <div className="py-8 text-center bg-[#1e293b]/20 rounded-xl border border-[#334155]/30">
                            <p className="text-[10px] text-slate-500 italic px-4">
                                No modules detected in this view. Define IDs in your SVG (e.g. id="sleeve") to enable part-coloring.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Tip */}
            <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-lg">
                <p className="text-[10px] text-indigo-300 leading-relaxed">
                    Tip: Click on any element on the canvas to edit its position, scale, or specific properties.
                </p>
            </div>
        </div>
    );
}
