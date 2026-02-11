/**
 * Stripe Generator Tool — creates multiple lines at once.
 */

import { useState } from 'react';
import { Plus, GripVertical } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';

export function StripeGenerator() {
    const { addLayers, zones } = useEditorStore();

    const [count, setCount] = useState(3);
    const [thickness, setThickness] = useState(10);
    const [gap, setGap] = useState(5);
    const [color, setColor] = useState('#ffffff');
    const [rotation, setRotation] = useState(0);
    const [opacity, setOpacity] = useState(1);

    // Find a suitable zone to place stripes in (default to first graphic/text zone)
    // or just center in view if no zone found
    const getTargetZone = () => {
        return zones.find(z => z.allowed_types.includes('line')) ?? zones[0];
    };

    const handleAddStripes = () => {
        const targetZone = getTargetZone();
        // Default center of zone (or canvas if no zone)
        const startX = targetZone ? targetZone.x + targetZone.width / 2 : 300;
        const startY = targetZone ? targetZone.y + targetZone.height / 2 : 300;

        const layersToAdd = [];

        // Calculate total height of the specific stripe block to center it
        const totalHeight = (count * thickness) + ((count - 1) * gap);
        const startOffset = -totalHeight / 2 + thickness / 2;

        for (let i = 0; i < count; i++) {
            const offset = startOffset + i * (thickness + gap);

            // Calculate position based on rotation
            // Simplification: We spawn them horizontally stacked vertically, 
            // then rotation is applied to each line individually or we calculate positions?
            // "Lines" in our editor are usually horizontal by default with rotation.

            // If we rotate the whole group, we need math.
            // For MVP, simple stacking + individual rotation might be weird if they don't align.
            // Better: Spawn them with relative offsets rotated.

            const rad = (rotation * Math.PI) / 180;
            // Normal vector is (-sin, cos) for vertical stacking relative to horizontal lines
            // effective offset vector
            const dx = -Math.sin(rad) * offset;
            const dy = Math.cos(rad) * offset;

            layersToAdd.push({
                type: 'line' as const,
                zone_key: targetZone?.zone_key ?? 'default',
                content: '',
                asset_ref: null,
                transform: {
                    x: startX + dx,
                    y: startY + dy,
                    scaleX: 1,
                    scaleY: 1,
                    rotation: rotation,
                },
                style: {
                    stroke: color,
                    strokeWidth: thickness,
                    opacity: opacity,
                },
                locked: false,
                hidden: false,
            });
        }

        addLayers(layersToAdd);
    };

    return (
        <div className="p-4 bg-[#0f172a] rounded-lg border border-[#1e293b] space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <GripVertical size={14} />
                Stripe Generator
            </h3>

            <div className="space-y-3">
                {/* Count */}
                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-300">
                        <label>Lines</label>
                        <span>{count}</span>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="20"
                        value={count}
                        onChange={(e) => setCount(Number(e.target.value))}
                        className="w-full"
                    />
                </div>

                {/* Thickness */}
                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-300">
                        <label>Thickness</label>
                        <span>{thickness}px</span>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="100"
                        value={thickness}
                        onChange={(e) => setThickness(Number(e.target.value))}
                        className="w-full"
                    />
                </div>

                {/* Gap */}
                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-300">
                        <label>Gap</label>
                        <span>{gap}px</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={gap}
                        onChange={(e) => setGap(Number(e.target.value))}
                        className="w-full"
                    />
                </div>

                {/* Rotation */}
                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-300">
                        <label>Rotation</label>
                        <span>{rotation}°</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="360"
                        value={rotation}
                        onChange={(e) => setRotation(Number(e.target.value))}
                        className="w-full"
                    />
                </div>

                {/* Color */}
                <div className="flex items-center justify-between">
                    <label className="text-xs text-slate-300">Color</label>
                    <div className="flex items-center gap-2">
                        <input
                            type="color"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                            className="w-6 h-6 rounded cursor-pointer bg-transparent border-none"
                            title="Choose color"
                        />
                        <span className="text-xs font-mono text-slate-400">{color}</span>
                    </div>
                </div>

                {/* Opacity */}
                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-300">
                        <label>Opacity</label>
                        <span>{Math.round(opacity * 100)}%</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={opacity}
                        onChange={(e) => setOpacity(Number(e.target.value))}
                        className="w-full"
                    />
                </div>
            </div>

            <button
                onClick={handleAddStripes}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
                <Plus size={16} />
                Add Stripes
            </button>
        </div>
    );
}
