/**
 * Editor Canvas — the main Konva Stage with zone rendering and element manipulation.
 */

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { Stage, Layer, Rect, Text, Line, Path, Image as KonvaImage, Group, Transformer } from 'react-konva';
import type Konva from 'konva';
import { useEditorStore, useSortedLayers } from '../../stores/editorStore';
import { ZONE_COLORS, ZONE_BORDER_COLORS } from '../../lib/constants';
import { MOCK_PATTERN_VIEWS } from '../../lib/mockData';
import type { EditorLayer } from '../../types';

interface EditorCanvasProps {
    stageRef: React.RefObject<Konva.Stage | null>;
    width: number;
    height: number;
}

/** Loads an image from URL and returns an HTMLImageElement */
function useLoadImage(url: string | undefined): HTMLImageElement | null {
    const [image, setImage] = useState<HTMLImageElement | null>(null);

    useEffect(() => {
        if (!url) { setImage(null); return; }
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => setImage(img);
        img.onerror = () => setImage(null);
        img.src = url;
    }, [url]);

    return image;
}

/** Renders a single canvas element by type */
function CanvasElement({
    layer,
    isSelected,
    onSelect,
    onTransformEnd,
    onDragEnd,
}: {
    layer: EditorLayer;
    isSelected: boolean;
    onSelect: () => void;
    onTransformEnd: (attrs: Partial<EditorLayer['transform']>) => void;
    onDragEnd: (x: number, y: number) => void;
}) {
    const shapeRef = useRef<Konva.Node>(null);
    const transformerRef = useRef<Konva.Transformer>(null);
    const image = useLoadImage(layer.type === 'logo' ? layer.image_url : undefined);

    // Attach transformer when selected
    useEffect(() => {
        if (isSelected && transformerRef.current && shapeRef.current) {
            transformerRef.current.nodes([shapeRef.current]);
            transformerRef.current.getLayer()?.batchDraw();
        }
    }, [isSelected]);

    if (layer.hidden) return null;

    const commonProps = {
        ref: shapeRef as React.RefObject<any>,
        x: layer.transform.x,
        y: layer.transform.y,
        scaleX: layer.transform.scaleX,
        scaleY: layer.transform.scaleY,
        rotation: layer.transform.rotation,
        opacity: layer.style.opacity,
        draggable: !layer.locked,
        onClick: onSelect,
        onTap: onSelect,
        onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => {
            onDragEnd(e.target.x(), e.target.y());
        },
        onTransformEnd: () => {
            const node = shapeRef.current;
            if (!node) return;
            onTransformEnd({
                x: node.x(),
                y: node.y(),
                scaleX: node.scaleX(),
                scaleY: node.scaleY(),
                rotation: node.rotation(),
            });
        },
    };

    const renderShape = () => {
        switch (layer.type) {
            case 'logo':
                if (!image) {
                    return (
                        <Rect
                            {...commonProps}
                            width={80}
                            height={80}
                            offsetX={40}
                            offsetY={40}
                            fill="#334155"
                            stroke="#475569"
                            strokeWidth={1}
                            cornerRadius={8}
                        />
                    );
                }
                return (
                    <KonvaImage
                        {...commonProps}
                        image={image}
                        width={image.width > 120 ? 120 : image.width}
                        height={image.height > 120 ? 120 : image.height}
                        offsetX={(image.width > 120 ? 120 : image.width) / 2}
                        offsetY={(image.height > 120 ? 120 : image.height) / 2}
                    />
                );

            case 'text':
            case 'name':
                return (
                    <Text
                        {...commonProps}
                        text={layer.content}
                        fill={layer.style.fill ?? '#ffffff'}
                        fontFamily={layer.style.fontFamily ?? 'Inter'}
                        fontSize={layer.style.fontSize ?? 28}
                        fontStyle={layer.style.fontWeight === '700' || layer.style.fontWeight === '900' ? 'bold' : 'normal'}
                        align="center"
                        offsetX={0}
                        offsetY={0}
                    />
                );

            case 'number':
                return (
                    <Text
                        {...commonProps}
                        text={layer.content}
                        fill={layer.style.fill ?? '#ffffff'}
                        fontFamily={layer.style.fontFamily ?? 'Inter'}
                        fontSize={layer.style.fontSize ?? 72}
                        fontStyle="bold"
                        align="center"
                        offsetX={0}
                        offsetY={0}
                    />
                );

            case 'path':
                return (
                    <Path
                        {...commonProps}
                        data={layer.pathData || ''}
                        fill={layer.style.fill}
                        stroke={layer.style.stroke}
                        strokeWidth={layer.style.strokeWidth}
                        lineCap="round"
                        lineJoin="round"
                    />
                );

            case 'line':
                return (
                    <Line
                        {...commonProps}
                        points={[0, 0, 200, 0]}
                        stroke={layer.style.stroke ?? '#6366f1'}
                        strokeWidth={layer.style.strokeWidth ?? 4}
                        lineCap="round"
                    />
                );

            default:
                return null;
        }
    };

    return (
        <>
            {renderShape()}
            {isSelected && !layer.locked && (
                <Transformer
                    ref={transformerRef as React.RefObject<any>}
                    rotateEnabled={true}
                    enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right', 'middle-left', 'middle-right']}
                    boundBoxFunc={(oldBox, newBox) => {
                        // Limit minimum size
                        if (newBox.width < 20 || newBox.height < 20) return oldBox;
                        return newBox;
                    }}
                    borderStroke="#6366f1"
                    borderStrokeWidth={1.5}
                    anchorStroke="#6366f1"
                    anchorFill="#ffffff"
                    anchorSize={8}
                    anchorCornerRadius={2}
                />
            )}
        </>
    );
}

