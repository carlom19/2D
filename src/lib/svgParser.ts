import { v4 as uuidv4 } from 'uuid';
import type { EditorLayer, LayerStyle } from '../types';

/**
 * Parses a legacy SVG string and converts it into a list of EditorLayers.
 * This is a migration utility to support the new Advanced Pattern structure.
 */
export function parseSvgToLayers(svgString: string, zoneKey: string = 'background'): EditorLayer[] {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const layers: EditorLayer[] = [];

    // We treat the root SVG as a container, iterating over children
    // Note: detailed parsing would require traversing groups, transforms, etc.
    // For MVP, we handle <path>, <rect>, <circle>, <ellipse> at top level.

    Array.from(doc.documentElement.children).forEach((child, index) => {
        if (child.tagName === 'defs' || child.tagName === 'style') return;

        const id = uuidv4();
        // Use ID from SVG if present, otherwise default to zoneKey
        const elementId = child.getAttribute('id') || child.getAttribute('data-name');

        let pathData = '';
        const style: LayerStyle = {
            opacity: parseFloat(child.getAttribute('opacity') || '1'),
            fill: child.getAttribute('fill') || undefined,
            stroke: child.getAttribute('stroke') || undefined,
            strokeWidth: parseFloat(child.getAttribute('stroke-width') || '0'),
        };

        // Skip "none" fills/strokes to keep objects clean
        if (style.fill === 'none') delete style.fill;
        if (style.stroke === 'none') delete style.stroke;

        // Convert basic shapes to path data for uniformity
        if (child.tagName === 'path') {
            pathData = child.getAttribute('d') || '';
        } else if (child.tagName === 'rect') {
            const x = parseFloat(child.getAttribute('x') || '0');
            const y = parseFloat(child.getAttribute('y') || '0');
            const w = parseFloat(child.getAttribute('width') || '0');
            const h = parseFloat(child.getAttribute('height') || '0');
            pathData = `M ${x} ${y} h ${w} v ${h} h -${w} Z`;
        } else if (child.tagName === 'circle') {
            const cx = parseFloat(child.getAttribute('cx') || '0');
            const cy = parseFloat(child.getAttribute('cy') || '0');
            const r = parseFloat(child.getAttribute('r') || '0');
            pathData = `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 -${r * 2} 0`;
        } else {
            return;
        }

        if (pathData) {
            layers.push({
                id,
                type: 'path',
                zone_key: elementId || zoneKey, // This maps to property panel parts
                content: child.tagName,
                asset_ref: null,
                pathData,
                role: 'pattern_base',
                transform: { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0 },
                style,
                zIndex: index,
                locked: true,
                hidden: false,
            });
        }
    });

    return layers;
}
