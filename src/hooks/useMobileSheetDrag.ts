import { useRef } from 'react';
import { haptics } from '../utils/haptics';

interface MobileSheetDragOptions {
  panelRef: React.RefObject<HTMLElement | null>;
  scrimRef: React.RefObject<HTMLElement | null>;
  onDismiss: () => void;
}

/**
 * 1:1 vertical drag-to-dismiss gesture for mobile bottom sheets (< 768px).
 * Zero React setState during drag: writes --sheet-drag-y and scrim opacity directly on DOM refs,
 * rubber-bands upward drags, and dismisses on either distance (> 110px) or flick velocity (> 0.55 px/ms).
 */
export function useMobileSheetDrag({ panelRef, scrimRef, onDismiss }: MobileSheetDragOptions) {
  const dragRef = useRef({
    active: false,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    velocityY: 0,
    currentY: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (window.innerWidth >= 768) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const panel = panelRef.current;
    if (!panel) return;

    dragRef.current = {
      active: true,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      velocityY: 0,
      currentY: 0,
    };
    panel.dataset.dragging = 'true';
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const panel = panelRef.current;
    if (!panel) return;

    const now = performance.now();
    const dt = Math.max(4, now - d.lastTime);
    d.velocityY = (e.clientY - d.lastY) / dt;
    d.lastY = e.clientY;
    d.lastTime = now;

    const rawDy = e.clientY - d.startY;
    // Rubber-band upward pull; 1:1 direct tracking downward
    const dy = rawDy < 0 ? rawDy * 0.16 : rawDy;
    d.currentY = dy;
    panel.style.setProperty('--sheet-drag-y', `${dy.toFixed(1)}px`);

    if (scrimRef.current && dy >= 0) {
      const h = Math.max(260, panel.offsetHeight);
      const opacity = Math.max(0.15, 1 - dy / h);
      scrimRef.current.style.opacity = opacity.toFixed(3);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;

    const panel = panelRef.current;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!panel) return;

    delete panel.dataset.dragging;
    panel.style.removeProperty('--sheet-drag-y');
    if (scrimRef.current) {
      scrimRef.current.style.removeProperty('opacity');
    }

    if (d.currentY > 110 || d.velocityY > 0.55) {
      haptics.tap();
      onDismiss();
    }
  };

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: finishDrag,
    onPointerCancel: finishDrag,
  };
}
