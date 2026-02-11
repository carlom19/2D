/**
 * Element Library — left panel with draggable element palette.
 */

import { Image, Type, Hash, Minus, PenTool, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useEditorStore, getDefaultTransform, getDefaultStyle } from '../../stores/editorStore';
import { dataService } from '../../services/dataService';
import type { ElementType, EditorLayer, Asset } from '../../types';

import { StripeGenerator } from '../tools/StripeGenerator';

const elementButtons: Array<{ type: ElementType; label: string; icon: React.ReactNode; defaultContent: string }> = [
    { type: 'logo', label: 'Logo', icon: <Image size={16} />, defaultContent: 'Logo' },
    { type: 'text', label: 'Free Text', icon: <Type size={16} />, defaultContent: 'Text' },
    { type: 'name', label: 'Player Name', icon: <PenTool size={16} />, defaultContent: 'PLAYER' },
    { type: 'number', label: 'Number', icon: <Hash size={16} />, defaultContent: '00' },
    { type: 'line', label: 'Single Line', icon: <Minus size={16} />, defaultContent: '' },
];

export function ElementLibrary() {
    const { zones, addLayer, isPanelCollapsed, togglePanel } = useEditorStore();
    const [assets, setAssets] = useState<Asset[]>([]);

    useEffect(() => {
        dataService.getAssets().then(setAssets);
    }, []);

    const handleAddElement = (type: ElementType, content: string, assetRef?: string, imageUrl?: string) => {
        // Find the first zone that accepts this type
        const targetZone = zones.find((z) => z.allowed_types.includes(type));
        if (!targetZone) {
            alert(`No zone available for "${type}" elements in this view.`);
            return;
        }

        const layer: Omit<EditorLayer, 'id' | 'zIndex'> = {
            type,
            zone_key: targetZone.zone_key,
            content,
            asset_ref: assetRef ?? null,
            image_url: imageUrl,
            transform: getDefaultTransform(targetZone),
            style: getDefaultStyle(type),
            locked: false,
            hidden: false,
        };

        addLayer(layer);
    };

    if (isPanelCollapsed.left) {
        return (
            <div className="w-10 bg-[#0c1222] border-r border-[#1e293b] flex flex-col items-center pt-3">
                <button
                    onClick={() => togglePanel('left')}
                    className="p-1.5 text-slate-500 hover:text-white rounded-md hover:bg-[#1e293b] transition-colors"
                >
                    <ChevronRight size={14} />
                </button>
            </div>
        );
    }

    return (
        <div className="w-56 bg-[#0c1222] border-r border-[#1e293b] flex flex-col overflow-hidden shrink-0">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-3 border-b border-[#1e293b]">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Elements</span>
                <button
                    onClick={() => togglePanel('left')}
                    className="p-1 text-slate-500 hover:text-white rounded transition-colors"
                >
                    <ChevronLeft size={14} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {/* Stripe Generator */}
                <div>
                    <StripeGenerator />
                </div>

                {/* Add Elements */}
                <div>
                    <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Add Single Element</h4>
                    <div className="space-y-1">
                        {elementButtons.map(({ type, label, icon, defaultContent }) => (
                            <button
                                key={type}
                                onClick={() => handleAddElement(type, defaultContent)}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors"
                            >
                                <span className="text-indigo-400">{icon}</span>
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Logo Library */}
                <div>
                    <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Logo Library</h4>
                    <div className="grid grid-cols-2 gap-2">
                        {assets.filter((a) => a.asset_type === 'logo').map((asset) => (
                            <button
                                key={asset.id}
                                onClick={() => handleAddElement('logo', asset.name, asset.id, asset.file_url)}
                                className="flex flex-col items-center gap-1.5 p-2 bg-[#1e293b]/50 hover:bg-[#1e293b] rounded-lg transition-colors group"
                            >
                                <img
                                    src={asset.file_url}
                                    alt={asset.name}
                                    className="w-full h-14 object-contain rounded opacity-80 group-hover:opacity-100 transition-opacity"
                                />
                                <span className="text-[10px] text-slate-500 group-hover:text-slate-300 truncate w-full text-center">
                                    {asset.name}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Zone Info */}
                <div>
                    <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Available Zones</h4>
                    <div className="space-y-1">
                        {zones.map((zone) => (
                            <div key={zone.zone_key} className="px-3 py-1.5 text-xs text-slate-500 bg-[#1e293b]/30 rounded">
                                <span className="text-slate-400">{zone.display_name}</span>
                                <span className="ml-1.5 text-[10px] text-slate-600">
                                    ({zone.allowed_types.join(', ')})
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
