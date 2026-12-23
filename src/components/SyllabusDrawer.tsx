import { useEffect, useRef } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { DisciplineProgram } from '../data/gutsData';
import { useMobileSheetDrag } from '../hooks/useMobileSheetDrag';

interface SyllabusDrawerProps {
  discipline: DisciplineProgram | null;
  onClose: () => void;
  onBookDiscipline: (disciplineName: string) => void;
}

export function SyllabusDrawer({
  discipline,
  onClose,
  onBookDiscipline,
}: SyllabusDrawerProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const scrimRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!discipline) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [discipline, onClose]);

  const sheetDrag = useMobileSheetDrag({
    panelRef,
    scrimRef,
    onDismiss: onClose,
  });

  const open = Boolean(discipline);

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      <div
        ref={scrimRef}
        onClick={onClose}
        className="scrim-fade fixed inset-0"
        style={{
          backgroundColor: 'var(--scrim)',
          opacity: open ? 1 : 0,
        }}
      />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={discipline ? `${discipline.name} syllabus` : 'Program syllabus'}
        data-lenis-prevent
        data-open={open}
        className="drawer-panel drawer-panel-sheet fixed top-0 right-0 bottom-0 h-[100dvh] w-full max-w-[560px] flex flex-col border-l overflow-hidden pb-safe"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--line-strong)',
        }}
      >
        {/* Mobile Swipe-Down Handle */}
        <div
          {...sheetDrag}
          className="md:hidden pt-2.5 pb-1 flex justify-center touch-none cursor-grab active:cursor-grabbing shrink-0"
          aria-hidden="true"
        >
          <span
            className="block w-11 h-1 rounded-full"
            style={{ backgroundColor: 'var(--line-strong)' }}
          />
        </div>

        {discipline && (
          <>
            <div
              {...sheetDrag}
              className="px-6 py-3.5 md:py-4 flex items-center justify-between hairline-b shrink-0 touch-none md:touch-auto"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
                  SYLLABUS {discipline.index}
                </span>
                <span className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                  {discipline.stamp}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close syllabus"
                className="w-9 h-9 inline-flex items-center justify-center border cursor-pointer bg-transparent"
                style={{ borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
              >
                <X size={16} strokeWidth={1.6} />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="p-6 md:p-8 flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-7"
            >
              <div className="overflow-hidden border" style={{ borderColor: 'var(--line)' }}>
                <img
                  src={discipline.src}
                  alt={discipline.alt}
                  width={960}
                  height={600}
                  className="w-full aspect-[16/10] object-cover block"
                />
              </div>

              <div className="space-y-2">
                <div className="font-mono-tech" style={{ color: 'var(--brass)' }}>
                  {discipline.roundFormat}
                </div>
                <h2 className="font-display text-[clamp(2rem,4vw,2.9rem)] leading-[1.03] m-0">
                  {discipline.name}{' '}
                  <span style={{ color: 'var(--muted)' }}>({discipline.subtitle})</span>
                </h2>
                <p className="text-[15.5px] leading-[1.65] m-0 pt-2" style={{ color: 'var(--muted)' }}>
                  {discipline.coachNote}
                </p>
              </div>

              {/* Session Structure */}
              <div className="space-y-3 pt-5 hairline-t">
                <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                  SESSION STRUCTURE
                </div>
                <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
                  {discipline.curriculum.map((block) => (
                    <div key={block.phase} className="py-3 grid grid-cols-12 gap-3">
                      <span
                        className="col-span-4 font-mono-tech"
                        style={{ color: 'var(--accent-text)' }}
                      >
                        {block.phase}
                      </span>
                      <span className="col-span-8 text-[14.5px] leading-[1.5]">
                        {block.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Required Gear + Floor Times */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 hairline-t">
                <div className="space-y-2">
                  <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                    EQUIPMENT STANDARD
                  </div>
                  <ul className="m-0 pl-4 space-y-1.5 text-[14px]">
                    {discipline.equipment.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                    SAKET FLOOR SLOTS
                  </div>
                  <ul className="m-0 list-none p-0 space-y-1.5 font-mono-tech">
                    {discipline.scheduleSlots.map((slot) => (
                      <li key={slot}>{slot}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-6 hairline-t flex items-center justify-between gap-3 shrink-0">
              <span className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                INTRO WRAPS PROVIDED
              </span>
              <button
                type="button"
                onClick={() => {
                  const target =
                    discipline.id === 'conditioning'
                      ? '1-on-1 Coaching'
                      : discipline.id === 'muay-thai'
                        ? 'Muay Thai'
                        : discipline.id === 'mma'
                          ? 'MMA'
                          : 'Boxing';
                  onClose();
                  onBookDiscipline(target);
                }}
                className="btn-accent"
              >
                <span>Book trial round</span>
                <ArrowRight size={14} strokeWidth={1.6} />
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

