/**
 * Editor Page — main 3-panel layout with top toolbar.
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import type Konva from 'konva';
import { Save, FileJson, FileDown, Undo2, Redo2, Image as ImageIcon, ChevronLeft, Home } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useEditorStore } from '../stores/editorStore';
import { useDesignsStore } from '../stores/designsStore';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useZoneValidation } from '../hooks/useZoneValidation';
import { useExport } from '../hooks/useExport';
import { dataService } from '../services/dataService';
import { ViewSwitcher } from '../components/editor/ViewSwitcher';
import { ElementLibrary } from '../components/editor/ElementLibrary';
import { EditorCanvas } from '../components/editor/EditorCanvas';
import { PropertyPanel } from '../components/editor/PropertyPanel';
import type { ViewType } from '../types';

export function EditorPage() {
    const stageRef = useRef<Konva.Stage | null>(null);
    const canvasContainerRef = useRef<HTMLDivElement>(null);
    const [canvasSize, setCanvasSize] = useState({ width: 600, height: 700 });
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const [designName, setDesignName] = useState('Untitled Design');
    const [designId, setDesignId] = useState<string | null>(null);

    const {
        currentView,
        setPattern,
        setValidationErrors,
        layers,
        undo,
        redo,
        historyIndex,
        history,
        currentPatternId,
        setLayers,
        validationErrors,
        zones,
    } = useEditorStore();

    const { saveDesign, updateDesign, createVersion, fetchDesigns } = useDesignsStore();
    const { validate } = useZoneValidation();
    const { downloadPNG, downloadJSON, buildDesignJSON } = useExport();

    // Keyboard shortcuts
    useKeyboardShortcuts();

    // Initialize pattern from URL params
    useEffect(() => {
        const patternId = searchParams.get('pattern');
        if (patternId) {
            setPattern(patternId);
        } else {
            // If no pattern in URL, we wait for patterns to load or fetch them
            dataService.getPatterns().then(pats => {
                if (pats.length > 0) setPattern(pats[0].id);
            });
        }

        // Load existing design if specified
        const existingDesignId = searchParams.get('design');
        if (existingDesignId) {
            setDesignId(existingDesignId);
            fetchDesigns().then(() => {
                const design = useDesignsStore.getState().designs.find((d) => d.id === existingDesignId);
                if (design) {
                    setDesignName(design.name);
                    setPattern(design.pattern_id);
                    // Restore layers from design_json
                    const json = design.design_json as any;
                    if (json?.views) {
                        for (const viewData of json.views) {
                            setLayers(viewData.view as ViewType, viewData.layers ?? []);
                        }
                    }
                }
            });
        }
    }, [searchParams, setPattern, fetchDesigns, setLayers]);

    // Run validation on layer changes
    useEffect(() => {
        const currentLayers = layers[currentView];
        const errors = validate(currentLayers, zones);
        setValidationErrors(errors);
    }, [layers, currentView, validate, setValidationErrors, zones]);

    // Resize canvas to fit container
    useEffect(() => {
        const resizeCanvas = () => {
            if (canvasContainerRef.current) {
                const rect = canvasContainerRef.current.getBoundingClientRect();
                setCanvasSize({
                    width: Math.floor(rect.width),
                    height: Math.floor(rect.height),
                });
            }
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        return () => window.removeEventListener('resize', resizeCanvas);
    }, []);

    // Save handler
    const handleSave = useCallback(async () => {
        setSaving(true);
        try {
            const json = buildDesignJSON();
            const hasErrors = validationErrors.some((e) => e.severity === 'error');

            if (hasErrors) {
                if (!window.confirm('Design has validation errors. Save as draft anyway?')) {
                    setSaving(false);
                    return;
                }
            }

            if (designId) {
                // Update existing
                await updateDesign(designId, {
                    name: designName,
                    design_json: json as unknown as Record<string, unknown>,
                    status: hasErrors ? 'draft' : 'completed',
                });
                await createVersion(designId, json as unknown as Record<string, unknown>, 'Manual save');
            } else {
                // Create new
                const design = await saveDesign({
                    name: designName,
                    pattern_id: currentPatternId ?? '',
                    status: 'draft',
                    design_json: json as unknown as Record<string, unknown>,
                    thumbnail_url: null,
                });
                setDesignId(design.id);
                navigate(`/editor?design=${design.id}`, { replace: true });
                await createVersion(design.id, json as unknown as Record<string, unknown>, 'Initial save');
            }
        } catch (err) {
            console.error('Save failed:', err);
            alert('Failed to save design. Check console for details.');
        } finally {
            setSaving(false);
        }
    }, [designId, designName, currentPatternId, buildDesignJSON, saveDesign, updateDesign, createVersion, navigate, validationErrors]);

    const canUndo = historyIndex[currentView] > 0;
    const canRedo = historyIndex[currentView] < history[currentView].length - 1;
    const errorCount = validationErrors.filter((e) => e.severity === 'error').length;

    return (
        <div className="flex flex-col h-screen overflow-hidden">
            {/* Top Toolbar */}
            <div className="h-14 bg-[#0c1222] border-b border-[#1e293b] flex items-center justify-between px-4 shrink-0">
                <div className="flex items-center gap-4">
                    {/* Back to Dashboard */}
                    <button
                        onClick={() => navigate('/')}
                        className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-[#1e293b] transition-colors flex items-center gap-1 group"
                        title="Back to Dashboard"
                    >
                        <ChevronLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
                        <Home size={16} />
                    </button>

                    <div className="w-px h-6 bg-[#334155]" />

                    {/* Design name */}
                    <input
                        type="text"
                        value={designName}
                        onChange={(e) => setDesignName(e.target.value)}
                        className="bg-transparent text-sm font-medium text-white border-none outline-none focus:ring-1 focus:ring-indigo-500 rounded px-2 py-1 w-48"
                    />

                    {/* View switcher */}
                    <ViewSwitcher />
                </div>

                <div className="flex items-center gap-2">
                    {/* Undo/Redo */}
                    <button
                        onClick={undo}
                        disabled={!canUndo}
                        className="p-2 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded-lg hover:bg-[#1e293b] transition-colors"
                        title="Undo (Ctrl+Z)"
                    >
                        <Undo2 size={16} />
                    </button>
                    <button
                        onClick={redo}
                        disabled={!canRedo}
                        className="p-2 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded-lg hover:bg-[#1e293b] transition-colors"
                        title="Redo (Ctrl+Y)"
                    >
                        <Redo2 size={16} />
                    </button>

                    <div className="w-px h-6 bg-[#334155] mx-1" />

                    {/* Validation indicator */}
                    {errorCount > 0 && (
                        <span className="px-2 py-1 text-[10px] font-medium bg-red-500/10 text-red-400 rounded-md">
                            {errorCount} error{errorCount > 1 ? 's' : ''}
                        </span>
                    )}

                    {/* Export PNG */}
                    <button
                        onClick={() => downloadPNG(stageRef, `${designName}_${currentView}`)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-[#1e293b] hover:bg-[#334155] rounded-lg transition-colors"
                        title="Export PNG"
                    >
                        <ImageIcon size={14} />
                        PNG
                    </button>


                    {/* Export PDF */}
                    <button
                        onClick={() => {
                            const json = buildDesignJSON();
                            import('../services/PDFExporter').then(({ PDFExporter }) => {
                                PDFExporter.exportToPDF(json, { filename: designName });
                            });
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-[#1e293b] hover:bg-[#334155] rounded-lg transition-colors"
                        title="Export Vector PDF"
                    >
                        <FileDown size={14} />
                        PDF
                    </button>

                    {/* Export JSON */}
                    <button
                        onClick={downloadJSON}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-[#1e293b] hover:bg-[#334155] rounded-lg transition-colors"
                        title="Export JSON"
                    >
                        <FileJson size={14} />
                        JSON
                    </button>

                    <div className="w-px h-6 bg-[#334155] mx-1" />

                    {/* Save */}
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors shadow-lg shadow-indigo-500/20 disabled:opacity-50"
                    >
                        <Save size={14} />
                        {saving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>

            {/* Main content area — 3 panels */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left panel — Element library */}
                <ElementLibrary />

                {/* Center — Canvas */}
                <div
                    ref={canvasContainerRef}
                    className="flex-1 flex items-center justify-center p-4 bg-[#080d19]"
                >
                    <EditorCanvas stageRef={stageRef} width={canvasSize.width - 40} height={canvasSize.height - 40} />
                </div>

                {/* Right panel — Properties */}
                <PropertyPanel />
            </div>
        </div>
    );
}
