import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Minus, Plus } from 'lucide-react';
import { CLUB_FAQS, CLUB_META } from '../data/gutsData';
import { haptics } from '../utils/haptics';

interface FaqSectionProps {
  onOpenTrial: () => void;
}

/**
 * Chapter 09B · FAQs — Real questions sourced from gutsfightclub.com & @gutsfightclub inquiries,
 * framed with concise direct answers for SEO, AEO, and GEO (matching visible FAQPage JSON-LD 1:1).
 * All answers stay in the semantic DOM via GPU-friendly CSS grid-row transitions so search & AI
 * crawlers always index every answer cleanly.
 */
export function FaqSection({ onOpenTrial }: FaqSectionProps) {
  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set([0, 4]));

  const allExpanded = openIndices.size === CLUB_FAQS.length;

  const toggleIndex = (idx: number) => {
    haptics.tick();
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const toggleAll = () => {
    haptics.tap();
    if (allExpanded) {
      setOpenIndices(new Set());
    } else {
      setOpenIndices(new Set(CLUB_FAQS.map((_, i) => i)));
    }
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-section-heading"
      className="py-20 md:py-28 hairline-b"
    >
      <div className="guts-wrap space-y-12">
        {/* Chapter Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>09B / 10</span>
              <span>FAQS · BEFORE ROUND ONE</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              {String(openIndices.size).padStart(2, '0')} / {String(CLUB_FAQS.length).padStart(2, '0')} OPEN · SAKET FLOOR
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line)' }}
          />
        </div>

        {/* Intro Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-3">
            <div className="font-mono-tech" style={{ color: 'var(--brass)' }}>
              DIRECT ANSWERS · ZERO EXCUSES
            </div>
            <h2
              id="faq-section-heading"
              data-reveal="line"
              className="font-display text-[clamp(2.4rem,4.8vw,4rem)] leading-[1.0] m-0"
            >
              Every question before you wrap your hands.
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4">
            <p
              data-reveal="line"
              className="text-[15.5px] leading-[1.6] m-0 lg:text-right max-w-[44ch]"
              style={{ color: 'var(--muted)' }}
            >
              Straight answers on beginner sparring safety, complimentary gloves, Saket Metro
              directions, women and youth batches, timings, and membership inquiries.
            </p>
            <button
              type="button"
              onClick={toggleAll}
              className="btn-ghost h-9 min-h-0 px-4 text-[11px] shrink-0"
            >
              <span>{allExpanded ? 'Collapse all' : 'Expand all'}</span>
            </button>
          </div>
        </div>

        {/* Minimalist Hairline Accordion */}
        <div
          className="border-t border-b divide-y"
          style={{ borderColor: 'var(--line-strong)' }}
        >
          {CLUB_FAQS.map((item, idx) => {
            const isOpen = openIndices.has(idx);
            const panelId = `faq-answer-${item.num}`;
            return (
              <article
                key={item.num}
                style={{ borderColor: 'var(--line)' }}
                className="transition-colors duration-150"
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    onClick={() => toggleIndex(idx)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full py-5 md:py-6 px-1 text-left bg-transparent border-0 cursor-pointer grid grid-cols-12 items-start gap-3 md:gap-6 group"
                    style={{ color: 'var(--ink)' }}
                  >
                    <div className="col-span-12 sm:col-span-3 lg:col-span-2 flex items-center gap-2.5 pt-1 font-mono-tech">
                      <span style={{ color: isOpen ? 'var(--accent-text)' : 'var(--muted)' }}>
                        {item.num}
                      </span>
                      <span style={{ color: 'var(--brass)' }}>{item.tag}</span>
                    </div>

                    <span className="col-span-10 sm:col-span-8 lg:col-span-9 font-display text-[clamp(1.35rem,2.3vw,1.95rem)] leading-[1.15] font-normal">
                      {item.question}
                    </span>

                    <span
                      className="col-span-2 sm:col-span-1 flex justify-end pt-1"
                      style={{ color: isOpen ? 'var(--accent-text)' : 'var(--muted)' }}
                      aria-hidden="true"
                    >
                      {isOpen ? <Minus size={18} strokeWidth={1.6} /> : <Plus size={18} strokeWidth={1.6} />}
                    </span>
                  </button>
                </h3>

                {/* Always present in semantic DOM for search engines & AI answer engines */}
                <div
                  id={panelId}
                  className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
                  style={{
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="overflow-hidden">
                    <div className="grid grid-cols-12 gap-3 md:gap-6 pb-6 px-1">
                      <div className="hidden sm:block sm:col-span-3 lg:col-span-2" />
                      <p
                        className="col-span-12 sm:col-span-8 lg:col-span-9 m-0 text-[15.5px] md:text-[16px] leading-[1.7] max-w-[68ch]"
                        style={{ color: 'var(--muted)' }}
                      >
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Direct Dispatch Strip */}
        <div
          className="p-6 md:p-8 border flex flex-col md:flex-row md:items-center justify-between gap-6"
          style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--surface)' }}
        >
          <div className="space-y-1.5 max-w-[54ch]">
            <div className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
              STILL DECIDING BEFORE YOUR FIRST SESSION?
            </div>
            <p className="m-0 text-[15px] leading-[1.6]" style={{ color: 'var(--muted)' }}>
              Message the Champa Gali floor desk directly on WhatsApp for batch availability and
              current membership plans, or reserve your Round One Free slot now.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={CLUB_META.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost h-11 min-h-0 px-4 text-[11px] no-underline"
            >
              <span>WhatsApp {CLUB_META.phone}</span>
              <ArrowUpRight size={14} strokeWidth={1.6} />
            </a>
            <button
              type="button"
              onClick={onOpenTrial}
              className="btn-accent h-11 min-h-0 px-5 text-[11px]"
            >
              <span>Claim Round One Free</span>
              <ArrowRight size={14} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
