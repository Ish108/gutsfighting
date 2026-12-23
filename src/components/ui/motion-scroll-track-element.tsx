"use client"

import { useRef, type CSSProperties, type RefObject } from "react"
import { motion, useScroll, useSpring, type MotionValue } from "motion/react"
import "./motion-scroll-track-element-utils/index.css"

function Item({
  container,
}: {
  container: RefObject<HTMLDivElement | null>
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["end end", "start start"],
    container,
  })

  return (
    <section style={itemContainer}>
      <div ref={ref} style={item}>
        <figure style={progressIconContainer}>
          <svg style={progressIcon} width="75" height="75" viewBox="0 0 100 100">
            <circle
              style={progressIconBg}
              cx="50"
              cy="50"
              r="30"
              pathLength="1"
              className="bg"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="30"
              pathLength="1"
              style={{
                ...progressIconIndicator,
                pathLength: scrollYProgress,
              }}
            />
          </svg>
        </figure>
      </div>
    </section>
  )
}

export function TrackElementWithinViewport() {
  const scrollerRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={scrollerRef} className="scroll-track-scroller">
      <Item container={scrollerRef} />
      <Item container={scrollerRef} />
      <Item container={scrollerRef} />
      <Item container={scrollerRef} />
      <Item container={scrollerRef} />
      <Item container={scrollerRef} />
    </div>
  )
}

interface HorizontalScrollProgressItemProps {
  targetRef: RefObject<HTMLElement | null>
  index: string
  label: string
  subtitle: string
  onJump: () => void
}

/**
 * Horizontal motion/react viewport scroll tracker with both the signature
 * SVG circular progress ring (pathLength) and a razor-thin horizontal loading bar (scaleX).
 * Zero React setState in scroll loops — driven strictly by GPU MotionValues.
 */
export function HorizontalScrollProgressItem({
  targetRef,
  index,
  label,
  subtitle,
  onJump,
}: HorizontalScrollProgressItemProps) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start 88%", "end 32%"],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  return (
    <button
      type="button"
      onClick={onJump}
      data-cursor={`TRACK ${index}`}
      className="mobile-press group relative text-left p-2 sm:p-4 border-0 border-r last:border-r-0 bg-transparent cursor-pointer flex flex-col justify-between gap-2 sm:gap-3 transition-colors duration-150"
      style={{ borderColor: "var(--line)", color: "var(--ink)" }}
    >
      <div className="flex items-center justify-between gap-1.5 sm:gap-2.5">
        <div className="min-w-0">
          <div className="font-mono-tech text-[9px] sm:text-[10px]" style={{ color: "var(--accent-text)" }}>
            <span>{index}</span>
            <span className="hidden sm:inline"> · {subtitle}</span>
          </div>
          <div className="font-display text-[13.5px] sm:text-[21px] leading-tight truncate mt-0.5">
            {label}
          </div>
        </div>

        {/* Signature motion.circle SVG Viewport Scroll Ring */}
        <svg
          width="40"
          height="40"
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="w-6 h-6 sm:w-10 sm:h-10 shrink-0"
          style={{ transform: "rotate(-90deg)" }}
        >
          <circle
            cx="50"
            cy="50"
            r="34"
            pathLength="1"
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="7"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="34"
            pathLength="1"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="7"
            strokeLinecap="butt"
            style={{ pathLength: smoothProgress }}
          />
        </svg>
      </div>

      {/* Horizontal Scroll Loading Bar */}
      <div
        className="relative h-[3px] w-full overflow-hidden"
        style={{ backgroundColor: "var(--line)" }}
      >
        <motion.div
          aria-hidden="true"
          className="h-full w-full origin-left will-change-transform"
          style={{
            backgroundColor: "var(--accent)",
            scaleX: smoothProgress,
          }}
        />
      </div>
    </button>
  )
}

/**
 * Compact per-card horizontal loading bar + circular SVG ring synced to a MotionValue.
 */
export function CardTrackIndicator({
  progress,
  index,
}: {
  progress: MotionValue<number>
  index: string
}) {
  return (
    <div className="flex items-center gap-3">
      <svg
        width="34"
        height="34"
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="shrink-0"
        style={{ transform: "rotate(-90deg)" }}
      >
        <circle
          cx="50"
          cy="50"
          r="34"
          pathLength="1"
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth="7"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="34"
          pathLength="1"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="7"
          style={{ pathLength: progress }}
        />
      </svg>
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between font-mono-tech text-[10px]">
          <span style={{ color: "var(--brass)" }}>TRACK {index} · SCROLL LOAD</span>
        </div>
        <div
          className="h-[2px] w-full overflow-hidden"
          style={{ backgroundColor: "var(--line)" }}
        >
          <motion.div
            aria-hidden="true"
            className="h-full w-full origin-left will-change-transform"
            style={{ backgroundColor: "var(--accent)", scaleX: progress }}
          />
        </div>
      </div>
    </div>
  )
}

const itemContainer: CSSProperties = {
  height: 280,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  paddingLeft: 80,
  boxSizing: "border-box",
}

const progressIconContainer: CSSProperties = {
  position: "sticky",
  top: 0,
  width: 80,
  height: 80,
  margin: 0,
  padding: 0,
}

const processCircle: CSSProperties = {
  strokeDashoffset: 0,
  strokeWidth: 5,
  fill: "none",
}

const progressIcon: CSSProperties = {
  ...processCircle,
  transform: "translateX(-100px) rotate(-90deg)",
  stroke: "var(--hue-1)",
}

const progressIconIndicator: CSSProperties = {
  ...processCircle,
  strokeDashoffset: 0,
  strokeWidth: 5,
  fill: "none",
}

const progressIconBg: CSSProperties = {
  opacity: 0.2,
}

const item: CSSProperties = {
  width: 200,
  height: 250,
  border: "2px dotted var(--hue-1)",
  position: "relative",
}

export default TrackElementWithinViewport
