"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PhotoCheckModal } from "@/features/plant-check/PhotoCheckModal";

interface PhotoScanContextValue {
  openScanModal: (triggerEl?: HTMLButtonElement | null) => void;
}

const PhotoScanContext = createContext<PhotoScanContextValue | null>(null);

/**
 * Global provider so Header, Hero, and Common Problems sections can open the plant photo scanner anywhere.
 */
export function PhotoScanProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const openScanModal = useCallback((triggerEl?: HTMLButtonElement | null) => {
    if (triggerEl) {
      triggerRef.current = triggerEl;
    }
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ openScanModal }), [openScanModal]);

  return (
    <PhotoScanContext.Provider value={value}>
      {children}
      <PhotoCheckModal
        open={open}
        onClose={() => setOpen(false)}
        returnFocusRef={triggerRef}
      />
    </PhotoScanContext.Provider>
  );
}

export function usePhotoScan(): PhotoScanContextValue {
  const ctx = useContext(PhotoScanContext);
  if (!ctx) {
    throw new Error("usePhotoScan must be used within PhotoScanProvider");
  }
  return ctx;
}
