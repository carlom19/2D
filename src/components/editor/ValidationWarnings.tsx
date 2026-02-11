/**
 * Validation warnings display component.
 */

import { AlertTriangle, XCircle } from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';

export function ValidationWarnings() {
    const validationErrors = useEditorStore((s) => s.validationErrors);

    if (validationErrors.length === 0) {
        return (
            <div className="flex items-center gap-2 text-xs text-emerald-400 py-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                All validations passed
            </div>
        );
    }

    const errors = validationErrors.filter((e) => e.severity === 'error');
    const warnings = validationErrors.filter((e) => e.severity === 'warning');

    return (
        <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase tracking-wider">
                Validation ({errors.length} errors, {warnings.length} warnings)
            </div>
            {validationErrors.map((err, idx) => (
                <div
                    key={idx}
                    className={`flex items-start gap-2 px-2 py-1.5 rounded text-[11px] ${err.severity === 'error'
                            ? 'bg-red-500/10 text-red-400'
                            : 'bg-amber-500/10 text-amber-400'
                        }`}
                >
                    {err.severity === 'error' ? (
                        <XCircle size={12} className="shrink-0 mt-0.5" />
                    ) : (
                        <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                    )}
                    <span>{err.message}</span>
                </div>
            ))}
        </div>
    );
}
