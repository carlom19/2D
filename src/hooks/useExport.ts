/**
 * Export hook — PNG preview and JSON export from the editor.
 */

import { useCallback } from 'react';
import type Konva from 'konva';
import { useEditorStore } from '../stores/editorStore';
import { LOCAL_USER_ID, DESIGN_SCHEMA_VERSION, VIEW_TYPES } from '../lib/constants';
import type { DesignJSON, DesignViewData, DesignLayer } from '../types';

export function useExport() {
    const { currentPatternId, layers, validationErrors } = useEditorStore();

    /** Export the current canvas stage as a PNG data URL */
    const exportPNG = useCallback(
        (stageRef: React.RefObject<Konva.Stage | null>): string | null => {
            if (!stageRef.current) return null;
            return stageRef.current.toDataURL({ pixelRatio: 2 });
        },
        []
    );

    /** Download a PNG of the current stage */
    const downloadPNG = useCallback(
        (stageRef: React.RefObject<Konva.Stage | null>, filename: string) => {
            const dataUrl = exportPNG(stageRef);
            if (!dataUrl) return;

            const link = document.createElement('a');
            link.download = `${filename}.png`;
            link.href = dataUrl;
            link.click();
        },
        [exportPNG]
    );

    /** Build the full design JSON */
    const buildDesignJSON = useCallback((): DesignJSON => {
        const now = new Date().toISOString();
        const views: DesignViewData[] = VIEW_TYPES.map((viewType) => ({
            view: viewType,
            layers: layers[viewType].map(
                (l): DesignLayer => ({
                    id: l.id,
                    type: l.type,
                    zone_key: l.zone_key,
                    content: l.content,
                    asset_ref: l.asset_ref,
                    image_url: l.image_url ?? undefined,
                    transform: { ...l.transform },
                    style: {
                        fill: l.style.fill,
                        stroke: l.style.stroke,
                        strokeWidth: l.style.strokeWidth,
                        opacity: l.style.opacity,
                        fontFamily: l.style.fontFamily,
                        fontSize: l.style.fontSize,
                        fontWeight: l.style.fontWeight,
                    },
                    zIndex: l.zIndex,
                    locked: l.locked,
                    hidden: l.hidden,
                })
            ),
        }));

        const errorsCount = validationErrors.filter((e) => e.severity === 'error').length;
        const warningsCount = validationErrors.filter((e) => e.severity === 'warning').length;

        return {
            schema_version: DESIGN_SCHEMA_VERSION,
            pattern_id: currentPatternId ?? '',
            views,
            validation_summary: {
                is_valid: errorsCount === 0,
                errors_count: errorsCount,
                warnings_count: warningsCount,
                details: validationErrors.map((e) => ({
                    layer_id: e.layerId,
                    zone_key: e.zoneKey,
                    message: e.message,
                    severity: e.severity,
                })),
            },
            created_at: now,
            updated_at: now,
            created_by: LOCAL_USER_ID,
        };
    }, [currentPatternId, layers, validationErrors]);

    /** Download design JSON as a file */
    const downloadJSON = useCallback(() => {
        const json = buildDesignJSON();
        const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'design.json';
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
    }, [buildDesignJSON]);

    return { exportPNG, downloadPNG, buildDesignJSON, downloadJSON };
}
