/**
 * Keyboard shortcuts hook for the editor.
 * Delete, Ctrl+Z (undo), Ctrl+Y (redo), Ctrl+D (duplicate)
 */

import { useEffect } from 'react';
import { useEditorStore } from '../stores/editorStore';

export function useKeyboardShortcuts() {
    const { selectedLayerId, removeLayer, duplicateLayer, undo, redo } = useEditorStore();

    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            // Ignore shortcuts when typing in input fields
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
                return;
            }

            // Delete selected element
            if ((e.key === 'Delete' || e.key === 'Backspace') && selectedLayerId) {
                e.preventDefault();
                removeLayer(selectedLayerId);
            }

            // Ctrl+Z — Undo
            if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                undo();
            }

            // Ctrl+Y or Ctrl+Shift+Z — Redo
            if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z')) {
                e.preventDefault();
                redo();
            }

            // Ctrl+D — Duplicate
            if (e.ctrlKey && e.key === 'd' && selectedLayerId) {
                e.preventDefault();
                duplicateLayer(selectedLayerId);
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedLayerId, removeLayer, duplicateLayer, undo, redo]);
}
