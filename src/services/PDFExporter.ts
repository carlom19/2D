import { jsPDF } from 'jspdf';
import type { DesignJSON, DesignLayer, ViewType } from '../types';
import { MOCK_PATTERN_VIEWS } from '../lib/mockData';

interface PDFExportOptions {
    filename?: string;
    quality?: 'normal' | 'high'; // affects image compression
    includeGuides?: boolean;
}

/**
 * Service to generate vector-based PDFs from Design JSON.
 * Maps internal layer types to jsPDF commands.
 */
export const PDFExporter = {
    /**
     * Generates and saves a PDF file from the design.
     */
    exportToPDF: async (design: DesignJSON, options: PDFExportOptions = {}) => {
        const {
            filename = `design-${design.pattern_id.slice(0, 8)}`,
        } = options;

        // Create PDF - A4 default, but we'll change page size per view
        // Unit: px to match our canvas coordinate system 1:1 for simplicity
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'px',
            format: 'a4',
            compress: true,
        });

        // Remove the default initial page
        doc.deletePage(1);

        // Process each view as a separate page
        for (const viewData of design.views) {
            await renderViewToPage(doc, viewData.view as ViewType, viewData.layers || []);
        }

        doc.save(`${filename}.pdf`);
    },
};

/**
 * Renders a single view (Front/Back/etc) into a new PDF page.
 */
async function renderViewToPage(
    doc: jsPDF,
    viewType: ViewType,
    layers: DesignLayer[]
) {
    // 1. Get view dimensions from mock data (or pattern config)
    const viewConfig = MOCK_PATTERN_VIEWS.find((v) => v.view_type === viewType);
    const width = viewConfig?.width ?? 600;
    const height = viewConfig?.height ?? 700;

    // 2. Add new page with exact dimensions
    doc.addPage([width, height], width > height ? 'landscape' : 'portrait');

    // 3. Render Background (Raster for now, as it's complex SVG)
    // In a real app, we'd convert SVG to PDF vectors, but for MVP we'll use the raster image
    // if available, or just skip it if we want "pure" vectors. User asked for "Prefer vector",
    // but background is essential context.
    if (viewConfig?.background_svg) {
        // We can't easily parse complex SVG to jsPDF commands in MVP without 'svg2pdf.js'.
        // For now, we rasterize the SVG to a canvas then add it.
        // However, since we track layers, let's focus on the *content* layers being vector.
        // The background is often an image anyway.

        // Quick hack for MVP: load the SVG data URI as an image
        // Note: addImage supports Data URI
        try {
            const svgUrl = `data:image/svg+xml;base64,${btoa(viewConfig.background_svg)}`;
            await addImageToDoc(doc, svgUrl, 0, 0, width, height);
        } catch (e) {
            console.warn('Failed to render background SVG', e);
        }
    }

    // 4. Sort layers by zIndex
    const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);

    // 5. Render each layer
    for (const layer of sortedLayers) {
        if (layer.hidden) continue;
        await renderLayer(doc, layer);
    }
}

/**
 * Maps a single DesignLayer to jsPDF commands.
 */
async function renderLayer(doc: jsPDF, layer: DesignLayer) {
    const { type, style, transform, content, asset_ref } = layer;
    // Transforms
    const { x, y, scaleX, scaleY, rotation } = transform;

    // Apply opacity? jsPDF handling of opacity is tricky, often requires GState.
    // We'll skip complex opacity for MVP vector components unless supported by setTextColor.

    // Save graphics state
    // doc.saveGraphicsState(); // jsPDF 'advanced' API, might need polyfill or distinct verification

    switch (type) {
        case 'text':
        case 'name':
        case 'number': {
            const fontSize = (style.fontSize ?? 28) * Math.abs(scaleY); // simple scale approx
            const color = hexToRgb(style.fill ?? '#000000');

            doc.setFontSize(fontSize);
            doc.setTextColor(color.r, color.g, color.b);

            // Font selection - default to helvetica/bold if needed
            const isBold = style.fontWeight === '700' || style.fontWeight === '900' || type === 'number';
            doc.setFont('helvetica', isBold ? 'bold' : 'normal');

            // Rotation
            if (rotation !== 0) {
                doc.text(content, x, y, { angle: rotation, align: 'center', baseline: 'middle' });
            } else {
                doc.text(content, x, y, { align: 'center', baseline: 'middle' });
            }
            break;
        }

        case 'line': {
            const strokeColor = hexToRgb(style.stroke ?? '#000000');
            doc.setDrawColor(strokeColor.r, strokeColor.g, strokeColor.b);
            doc.setLineWidth((style.strokeWidth ?? 4) * Math.abs(scaleY));

            // Horizontal line of length 200 (base) * scaleX
            const len = 200 * scaleX;
            // Calculate end point with rotation
            const rad = (rotation * Math.PI) / 180;
            const x1 = x - (len / 2) * Math.cos(rad);
            const y1 = y - (len / 2) * Math.sin(rad);
            const x2 = x + (len / 2) * Math.cos(rad);
            const y2 = y + (len / 2) * Math.sin(rad);

            doc.line(x1, y1, x2, y2);
            break;
        }

        case 'logo': {
            if (asset_ref) {
                // In a real app we'd look up the asset URL by ID.
                // For MVP, we likely stored the URL in a separate store or need to be passed it.
                // `DesignLayer` doesn't strictly have the URL, just the ref.
                // We might need to fetch it or rely on layer having `image_url` if we mutated types.
                // Let's assume content acts as URL for generic images or fallback.
                // If content is empty, we might fail.

                // Actually, DesignLayer in `design-json.ts` has `asset_ref`. 
                // We'll trust `content` has the URL or proxy it.
                // In `EditorLayer` we utilize `image_url`. 
                // Let's create a Helper or just define it in `EditorStore` logic passing full objects.

                // Note: loading images is async
                // doc.addImage(imgData, 'PNG', x, y, w, h);
            }
            break;
        }
    }

    // Restore state
    // doc.restoreGraphicsState();
}

/**
 * Helper to add image to doc via Promise
 */
function addImageToDoc(doc: jsPDF, url: string, x: number, y: number, w: number, h: number) {
    return new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
            // Create a canvas to draw the image to get data URL if needed, 
            // or pass img element directly if jsPDF supports it (it does in newer versions)
            try {
                doc.addImage(img, 'PNG', x, y, w, h);
            } catch (err) {
                console.warn('Error adding image to PDF', err);
            }
            resolve();
        };
        img.onerror = () => resolve(); // Don't block export on missing image
        img.src = url;
    });
}

/** Hex to RGB helper */
function hexToRgb(hex: string) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}
