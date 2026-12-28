import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";

const overlayStack: symbol[] = [];

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia(query);
    setMatches(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

export interface UseAnimatedOverlayOptions {
  open: boolean;
  onClose: () => void;
  exitMs: number;
  dismissible?: boolean;
  restoreFocus?: boolean;
  focusRef?: RefObject<HTMLElement | null>;
}

export function useAnimatedOverlay({
  open,
  onClose,
  exitMs,
  dismissible = true,
  restoreFocus = true,
  focusRef,
}: UseAnimatedOverlayOptions) {
  const [mounted, setMounted] = useState(open);
  const idRef = useRef<symbol | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  if (open && !mounted) {
    setMounted(true);
  }

  const closing = !open && mounted;
  const state: "open" | "closed" = open ? "open" : "closed";

  // Keep mounted through exit animation
  useEffect(() => {
    if (open || !mounted) return;
    const timer = window.setTimeout(() => setMounted(false), exitMs);
    return () => window.clearTimeout(timer);
  }, [open, mounted, exitMs]);

  // Focus entry & restoration
  useEffect(() => {
    if (!open || !mounted) return;
    if (restoreFocus && typeof document !== "undefined") {
      const active = document.activeElement;
      if (active instanceof HTMLElement) prevFocusRef.current = active;
    }
    const el = focusRef?.current;
    if (el) {
      el.focus({ preventScroll: true });
    }
    return () => {
      if (restoreFocus && prevFocusRef.current?.isConnected) {
        prevFocusRef.current.focus({ preventScroll: true });
        prevFocusRef.current = null;
      }
    };
  }, [open, mounted, restoreFocus, focusRef]);

  // Top-most Escape dismissal
  useEffect(() => {
    if (!open) return;
    const token = Symbol("forma-overlay");
    idRef.current = token;
    overlayStack.push(token);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !dismissible) return;
      if (overlayStack[overlayStack.length - 1] !== token) return;
      e.preventDefault();
      e.stopPropagation();
      onCloseRef.current();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const idx = overlayStack.lastIndexOf(token);
      if (idx !== -1) overlayStack.splice(idx, 1);
    };
  }, [open, dismissible]);

  return { mounted, closing, state };
}

export function useBottomSheetDrag(enabled: boolean, onClose: () => void) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startYRef = useRef(0);
  const startTimeRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setDragY(0);
      setDragging(false);
    }
  }, [enabled]);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (!enabled) return;
    pointerIdRef.current = e.pointerId;
    startYRef.current = e.clientY;
    startTimeRef.current = performance.now();
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!dragging || pointerIdRef.current !== e.pointerId) return;
    const delta = Math.max(0, e.clientY - startYRef.current);
    setDragY(delta);
  };

  const finishDrag = (e: PointerEvent<HTMLElement>) => {
    if (!dragging || pointerIdRef.current !== e.pointerId) return;
    const delta = Math.max(0, e.clientY - startYRef.current);
    const elapsed = Math.max(1, performance.now() - startTimeRef.current);
    const velocity = delta / elapsed;
    pointerIdRef.current = null;
    setDragging(false);
    if (delta > 84 || velocity > 0.55) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  return {
    dragY,
    dragging,
    handleProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
    },
  };
}
