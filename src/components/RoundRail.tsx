import { CHAPTERS } from '../data/gutsData';

interface RoundRailProps {
  visible: boolean;
  activeChapterId: string;
  onJumpChapter: (selector: string, label: string, bpm: number) => void;
}

/**
 * Ultra-sleek floating right-edge 10-Round Telemetry Scrubber Rail (desktop xl+).
 * Keeps a razor-thin footprint in the viewport margin; labels expand strictly on hover
 * as floating badges to the left so content is NEVER overlapped.
 */
export function RoundRail({ visible, activeChapterId, onJumpChapter }: RoundRailProps) {
  return (
    <nav
      aria-label="Round chapter quick scrubber"
      className={`hidden xl:flex fixed right-3 top-1/2 -translate-y-1/2 z-30 flex-col items-end transition-opacity duration-300 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        className="px-1.5 py-2.5 border flex flex-col items-center gap-1"
        style={{
          backgroundColor: 'var(--hud-bg)',
          borderColor: 'var(--line-strong)',
        }}
      >
        {CHAPTERS.map((chapter) => {
          const isActive = chapter.id === activeChapterId;
          const shortNum = chapter.code.slice(0, 2);
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onJumpChapter(`#${chapter.id}`, chapter.label, chapter.bpm)}
              aria-current={isActive ? 'location' : undefined}
              aria-label={`Jump to ${chapter.code} ${chapter.label} (${chapter.bpm} BPM)`}
              className="group relative w-6 h-5 flex items-center justify-end bg-transparent border-0 p-0 cursor-pointer"
            >
              {/* Floating Left Tooltip — appears strictly on hover / focus-visible */}
              <span
                className="pointer-events-none absolute right-full mr-2.5 px-2.5 py-1 border font-mono-tech text-[10px] whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-[opacity,transform] duration-150"
                style={{
                  backgroundColor: 'var(--ink)',
                  borderColor: 'var(--ink)',
                  color: 'var(--bg)',
                }}
              >
                {shortNum} · {chapter.label} · {chapter.bpm} BPM
              </span>

              {/* Architectural Tick Indicator */}
              <span
                className="block h-[2px] transition-transform duration-200 origin-right"
                style={{
                  width: isActive ? '16px' : '8px',
                  backgroundColor: isActive ? 'var(--accent)' : 'var(--line-strong)',
                  transform: isActive ? 'scaleX(1)' : 'scaleX(0.9)',
                }}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
