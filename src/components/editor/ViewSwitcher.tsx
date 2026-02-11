/**
 * View switcher component — tabs for Front/Back/Left Sleeve/Right Sleeve.
 */

import { useEditorStore } from '../../stores/editorStore';
import { VIEW_TYPES, VIEW_LABELS } from '../../lib/constants';
import type { ViewType } from '../../types';

export function ViewSwitcher() {
    const currentView = useEditorStore((s) => s.currentView);
    const setView = useEditorStore((s) => s.setView);

    return (
        <div className="flex gap-1 bg-[#0f172a] rounded-lg p-1">
            {VIEW_TYPES.map((view) => (
                <button
                    key={view}
                    onClick={() => setView(view as ViewType)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150 ${currentView === view
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white hover:bg-[#1e293b]'
                        }`}
                >
                    {VIEW_LABELS[view]}
                </button>
            ))}
        </div>
    );
}
