/**
 * Zone validation hook — validates layers against zone rules in real-time.
 */

import { useCallback } from 'react';
import type { EditorLayer, ZoneRule, ValidationError } from '../types';

export function useZoneValidation() {
    const validate = useCallback(
        (layers: EditorLayer[], zones: ZoneRule[]): ValidationError[] => {
            const errors: ValidationError[] = [];

            // Build a map of zone rules by key
            const zoneMap = new Map(zones.map((z) => [z.zone_key, z]));

            // Count elements per zone per type
            const zoneCounts = new Map<string, Map<string, number>>();

            for (const layer of layers) {
                if (layer.hidden) continue;

                const zone = zoneMap.get(layer.zone_key);
                if (!zone) {
                    errors.push({
                        layerId: layer.id,
                        zoneKey: layer.zone_key,
                        message: `Zone "${layer.zone_key}" not found.`,
                        severity: 'error',
                    });
                    continue;
                }

                // Check allowed type
                if (!zone.allowed_types.includes(layer.type)) {
                    errors.push({
                        layerId: layer.id,
                        zoneKey: layer.zone_key,
                        message: `"${layer.type}" is not allowed in zone "${zone.display_name}". Allowed: ${zone.allowed_types.join(', ')}`,
                        severity: 'error',
                    });
                }

                // Check scale limits
                const scaleX = Math.abs(layer.transform.scaleX);
                const scaleY = Math.abs(layer.transform.scaleY);
                const maxScale = Math.max(scaleX, scaleY);
                const minScale = Math.min(scaleX, scaleY);

                if (maxScale > zone.max_scale) {
                    errors.push({
                        layerId: layer.id,
                        zoneKey: layer.zone_key,
                        message: `Scale (${maxScale.toFixed(2)}) exceeds max (${zone.max_scale}) in "${zone.display_name}".`,
                        severity: 'warning',
                    });
                }

                if (minScale < zone.min_scale) {
                    errors.push({
                        layerId: layer.id,
                        zoneKey: layer.zone_key,
                        message: `Scale (${minScale.toFixed(2)}) is below min (${zone.min_scale}) in "${zone.display_name}".`,
                        severity: 'warning',
                    });
                }

                // Check rotation
                if (!zone.allow_rotation && Math.abs(layer.transform.rotation) > 0.1) {
                    errors.push({
                        layerId: layer.id,
                        zoneKey: layer.zone_key,
                        message: `Rotation is not allowed in "${zone.display_name}".`,
                        severity: 'error',
                    });
                }

                // Track counts for max_elements check
                if (!zoneCounts.has(layer.zone_key)) {
                    zoneCounts.set(layer.zone_key, new Map());
                }
                const typeCounts = zoneCounts.get(layer.zone_key)!;
                typeCounts.set(layer.type, (typeCounts.get(layer.type) ?? 0) + 1);
            }

            // Check max elements per zone
            for (const [zoneKey, typeCounts] of zoneCounts) {
                const zone = zoneMap.get(zoneKey);
                if (!zone) continue;

                let totalInZone = 0;
                for (const count of typeCounts.values()) {
                    totalInZone += count;
                }

                if (totalInZone > zone.max_elements) {
                    errors.push({
                        layerId: '',
                        zoneKey,
                        message: `Zone "${zone.display_name}" has ${totalInZone} elements (max: ${zone.max_elements}).`,
                        severity: 'error',
                    });
                }
            }

            return errors;
        },
        []
    );

    return { validate };
}
