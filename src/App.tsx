import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { type DisciplineProgram } from './data/gutsData';
import { useCombatTelemetry } from './hooks/useCombatTelemetry';
import { useScrollChoreography } from './hooks/useScrollChoreography';
import { useIstClock } from './hooks/useIstClock';
import { gymAudioEngine } from './utils/gymAudioEngine';
import { TopHud } from './components/TopHud';
import { EditorialCursor } from './components/EditorialCursor';
import { AsciiBootLoader } from './components/AsciiLoader';
import { GutsEliasHero } from './components/GutsEliasHero';
import { ManifestoSection } from './components/ManifestoSection';
import { MeasuredSection } from './components/MeasuredSection';
import { MethodSection } from './components/MethodSection';
import { LocationSection } from './components/LocationSection';
import { DisciplinesSection } from './components/DisciplinesSection';
import { DayRhythmSection } from './components/DayRhythmSection';
import { ProgressionSection } from './components/ProgressionSection';
import { FounderSection } from './components/FounderSection';
import { NumbersSection } from './components/NumbersSection';
import { FaqSection } from './components/FaqSection';
import { ContactFooterSection } from './components/ContactFooterSection';
import { RoundRail } from './components/RoundRail';
import { KineticRibbon } from './components/KineticRibbon';
import { MobileThumbDock } from './components/MobileThumbDock';
import { LazyMapSlot } from './components/LazyMapSlot';

const EditorialMenu = lazy(() =>
  import('./components/EditorialMenu').then((m) => ({ default: m.EditorialMenu })),
);
const TrialDrawer = lazy(() =>
  import('./components/TrialDrawer').then((m) => ({ default: m.TrialDrawer })),
);
const SyllabusDrawer = lazy(() =>
  import('./components/SyllabusDrawer').then((m) => ({ default: m.SyllabusDrawer })),
);
const FirstRoundSimulator = lazy(() =>
  import('./components/FirstRoundSimulator').then((m) => ({ default: m.FirstRoundSimulator })),
);
const InstagramHoverWall = lazy(() =>
  import('./components/InstagramHoverWall').then((m) => ({ default: m.InstagramHoverWall })),
);
const FoilPassSection = lazy(() =>
  import('./components/FoilPassSection').then((m) => ({ default: m.FoilPassSection })),
);

