import { AsciiXrayFrame } from './AsciiXrayFrame';

export function ManifestoSection() {
  return (
    <section id="manifesto" className="py-20 md:py-28 hairline-b">
      <div className="guts-wrap space-y-12 md:space-y-16">
        {/* Chapter Header Bar */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>01 / 10</span>
              <span>MANIFESTO</span>
            </div>
            <div className="flex items-center gap-4 font-mono-tech" style={{ color: 'var(--muted)' }}>
              <span>MANIFESTO.TXT</span>
              <span>64 → 88 BPM</span>
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line)' }}
          />
        </div>

        {/* Asymmetric 12-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Manifesto Statement & Philosophy */}
          <div className="lg:col-span-5 space-y-7">
            <h2
              data-reveal="line"
              className="font-display text-[clamp(2.3rem,4.4vw,3.7rem)] leading-[1.03] m-0"
            >
              We don&rsquo;t train for aesthetics. We train for the moment the bell rings.
            </h2>

            <div
              data-reveal="line"
              className="space-y-4 text-[16px] md:text-[17px] leading-[1.68]"
              style={{ color: 'var(--muted)' }}
            >
              <p className="m-0">
                Co-founded by Head Coach and undefeated IBC pro boxer{' '}
                <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>
                  Harsh Vardhan Kaushik (5-0-0)
                </strong>{' '}
                and{' '}
                <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>
                  Chanderbhan Singh Kanwar
                </strong>
                , Guts Boxing &amp; MMA is a dedicated combat sports house at Sultan Sadan, 276
                Westend Marg in Champa Gali, Saket, New Delhi.
              </p>
              <p className="m-0">
                Built around a 16 ft competition boxing ring and 12 heavy leather bags—with zero
                treadmills and zero cardio-boxing gimmicks—we coach complete beginners, youth, and
                active fighters in Pure Boxing, MMA, Muay Thai, Kickboxing, and Wrestling. Your
                first class is free, with gloves and 180-inch cotton wraps ready on the floor.
              </p>
            </div>

            <div
              data-reveal="stagger-group"
              className="pt-5 hairline-t grid grid-cols-2 gap-4"
            >
              <div data-reveal="stagger-item">
                <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                  LINEAGE
                </div>
                <div className="text-[14.5px] mt-1">1970s Boxing Purism + Modern MMA</div>
              </div>
              <div data-reveal="stagger-item">
                <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                  HOUSE RULE 01
                </div>
                <div className="text-[14.5px] mt-1">Leave ego at the door. Earn every round.</div>
              </div>
            </div>
          </div>

          {/* Right Staggered Archival Image Frames with Opposing Scrubbed Parallax + ASCII X-Ray Lens */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <div
              data-scrub-y="22"
              data-velocity-skew
              className="sm:col-span-7 space-y-2.5 will-change-transform"
            >
              <div
                className="flex items-center justify-between font-mono-tech"
                style={{ color: 'var(--muted)' }}
              >
                <span>SAKET_FLOOR.JPG · HOVER FOR X-RAY</span>
                <span>06:40 IST</span>
              </div>
              <div
                data-reveal="curtain"
                className="overflow-hidden border photo-frame-zoom"
                style={{ borderColor: 'var(--line)', backgroundColor: 'var(--surface)' }}
              >
                <AsciiXrayFrame
                  stamp="SAKET_FLOOR.ASC"
                  readout="088 BPM · RING CANVAS"
                  cursorLabel="ASCII X-RAY"
                >
                  <img
                    src="/images/manifesto-pic-1.webp"
                    alt="Two boxers in blue and black headgear trading technical sparring rounds inside the 16 ft ring beneath the overhead circular light at Guts Fight Club Saket"
                    width={900}
                    height={675}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover block"
                  />
                </AsciiXrayFrame>
              </div>
            </div>

            <div
              data-scrub-y="-22"
              data-velocity-skew
              className="sm:col-span-5 sm:mt-16 space-y-2.5 will-change-transform"
            >
              <div
                className="flex items-center justify-between font-mono-tech"
                style={{ color: 'var(--muted)' }}
              >
                <span>TAPED_HANDS.JPG</span>
                <span>180&quot; COTTON</span>
              </div>
              <div
                data-reveal="curtain"
                className="overflow-hidden border photo-frame-zoom"
                style={{ borderColor: 'var(--line)', backgroundColor: 'var(--surface)' }}
              >
                <AsciiXrayFrame
                  stamp="TAPED_HANDS.ASC"
                  readout='180" COTTON · CHALK'
                  cursorLabel="ASCII X-RAY"
                >
                  <img
                    src="/images/manifesto-pic-2.webp"
                    alt="Close-up of red Guts Fight Club leather boxing gloves squared off against blue sparring gloves across the black-and-white ring ropes in Saket"
                    width={720}
                    height={900}
                    loading="lazy"
                    className="w-full aspect-[4/5] object-cover object-[22%_center] block"
                  />
                </AsciiXrayFrame>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
