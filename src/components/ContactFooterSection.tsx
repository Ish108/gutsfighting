import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CLUB_META } from '../data/gutsData';

interface ContactFooterSectionProps {
  istTime: string;
  onOpenTrial: () => void;
  onNavigate: (selector: string) => void;
}

export function ContactFooterSection({
  istTime,
  onOpenTrial,
  onNavigate,
}: ContactFooterSectionProps) {
  return (
    <footer id="contact" className="pt-20 md:pt-28 pb-24 lg:pb-10">
      <div className="guts-wrap space-y-16">
        {/* Chapter Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>10 / 10</span>
              <span>CONTACT &amp; TRIAL ROUND</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--brass)' }}>
              00:00 · BELL RUNG
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line)' }}
          />
        </div>

        {/* Main Closing Statement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end pb-14 hairline-b">
          <div className="lg:col-span-8 space-y-5">
            <h2
              data-reveal="line"
              className="font-display text-[clamp(2.8rem,6.5vw,5.4rem)] leading-[0.96] m-0"
            >
              Start with one honest round.
            </h2>
            <p
              data-reveal="line"
              className="text-[16.5px] md:text-[18px] leading-[1.6] max-w-[52ch] m-0"
              style={{ color: 'var(--muted)' }}
            >
              Tell us your starting level and discipline—Boxing, MMA, Muay Thai, or 1-on-1 coaching.
              Visit Sultan Sadan, 276 Westend Marg in Champa Gali, Saket (4 minutes from Saket
              Metro) for a free coached trial round with gloves provided.
            </p>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <button
              type="button"
              onClick={onOpenTrial}
              data-magnetic="0.24"
              data-cursor="BOOK TRIAL"
              className="btn-accent w-full sm:w-auto px-7 min-h-[52px]"
            >
              <span>Book a trial session</span>
              <ArrowRight size={15} strokeWidth={1.6} />
            </button>
          </div>
        </div>

        {/* Architectural Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            <div className="flex items-center gap-3">
              <img
                src="/images/guts-wordmark.webp"
                alt="GUTS Fight Club"
                width={88}
                height={32}
                loading="lazy"
                className="h-7 w-auto object-contain shrink-0"
              />
              <div className="font-mono text-[11px] font-medium tracking-[0.16em] uppercase" style={{ color: 'var(--muted)' }}>
                FIGHT CLUB · BOXING &amp; MMA
              </div>
            </div>
            <a
              href={CLUB_META.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-[14.5px] m-0 no-underline hover:underline"
              style={{ color: 'var(--muted)' }}
            >
              {CLUB_META.addressFull}
            </a>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              {CLUB_META.coordinates}
            </div>
          </div>

          <div className="lg:col-span-3 space-y-2">
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              FLOOR HOURS
            </div>
            <div className="text-[14.5px]">Mon – Sat · 06:30 – 21:30</div>
            <div className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
              SAKET LOCAL · {istTime} IST
            </div>
          </div>

          <div className="lg:col-span-3 space-y-2">
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              NAVIGATION
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[14.5px]">
              {[
                { label: 'Disciplines', href: '#disciplines' },
                { label: 'Method', href: '#method' },
                { label: 'Location', href: '#location-map' },
                { label: 'Schedule', href: '#schedule' },
                { label: 'Founders & Coaches', href: '#founder' },
                { label: 'FAQs', href: '#faq' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href);
                  }}
                  className="no-underline hover:underline"
                  style={{ color: 'var(--ink)' }}
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/about"
                className="no-underline hover:underline"
                style={{ color: 'var(--muted)' }}
              >
                About &amp; FAQ
              </a>
              <a
                href="/contact"
                className="no-underline hover:underline"
                style={{ color: 'var(--muted)' }}
              >
                Contact
              </a>
              <a
                href="/privacy"
                className="no-underline hover:underline"
                style={{ color: 'var(--muted)' }}
              >
                Privacy
              </a>
            </div>
            <div className="pt-2 flex flex-wrap gap-x-4 gap-y-2 font-mono-tech" style={{ color: 'var(--muted)' }}>
              <a href="/boxing-saket" className="inline-flex items-center min-h-[28px] no-underline hover:underline" style={{ color: 'var(--muted)' }}>
                Boxing Saket
              </a>
              <a href="/mma-saket" className="inline-flex items-center min-h-[28px] no-underline hover:underline" style={{ color: 'var(--muted)' }}>
                MMA Saket
              </a>
              <a href="/muay-thai-saket" className="inline-flex items-center min-h-[28px] no-underline hover:underline" style={{ color: 'var(--muted)' }}>
                Muay Thai Saket
              </a>
              <a href="/personal-boxing-coach-saket" className="inline-flex items-center min-h-[28px] no-underline hover:underline" style={{ color: 'var(--muted)' }}>
                1-on-1 Coach
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-2 lg:text-right">
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              DISPATCH
            </div>
            <div className="flex flex-col lg:items-end gap-1">
              <a
                href={CLUB_META.phoneHref}
                className="text-[14.5px] no-underline hover:underline"
                style={{ color: 'var(--ink)' }}
              >
                {CLUB_META.phone}
              </a>
              <a
                href={CLUB_META.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[14.5px] no-underline hover:underline"
                style={{ color: 'var(--muted)' }}
              >
                <span>{CLUB_META.instagram}</span>
                <ArrowUpRight size={14} strokeWidth={1.6} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div
          className="pt-6 hairline-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono-tech"
          style={{ color: 'var(--muted)' }}
        >
          <span>{CLUB_META.copyright}</span>
          <span>CO-FOUNDED BY HEAD COACH HARSH KAUSHIK &amp; CHANDERBHAN SINGH</span>
        </div>
      </div>
    </footer>
  );
}