export function EditorCanvas({ stageRef, width, height }: EditorCanvasProps) {
    const {
        zones,
        selectedLayerId,
        selectLayer,
        updateLayer,
        pushHistory,
    } = useEditorStore();

    const sortedLayers = useSortedLayers();
    const currentView = useEditorStore((s) => s.currentView);

    const currentViewData = MOCK_PATTERN_VIEWS.find((v) => v.view_type === currentView);

    const handleStageClick = useCallback(
        (e: any) => {
            // Deselect when clicking on empty area
            if (e.target === e.target.getStage()) {
                selectLayer(null);
            }
        },
        [selectLayer]
    );

    const handleTransformEnd = useCallback(
        (layerId: string, attrs: Partial<EditorLayer['transform']>) => {
            updateLayer(layerId, { transform: { ...attrs } as EditorLayer['transform'] });
            pushHistory();
        },
        [updateLayer, pushHistory]
    );

    const handleDragEnd = useCallback(
        (layerId: string, x: number, y: number) => {
            const layer = sortedLayers.find((l) => l.id === layerId);
            if (!layer) return;
            updateLayer(layerId, {
                transform: { ...layer.transform, x, y },
            });
            pushHistory();
        },
        [sortedLayers, updateLayer, pushHistory]
    );

    // Scale the stage to fit
    const viewWidth = currentViewData?.width ?? 600;
    const viewHeight = currentViewData?.height ?? 700;
    const scaleX = width / viewWidth;
    const scaleY = height / viewHeight;
    const scale = Math.min(scaleX, scaleY, 1);

    const offsetX = (width - viewWidth * scale) / 2;
    const offsetY = (height - viewHeight * scale) / 2;

    return (
        <div className="relative flex items-center justify-center bg-[#080d19] rounded-xl overflow-hidden"
            style={{ width, height }}>
            <Stage
                ref={stageRef}
                width={width}
                height={height}
                onClick={handleStageClick}
                onTap={handleStageClick}
            >
                <Layer x={offsetX} y={offsetY} scaleX={scale} scaleY={scale}>
                    {/* Zones & Layers... */}

                    {/* Zone overlays */}
                    {zones.map((zone) => {
                        const firstType = zone.allowed_types[0] ?? 'default';
                        return (
                            <Group key={zone.zone_key}>
                                <Rect
                                    x={zone.x}
                                    y={zone.y}
                                    width={zone.width}
                                    height={zone.height}
                                    fill={ZONE_COLORS[firstType] ?? ZONE_COLORS.default}
                                    stroke={ZONE_BORDER_COLORS[firstType] ?? ZONE_BORDER_COLORS.default}
                                    strokeWidth={1}
                                    dash={[4, 4]}
                                    cornerRadius={4}
                                    listening={false}
                                />
                                <Text
                                    x={zone.x + 4}
                                    y={zone.y + 4}
                                    text={zone.display_name}
                                    fill={ZONE_BORDER_COLORS[firstType] ?? ZONE_BORDER_COLORS.default}
                                    fontSize={9}
                                    fontFamily="Inter"
                                    listening={false}
                                />
                            </Group>
                        );
                    })}

                    {/* Design elements */}
                    {sortedLayers.map((layer) => (
                        <CanvasElement
                            key={layer.id}
                            layer={layer}
                            isSelected={selectedLayerId === layer.id}
                            onSelect={() => selectLayer(layer.id)}
                            onTransformEnd={(attrs) => handleTransformEnd(layer.id, attrs)}
                            onDragEnd={(x, y) => handleDragEnd(layer.id, x, y)}
                        />
                    ))}
                </Layer>
            </Stage>
        </div>
    );
}