export function App() {
  const bpmRef = useRef<HTMLSpanElement | null>(null);
  const chapterRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const heroWrapRef = useRef<HTMLDivElement | null>(null);

  const istTime = useIstClock();

  const [bootActive, setBootActive] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [bootMounted, setBootMounted] = useState(bootActive);
  const [heroReady, setHeroReady] = useState(!bootActive);

  const [hudVisible, setHudVisible] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState('hero');
  const [soundOn, setSoundOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [trialOpen, setTrialOpen] = useState(false);
  const [trialDiscipline, setTrialDiscipline] = useState<string | undefined>(undefined);
  const [trialExpIdx, setTrialExpIdx] = useState<number | undefined>(undefined);
  const [activeSyllabus, setActiveSyllabus] = useState<DisciplineProgram | null>(null);
  const [mapForceMount, setMapForceMount] = useState(false);

  const isOverlayOpen = menuOpen || trialOpen || Boolean(activeSyllabus);

  const { scrollToTarget } = useCombatTelemetry(
    { bpmRef, chapterRef, progressRef },
    isOverlayOpen,
    setActiveChapterId,
  );
  useScrollChoreography();

  // Show persistent TopHud & RoundRail once scrolled past the Hero
  useEffect(() => {
    const heroEl = heroWrapRef.current;
    if (!heroEl) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHudVisible(!entry.isIntersecting);
      },
      { threshold: 0.2 },
    );
    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      gymAudioEngine.stop();
    };
  }, []);

  const handleBootComplete = useCallback(() => {
    setBootActive(false);
    setHeroReady(true);
    window.setTimeout(() => {
      setBootMounted(false);
    }, 280);
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = gymAudioEngine.toggle();
    setSoundOn(next);
  }, []);

  const handleOpenTrial = useCallback((discipline?: string, expIdx?: number) => {
    setTrialDiscipline(discipline);
    setTrialExpIdx(expIdx);
    setMenuOpen(false);
    setActiveSyllabus(null);
    setTrialOpen(true);
  }, []);

  // Direct native browser scroll to target chapter (zero blocking curtain delay)
  const handleJumpChapter = useCallback(
    (selector: string) => {
      if (selector === '#location-map') {
        setMapForceMount(true);
      }
      if (gymAudioEngine.isPlaying()) {
        gymAudioEngine.ringBell(0.14);
      }
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollToTarget(selector, prefersReduced);
    },
    [scrollToTarget],
  );

  return (
    <>
      {/* Pre-baked static grain tile (0% runtime CPU/GPU cost) */}
      <div className="canvas-grain" aria-hidden="true" />
      <EditorialCursor />

      {bootMounted && (
        <AsciiBootLoader visible={bootActive} onComplete={handleBootComplete} />
      )}

      <TopHud
        visible={hudVisible}
        bpmRef={bpmRef}
        chapterRef={chapterRef}
        progressRef={progressRef}
        istTime={istTime}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        onNavigate={(selector) => handleJumpChapter(selector)}
      />

      <RoundRail
        visible={hudVisible}
        activeChapterId={activeChapterId}
        onJumpChapter={(selector) => handleJumpChapter(selector)}
      />

      <MobileThumbDock
        visible={hudVisible}
        hiddenByOverlay={isOverlayOpen}
        activeChapterId={activeChapterId}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenTrial={() => handleOpenTrial()}
      />

      <main>
        <div ref={heroWrapRef}>
          <GutsEliasHero
            istTime={istTime}
            ready={heroReady}
            onOpenTrial={() => handleOpenTrial()}
            onNavigate={(selector) => handleJumpChapter(selector)}
          />
        </div>

        <ManifestoSection />
        <MeasuredSection />

        <KineticRibbon
          topText="NO TREADMILLS · NO EGO · REAL COACHES · CHAMPA GALI ·"
          bottomText="03 METHOD · STANCE · GUARD · PRECISION STRIKING · CLINCH · 134 BPM ·"
        />

        <MethodSection />
        <LocationSection />
        <LazyMapSlot forceMount={mapForceMount} />
        <DisciplinesSection onSelectDiscipline={setActiveSyllabus} />

        <Suspense fallback={<div className="min-h-[420px]" aria-hidden="true" />}>
          <FirstRoundSimulator
            onLockRound={(discipline, expIdx) => handleOpenTrial(discipline, expIdx)}
          />
        </Suspense>

        <KineticRibbon
          dark
          topText="ROUND ONE ON US · GLOVES PROVIDED · ZERO SHORTCUTS ·"
          bottomText="SULTAN SADAN · 276 WESTEND MARG · @GUTSFIGHTCLUB · 160 → 190 BPM ·"
        />

        <Suspense fallback={<div className="min-h-[480px]" aria-hidden="true" />}>
          <InstagramHoverWall />
        </Suspense>
        <DayRhythmSection />
        <ProgressionSection />
        <FounderSection />
        <NumbersSection />
        <Suspense fallback={<div className="min-h-[460px]" aria-hidden="true" />}>
          <FoilPassSection onClaimPass={(discipline) => handleOpenTrial(discipline)} />
        </Suspense>
        <FaqSection onOpenTrial={() => handleOpenTrial()} />
      </main>

      <ContactFooterSection
        istTime={istTime}
        onOpenTrial={() => handleOpenTrial()}
        onNavigate={(selector) => handleJumpChapter(selector)}
      />

      {menuOpen && (
        <Suspense fallback={null}>
          <EditorialMenu
            open={menuOpen}
            istTime={istTime}
            onClose={() => setMenuOpen(false)}
            onNavigate={(selector) => handleJumpChapter(selector)}
            onOpenTrial={() => handleOpenTrial()}
          />
        </Suspense>
      )}

      {activeSyllabus && (
        <Suspense fallback={null}>
          <SyllabusDrawer
            discipline={activeSyllabus}
            onClose={() => setActiveSyllabus(null)}
            onBookDiscipline={(name) => handleOpenTrial(name)}
          />
        </Suspense>
      )}

      {trialOpen && (
        <Suspense fallback={null}>
          <TrialDrawer
            open={trialOpen}
            initialDiscipline={trialDiscipline}
            initialExperienceIdx={trialExpIdx}
            onClose={() => setTrialOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
}
