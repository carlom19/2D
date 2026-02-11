/**
 * Layer panel — list of layers with z-index, lock, visibility controls.
 */

import { GripVertical, Lock, Unlock, Eye, EyeOff, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { useEditorStore, useSortedLayers } from '../../stores/editorStore';
import { ELEMENT_LABELS } from '../../lib/constants';

export function LayerPanel() {
    const {
        selectedLayerId,
        selectLayer,
        moveLayerUp,
        moveLayerDown,
        toggleLock,
        toggleHidden,
        removeLayer,
    } = useEditorStore();

    const sortedLayers = useSortedLayers();
    // Display in reverse z-order (top layers first)
    const displayLayers = [...sortedLayers].reverse();

    if (displayLayers.length === 0) {
        return (
            <div className="text-center py-6">
                <p className="text-xs text-slate-500">No layers yet.</p>
                <p className="text-[10px] text-slate-600 mt-1">Add elements from the left panel.</p>
            </div>
        );
    }

    return (
        <div className="space-y-0.5">
            {displayLayers.map((layer) => (
                <div
                    key={layer.id}
                    onClick={() => selectLayer(layer.id)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg cursor-pointer transition-all text-xs ${selectedLayerId === layer.id
                        ? 'bg-indigo-600/20 border border-indigo-500/30 text-white'
                        : 'hover:bg-[#1e293b] text-slate-400 border border-transparent'
                        } ${layer.hidden ? 'opacity-50' : ''}`}
                >
                    <GripVertical size={12} className="text-slate-600 shrink-0" />

                    {/* Type badge */}
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${layer.type === 'logo' ? 'bg-indigo-400' :
                        layer.type === 'text' ? 'bg-emerald-400' :
                            layer.type === 'name' ? 'bg-amber-400' :
                                layer.type === 'number' ? 'bg-red-400' :
                                    layer.type === 'path' ? 'bg-purple-400' :
                                        'bg-blue-400'
                        }`} />

                    {/* Label */}
                    <span className="flex-1 truncate text-[11px]">
                        {layer.content || ELEMENT_LABELS[layer.type]}
                    </span>

                    {/* Controls */}
                    <div className="flex items-center gap-0.5 shrink-0">
                        <button
                            onClick={(e) => { e.stopPropagation(); moveLayerUp(layer.id); }}
                            className="p-0.5 hover:text-white transition-colors"
                            title="Move Up"
                        >
                            <ArrowUp size={10} />
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); moveLayerDown(layer.id); }}
                            className="p-0.5 hover:text-white transition-colors"
                            title="Move Down"
                        >
                            <ArrowDown size={10} />
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); toggleLock(layer.id); }}
                            className="p-0.5 hover:text-white transition-colors"
                            title={layer.locked ? 'Unlock' : 'Lock'}
                        >
                            {layer.locked ? <Lock size={10} /> : <Unlock size={10} />}
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); toggleHidden(layer.id); }}
                            className="p-0.5 hover:text-white transition-colors"
                            title={layer.hidden ? 'Show' : 'Hide'}
                        >
                            {layer.hidden ? <EyeOff size={10} /> : <Eye size={10} />}
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); removeLayer(layer.id); }}
                            className="p-0.5 hover:text-red-400 transition-colors"
                            title="Delete"
                        >
                            <Trash2 size={10} />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
