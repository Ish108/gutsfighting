import { useEffect, useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';
import { CHAPTERS } from '../data/gutsData';
import { haptics } from '../utils/haptics';

interface MobileThumbDockProps {
  visible: boolean;
  hiddenByOverlay: boolean;
  activeChapterId: string;
  onOpenMenu: () => void;
  onOpenTrial: () => void;
}

/**
 * Mobile-only (< 1024px) thumb-zone bottom bar showing the active chapter round
 * and an instant 'Round One Free' CTA. Automatically hides when the Hero is visible,
 * when any sheet/menu is open, or when an input keyboard is active.
 */
export function MobileThumbDock({
  visible,
  hiddenByOverlay,
  activeChapterId,
  onOpenMenu,
  onOpenTrial,
}: MobileThumbDockProps) {
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        setKeyboardOpen(true);
      }
    };
    const onFocusOut = () => setKeyboardOpen(false);

    window.addEventListener('focusin', onFocusIn);
    window.addEventListener('focusout', onFocusOut);
    return () => {
      window.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  const currentChapter = CHAPTERS.find((ch) => ch.id === activeChapterId) ?? CHAPTERS[1];
  const shown = visible && !hiddenByOverlay && !keyboardOpen;

  return (
    <div
      aria-hidden={!shown}
      className={`lg:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-safe pointer-events-none transition-transform duration-300 ease-out ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0'
      }`}
    >
      <div
        className="pointer-events-auto mx-auto max-w-[480px] border p-1.5 flex items-center justify-between gap-2 shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
        style={{
          backgroundColor: 'rgba(14, 13, 12, 0.94)',
          borderColor: 'var(--line-strong)',
        }}
      >
        <button
          type="button"
          tabIndex={shown ? 0 : -1}
          onClick={() => {
            haptics.tick();
            onOpenMenu();
          }}
          aria-label="Open chapter index menu"
          className="mobile-press flex-1 min-w-0 h-11 px-3 border bg-transparent flex items-center gap-2.5 text-left cursor-pointer"
          style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
        >
          <Layers size={14} style={{ color: 'var(--brass)' }} className="shrink-0" />
          <div className="min-w-0 leading-tight">
            <div className="font-mono-tech text-[9.5px]" style={{ color: 'var(--accent-text)' }}>
              {currentChapter.code}
            </div>
            <div className="font-mono-tech text-[10.5px] truncate" style={{ color: 'var(--ink)' }}>
              {currentChapter.label}
            </div>
          </div>
        </button>

        <button
          type="button"
          tabIndex={shown ? 0 : -1}
          onClick={() => {
            haptics.tap();
            onOpenTrial();
          }}
          className="mobile-press h-11 px-4 border inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--accent)',
            borderColor: 'var(--accent)',
            color: '#F4F1EA',
          }}
        >
          <span>ROUND ONE FREE</span>
          <ArrowUpRight size={13} strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
