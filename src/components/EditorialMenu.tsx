import { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CLUB_META, MENU_CHAPTERS } from '../data/gutsData';

interface EditorialMenuProps {
  open: boolean;
  istTime: string;
  onClose: () => void;
  onNavigate: (selector: string) => void;
  onOpenTrial: () => void;
}

export function EditorialMenu({
  open,
  istTime,
  onClose,
  onNavigate,
  onOpenTrial,
}: EditorialMenuProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="editorial-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation chapters"
      data-lenis-prevent
      className="fixed inset-0 z-40 pt-14 flex flex-col justify-between overflow-y-auto overscroll-contain"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      <div className="guts-wrap flex-1 flex flex-col justify-between py-10 md:py-14">
        <div className="flex items-center justify-between pb-5 hairline-b">
          <span className="inline-flex items-center gap-2.5 font-mono-tech" style={{ color: 'var(--muted)' }}>
            <img
              src="/images/guts-logo.webp"
              alt="Guts Fight Club logo"
              width={24}
              height={24}
              className="w-6 h-6 rounded-full object-cover shrink-0"
            />
            <span>INDEX.TXT · GUTS FIGHT CLUB</span>
          </span>
          <span className="font-mono-tech" style={{ color: 'var(--muted)' }}>
            {CLUB_META.coordinates}
          </span>
        </div>

        {/* Numbered Chapters */}
        <div className="my-8 md:my-10 divide-y" style={{ borderColor: 'var(--line)' }}>
          {MENU_CHAPTERS.map((chapter) => {
            const isTrial = chapter.href === '#trial';
            return (
              <button
                key={chapter.num}
                type="button"
                onClick={() => {
                  onClose();
                  if (isTrial) {
                    onOpenTrial();
                  } else {
                    onNavigate(chapter.href);
                  }
                }}
                className="w-full py-5 md:py-7 flex items-baseline justify-between gap-4 text-left bg-transparent border-0 cursor-pointer group transition-transform duration-200"
                style={{ color: 'var(--ink)' }}
              >
                <div className="flex items-baseline gap-4 md:gap-8">
                  <span className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
                    {chapter.num}
                  </span>
                  <span className="font-display text-[clamp(2.2rem,5.4vw,4.6rem)] leading-[0.98] transition-transform duration-200 group-hover:translate-x-2">
                    {chapter.label}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                    {chapter.bpm}
                  </span>
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.5}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Metadata & Direct CTA */}
        <div className="pt-6 hairline-t grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-5 space-y-1.5">
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              SAKET FLOOR · NEW DELHI
            </div>
            <p className="text-[15px] m-0">{CLUB_META.addressFull}</p>
            <p className="font-mono-tech m-0" style={{ color: 'var(--muted)' }}>
              {CLUB_META.hours} · LOCAL {istTime} IST
            </p>
          </div>
          <div className="md:col-span-4 space-y-1.5">
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              CO-FOUNDERS &amp; HEAD COACH
            </div>
            <p className="text-[15px] m-0">
              Harsh Kaushik (Head Coach) · Chanderbhan Singh
            </p>
            <p className="font-mono-tech m-0" style={{ color: 'var(--muted)' }}>
              {CLUB_META.phone} · {CLUB_META.instagram}
            </p>
          </div>
          <div className="md:col-span-3 flex md:justify-end">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTrial();
              }}
              className="btn-accent w-full md:w-auto"
            >
              Book a trial round →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

