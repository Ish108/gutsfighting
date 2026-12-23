import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import {
  CLUB_META,
  EXPERIENCE_LEVELS,
  TRIAL_BATCHES,
  TRIAL_DISCIPLINES,
} from '../data/gutsData';
import { gymAudioEngine } from '../utils/gymAudioEngine';
import { haptics } from '../utils/haptics';
import { useMobileSheetDrag } from '../hooks/useMobileSheetDrag';
import { AsciiInlineLoader } from './AsciiLoader';
import { FoilPassCard, type FoilEditionId } from './FoilPassCard';

interface TrialDrawerProps {
  open: boolean;
  initialDiscipline?: string;
  initialExperienceIdx?: number;
  onClose: () => void;
}

export function TrialDrawer({
  open,
  initialDiscipline,
  initialExperienceIdx,
  onClose,
}: TrialDrawerProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const scrimRef = useRef<HTMLDivElement | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [discipline, setDiscipline] = useState<string>(TRIAL_DISCIPLINES[0]);
  const [experienceIdx, setExperienceIdx] = useState<number>(0);
  const [batch, setBatch] = useState<string>(TRIAL_BATCHES[0].id);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [foilEdition, setFoilEdition] = useState<FoilEditionId>('obsidian');
  const [error, setError] = useState('');
  const [issuing, setIssuing] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  useEffect(() => {
    if (open && initialDiscipline) {
      const normalized = TRIAL_DISCIPLINES.find((d) =>
        d.toLowerCase().includes(initialDiscipline.toLowerCase()),
      );
      if (normalized) setDiscipline(normalized);
    }
    if (open && typeof initialExperienceIdx === 'number') {
      setExperienceIdx(Math.max(0, Math.min(EXPERIENCE_LEVELS.length - 1, initialExperienceIdx)));
    }
  }, [open, initialDiscipline, initialExperienceIdx]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const currentExp = EXPERIENCE_LEVELS[experienceIdx];
  const currentBatch = useMemo(
    () => TRIAL_BATCHES.find((b) => b.id === batch) ?? TRIAL_BATCHES[0],
    [batch],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = fullName.trim();
    const digits = phone.replace(/\D/g, '');
    if (cleanedName.length < 2) {
      setError('Enter your full name so the front desk can reserve your wraps.');
      return;
    }
    if (digits.length < 10) {
      setError('Enter a valid 10-digit WhatsApp / phone number (+91).');
      return;
    }
    setError('');
    setIssuing(true);
    const code = `GUTS-${Math.floor(1000 + Math.random() * 9000)}`;
    window.setTimeout(() => {
      setIssuing(false);
      setSubmittedCode(code);
      haptics.confirm();
      if (gymAudioEngine.isPlaying()) {
        gymAudioEngine.ringBell(0.2);
      }
    }, 780);
  };

  const resetAndClose = () => {
    setIssuing(false);
    setSubmittedCode(null);
    setStep(1);
    setError('');
    onClose();
  };

  const sheetDrag = useMobileSheetDrag({
    panelRef,
    scrimRef,
    onDismiss: resetAndClose,
  });

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      {/* Scrim */}
      <div
        ref={scrimRef}
        onClick={resetAndClose}
        className="scrim-fade fixed inset-0"
        style={{
          backgroundColor: 'var(--scrim)',
          opacity: open ? 1 : 0,
        }}
      />

      {/* Slide-over Panel (Desktop) / Swipe-to-Dismiss Bottom Sheet (Mobile < 768px) */}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Book a trial round at Guts Boxing & MMA"
        data-lenis-prevent
        data-open={open}
        className="drawer-panel drawer-panel-sheet fixed top-0 right-0 bottom-0 h-[100dvh] w-full max-w-[540px] flex flex-col border-l overflow-hidden pb-safe"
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

        {/* Header */}
        <div
          {...sheetDrag}
          className="px-6 py-3.5 md:py-4 flex items-center justify-between hairline-b shrink-0 touch-none md:touch-auto"
        >
          <div className="flex items-center gap-3">
            <span className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
              {issuing ? 'ISSUING' : submittedCode ? 'CONFIRMED' : `0${step} / 03`}
            </span>
            <span className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              TRIAL ROUND · SAKET
            </span>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close trial booking drawer"
            className="w-9 h-9 inline-flex items-center justify-center border cursor-pointer bg-transparent"
            style={{ borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
          >
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div
          data-lenis-prevent
          className="p-6 md:p-8 flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col justify-between gap-8"
        >
          {issuing ? (
            <div className="my-auto space-y-5">
              <AsciiInlineLoader
                label="ISSUING FIGHTER PASS"
                sublabel="CHAMPA GALI · DESK"
              />
              <p className="font-mono-tech text-center m-0" style={{ color: 'var(--muted)' }}>
                RESERVING WRAPS &amp; GLOVES FOR {fullName.trim().toUpperCase()}
              </p>
            </div>
          ) : submittedCode ? (
            <div className="my-auto space-y-6">
              <div
                className="inline-flex items-center gap-2 px-3 py-1.5 border font-mono-tech"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent-text)' }}
              >
                <Check size={13} strokeWidth={2} />
                <span>Request {submittedCode} · Received</span>
              </div>
              <h2 className="font-display text-[clamp(2.2rem,5vw,3.1rem)] leading-[1.04] m-0">
                Your wraps are waiting.
              </h2>
              <p className="text-[16px] leading-[1.65] m-0" style={{ color: 'var(--muted)' }}>
                Our Saket desk will confirm your slot on WhatsApp within 4 hours. Arrive 15 minutes
                before the bell—cotton hand wraps and introductory gloves are ready at the front
                bench.
              </p>

              {/* Issued Interactive 3D Foil Fighter Pass */}
              <FoilPassCard
                holderName={fullName}
                discipline={discipline}
                batchLabel={`${currentExp.code} · ${currentBatch.label}`}
                serialCode={submittedCode}
                editionId={foilEdition}
                onEditionChange={setFoilEdition}
                showEditionPicker
              />

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={`${CLUB_META.whatsappUrl}?text=${encodeURIComponent(
                    `Hi Guts Fight Club! Pass #${submittedCode} — ${fullName.trim()} (${discipline}, ${currentBatch.label} batch, ${currentExp.label}).`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent flex-1 no-underline"
                >
                  Confirm on WhatsApp →
                </a>
                <button type="button" onClick={resetAndClose} className="btn-ghost">
                  Return to floor
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-6">
                {/* Step Indicator Hairline Bar */}
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-[2px] transition-colors duration-200"
                      style={{
                        backgroundColor: idx <= step ? 'var(--accent)' : 'var(--line-strong)',
                      }}
                    />
                  ))}
                </div>

                {/* STEP 01: Discipline */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <div className="font-mono-tech mb-2" style={{ color: 'var(--muted)' }}>
                        STEP 01 · SELECT DISCIPLINE
                      </div>
                      <h2 className="font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.05] m-0">
                        Where do you want to start?
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {TRIAL_DISCIPLINES.map((item) => {
                        const active = discipline === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setDiscipline(item)}
                            className="min-h-[60px] px-4 py-3 text-left border cursor-pointer flex items-center justify-between transition-colors duration-150 active:scale-[0.98]"
                            style={{
                              borderColor: active ? 'var(--accent)' : 'var(--line-strong)',
                              backgroundColor: active ? 'var(--accent)' : 'var(--surface)',
                              color: active ? '#F4F1EA' : 'var(--ink)',
                            }}
                          >
                            <span className="font-medium text-[15px]">{item}</span>
                            <span className="font-mono-tech opacity-80">
                              {active ? 'SELECTED' : '→'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[14px] m-0" style={{ color: 'var(--muted)' }}>
                      Every introductory round includes a 15-minute hand-wrapping and stance check
                      before stepping onto the bags or canvas.
                    </p>
                  </div>
                )}

                {/* STEP 02: Experience & Batch */}
                {step === 2 && (
                  <div className="space-y-7">
                    <div>
                      <div className="font-mono-tech mb-2" style={{ color: 'var(--muted)' }}>
                        STEP 02 · EXPERIENCE &amp; INTENSITY
                      </div>
                      <h2 className="font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.05] m-0">
                        Calibrate your first round.
                      </h2>
                    </div>

                    {/* Interactive Slider */}
                    <div
                      className="p-5 border space-y-4"
                      style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--surface)' }}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
                          {currentExp.code} · {currentExp.label}
                        </span>
                        <span className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                          TARGET {currentExp.bpm}
                        </span>
                      </div>

                      <input
                        type="range"
                        min={0}
                        max={EXPERIENCE_LEVELS.length - 1}
                        step={1}
                        value={experienceIdx}
                        onChange={(e) => setExperienceIdx(Number(e.target.value))}
                        aria-label="Combat sports experience level"
                        className="guts-range"
                      />

                      <div className="flex justify-between font-mono-tech" style={{ color: 'var(--muted)' }}>
                        {EXPERIENCE_LEVELS.map((lvl, idx) => (
                          <button
                            key={lvl.code}
                            type="button"
                            onClick={() => setExperienceIdx(idx)}
                            className="bg-transparent border-0 p-0 cursor-pointer font-mono-tech"
                            style={{
                              color: idx === experienceIdx ? 'var(--ink)' : 'var(--muted)',
                            }}
                          >
                            {lvl.code}
                          </button>
                        ))}
                      </div>

                      <p className="text-[14px] m-0 pt-2 hairline-t" style={{ color: 'var(--muted)' }}>
                        {currentExp.note}
                      </p>
                    </div>

                    {/* Preferred Batch */}
                    <div className="space-y-3">
                      <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                        PREFERRED BATCH (SAKET FLOOR)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {TRIAL_BATCHES.map((slot) => {
                          const active = batch === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => setBatch(slot.id)}
                              className="p-4 text-left border cursor-pointer transition-colors duration-150 active:scale-[0.98]"
                              style={{
                                borderColor: active ? 'var(--ink)' : 'var(--line-strong)',
                                backgroundColor: active ? 'var(--ink)' : 'transparent',
                                color: active ? 'var(--bg)' : 'var(--ink)',
                              }}
                            >
                              <div className="font-medium text-[15px]">{slot.label}</div>
                              <div className="font-mono-tech mt-1 opacity-75">{slot.hours}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 03: Fighter Details + Live Fighter Pass */}
                {step === 3 && (
                  <form id="trial-submit-form" onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <div className="font-mono-tech mb-2" style={{ color: 'var(--muted)' }}>
                        STEP 03 · FIGHTER DETAILS
                      </div>
                      <h2 className="font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.05] m-0">
                        Issue your trial pass.
                      </h2>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="trial-name"
                          className="block font-mono-tech mb-1.5"
                          style={{ color: 'var(--muted)' }}
                        >
                          Full Name
                        </label>
                        <input
                          id="trial-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="e.g. Arjun Verma"
                          autoComplete="name"
                          className="w-full h-11 px-3.5 border bg-transparent text-[15px]"
                          style={{ borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="trial-phone"
                          className="block font-mono-tech mb-1.5"
                          style={{ color: 'var(--muted)' }}
                        >
                          WhatsApp / Phone (+91)
                        </label>
                        <input
                          id="trial-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="+91 98XXX XXXXX"
                          autoComplete="tel"
                          className="w-full h-11 px-3.5 border bg-transparent text-[15px]"
                          style={{ borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                        />
                      </div>

                      {error && (
                        <p className="font-mono-tech m-0" style={{ color: 'var(--accent-text)' }}>
                          {error}
                        </p>
                      )}
                    </div>

                    {/* Real-Time Interactive 3D Metallic Foil Fighter Pass */}
                    <FoilPassCard
                      holderName={fullName}
                      discipline={discipline}
                      batchLabel={`${currentExp.code} · ${currentBatch.label}`}
                      serialCode="GUTS-2026"
                      editionId={foilEdition}
                      onEditionChange={setFoilEdition}
                      showEditionPicker
                    />
                  </form>
                )}
              </div>

              {/* Footer Controls */}
              <div className="pt-5 hairline-t flex items-center justify-between gap-3">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                    className="btn-ghost"
                  >
                    <ArrowLeft size={14} strokeWidth={1.6} />
                    <span>Back</span>
                  </button>
                ) : (
                  <span className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                    NO COMMITMENT
                  </span>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep((prev) => (prev === 1 ? 2 : 3))}
                    className="btn-primary"
                  >
                    <span>Continue</span>
                    <ArrowRight size={14} strokeWidth={1.6} />
                  </button>
                ) : (
                  <button type="submit" form="trial-submit-form" className="btn-accent">
                    <span>Confirm trial slot</span>
                    <ArrowRight size={14} strokeWidth={1.6} />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

