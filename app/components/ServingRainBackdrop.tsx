"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

interface ServingVerse {
  reference: string;
  text: string;
}

interface CrossDrop {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
  spin: number;
  color: string;
}

interface ShoweringVerseDrop {
  id: string;
  verseIndex: number;
  positionClass: string;
  staticTop: string;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
}

interface TapBurst {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
}

const SERVING_VERSES: readonly ServingVerse[] = [
  {
    reference: "Mark 10:45",
    text: "For even the Son of Man did not come to be served, but to serve, and to give his life as a ransom for many.",
  },
  {
    reference: "Galatians 5:13",
    text: "Serve one another humbly in love.",
  },
  {
    reference: "1 Peter 4:10",
    text: "Each of you should use whatever gift you have received to serve others, as faithful stewards of God's grace.",
  },
  {
    reference: "Colossians 3:23",
    text: "Whatever you do, work at it with all your heart, as working for the Lord, not for human masters.",
  },
  {
    reference: "Matthew 25:40",
    text: "Whatever you did for one of the least of these brothers and sisters of mine, you did for me.",
  },
  {
    reference: "Hebrews 6:10",
    text: "God is not unjust; he will not forget your work and the love you have shown him as you have helped his people.",
  },
  {
    reference: "Proverbs 11:25",
    text: "A generous person will prosper; whoever refreshes others will be refreshed.",
  },
  {
    reference: "Matthew 5:16",
    text: "Let your light shine before others, that they may see your good deeds and glorify your Father in heaven.",
  },
];

// Deterministic cross rain items (zero Math.random during render to prevent hydration mismatches)
const CROSS_RAIN_ITEMS: readonly CrossDrop[] = [
  { id: 1, left: 4, size: 12, duration: 13.5, delay: -2.1, opacity: 0.24, drift: 18, spin: 24, color: "#5A9E72" },
  { id: 2, left: 8, size: 18, duration: 16.2, delay: -11.4, opacity: 0.18, drift: -16, spin: -22, color: "#2D6A4F" },
  { id: 3, left: 13, size: 11, duration: 10.8, delay: -6.3, opacity: 0.32, drift: 14, spin: 18, color: "#74A892" },
  { id: 4, left: 17, size: 15, duration: 14.9, delay: -13.7, opacity: 0.22, drift: -20, spin: -28, color: "#164E3B" },
  { id: 5, left: 22, size: 20, duration: 18.6, delay: -4.8, opacity: 0.17, drift: 22, spin: 16, color: "#5A9E72" },
  { id: 6, left: 26, size: 10, duration: 9.6, delay: -8.2, opacity: 0.36, drift: -12, spin: 30, color: "#74A892" },
  { id: 7, left: 31, size: 14, duration: 12.7, delay: -1.5, opacity: 0.21, drift: 16, spin: -18, color: "#2D6A4F" },
  { id: 8, left: 36, size: 17, duration: 17.4, delay: -14.2, opacity: 0.16, drift: -18, spin: 22, color: "#164E3B" },
  { id: 9, left: 41, size: 11, duration: 11.2, delay: -5.6, opacity: 0.26, drift: 12, spin: -24, color: "#5A9E72" },
  { id: 10, left: 45, size: 19, duration: 19.2, delay: -16.1, opacity: 0.17, drift: -14, spin: 20, color: "#74A892" },
  { id: 11, left: 50, size: 13, duration: 13.8, delay: -9.5, opacity: 0.2, drift: 20, spin: -15, color: "#2D6A4F" },
  { id: 12, left: 54, size: 10, duration: 10.1, delay: -3.4, opacity: 0.3, drift: -10, spin: 26, color: "#5A9E72" },
  { id: 13, left: 59, size: 22, duration: 19.8, delay: -12.6, opacity: 0.16, drift: 16, spin: -20, color: "#164E3B" },
  { id: 14, left: 63, size: 14, duration: 12.1, delay: -7.1, opacity: 0.28, drift: -22, spin: 18, color: "#74A892" },
  { id: 15, left: 68, size: 12, duration: 14.3, delay: -0.9, opacity: 0.34, drift: 15, spin: -26, color: "#2D6A4F" },
  { id: 16, left: 73, size: 16, duration: 15.6, delay: -10.3, opacity: 0.22, drift: -16, spin: 24, color: "#5A9E72" },
  { id: 17, left: 77, size: 11, duration: 9.4, delay: -4.2, opacity: 0.4, drift: 12, spin: 32, color: "#164E3B" },
  { id: 18, left: 82, size: 18, duration: 17.8, delay: -15.4, opacity: 0.19, drift: -18, spin: -16, color: "#74A892" },
  { id: 19, left: 86, size: 13, duration: 11.9, delay: -6.8, opacity: 0.3, drift: 18, spin: 22, color: "#2D6A4F" },
  { id: 20, left: 90, size: 21, duration: 18.9, delay: -13.1, opacity: 0.18, drift: -14, spin: -28, color: "#5A9E72" },
  { id: 21, left: 94, size: 12, duration: 10.6, delay: -2.9, opacity: 0.35, drift: -16, spin: 20, color: "#164E3B" },
  { id: 22, left: 97, size: 15, duration: 15.1, delay: -8.9, opacity: 0.25, drift: -20, spin: -22, color: "#74A892" },
];

// Deterministic background showering Bible verses spread calmly across the viewport
const SHOWERING_VERSES: readonly ShoweringVerseDrop[] = [
  {
    id: "verse-shower-1",
    verseIndex: 1,
    positionClass: "left-[4%] max-w-[165px] sm:max-w-[195px] text-left",
    staticTop: "12%",
    duration: 34,
    delay: -4,
    opacity: 0.36,
    drift: 16,
  },
  {
    id: "verse-shower-2",
    verseIndex: 3,
    positionClass: "right-[4%] max-w-[170px] sm:max-w-[215px] text-right",
    staticTop: "14%",
    duration: 42,
    delay: -19,
    opacity: 0.34,
    drift: -18,
  },
  {
    id: "verse-shower-3",
    verseIndex: 6,
    positionClass: "left-[10%] max-w-[170px] sm:max-w-[205px] text-left",
    staticTop: "70%",
    duration: 38,
    delay: -27,
    opacity: 0.3,
    drift: 12,
  },
  {
    id: "verse-shower-4",
    verseIndex: 7,
    positionClass: "right-[9%] max-w-[170px] sm:max-w-[210px] text-right",
    staticTop: "72%",
    duration: 40,
    delay: -10,
    opacity: 0.32,
    drift: -14,
  },
  {
    id: "verse-shower-5",
    verseIndex: 0,
    positionClass:
      "hidden md:block left-[26%] max-w-[195px] sm:max-w-[235px] text-center",
    staticTop: "4%",
    duration: 46,
    delay: -34,
    opacity: 0.26,
    drift: 14,
  },
  {
    id: "verse-shower-6",
    verseIndex: 2,
    positionClass:
      "hidden md:block right-[24%] max-w-[190px] sm:max-w-[230px] text-center",
    staticTop: "82%",
    duration: 44,
    delay: -22,
    opacity: 0.27,
    drift: -12,
  },
  {
    id: "verse-shower-7",
    verseIndex: 4,
    positionClass:
      "hidden lg:block motion-safe:left-[16%] motion-reduce:left-[4%] max-w-[185px] sm:max-w-[220px] text-left",
    staticTop: "42%",
    duration: 41,
    delay: -15,
    opacity: 0.28,
    drift: -15,
  },
  {
    id: "verse-shower-8",
    verseIndex: 5,
    positionClass:
      "hidden lg:block motion-safe:right-[15%] motion-reduce:right-[4%] max-w-[185px] sm:max-w-[220px] text-right",
    staticTop: "40%",
    duration: 45,
    delay: -31,
    opacity: 0.26,
    drift: 15,
  },
];

const BURST_COLORS = ["#164E3B", "#2D6A4F", "#5A9E72", "#74A892"] as const;

function MiniCross({
  size,
  color,
  className = "",
}: {
  size: number;
  color: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="10.4" y="2.5" width="3.2" height="19" rx="1.1" fill={color} />
      <rect x="5" y="7.6" width="14" height="3.1" rx="1.1" fill={color} />
    </svg>
  );
}

export default function ServingRainBackdrop({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const showBackdrop = pathname === "/" || pathname === "/login";

  const [tapBursts, setTapBursts] = useState<TapBurst[]>([]);
  const nextIdRef = useRef(1);
  const timeoutsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const scheduleCleanup = useCallback((fn: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timeoutsRef.current.delete(timer);
      fn();
    }, ms);
    timeoutsRef.current.add(timer);
  }, []);

  useEffect(() => {
    const activeTimers = timeoutsRef.current;
    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const handleBackgroundClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, select, textarea, label")) {
        return;
      }

      const id = nextIdRef.current++;
      const size = 14 + (id % 4) * 3;
      const color = BURST_COLORS[id % BURST_COLORS.length];

      setTapBursts((prev) => [
        ...prev.slice(-9),
        { id, x: e.clientX, y: e.clientY, size, color },
      ]);

      scheduleCleanup(() => {
        setTapBursts((prev) => prev.filter((burst) => burst.id !== id));
      }, 1450);
    },
    [scheduleCleanup],
  );

  if (!showBackdrop) {
    return <>{children}</>;
  }

  return (
    <div
      onClick={handleBackgroundClick}
      className="relative flex min-h-screen flex-1 flex-col bg-gradient-to-br from-[#e8f4ed] via-[#fafffc] to-[#d5ebdf] text-[#123d30]"
    >
      {/* Persistent viewport-fixed backdrop so / → /login never unmounts or resets animations */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden bg-gradient-to-br from-[#e8f4ed] via-[#fafffc] to-[#d5ebdf] select-none"
        aria-hidden="true"
      >
        {/* Ambient sage & mint wash */}
        <div className="absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full bg-[#CCE3D7]/55 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-[460px] w-[460px] rounded-full bg-[#E3F1EA]/85 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 h-[540px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/50 blur-3xl" />

        {/* Continuous deterministic cross rain shower */}
        {CROSS_RAIN_ITEMS.map((drop) => {
          const style: CSSVars = {
            left: `${drop.left}%`,
            animationDuration: `${drop.duration}s`,
            animationDelay: `${drop.delay}s`,
            "--cross-opacity": drop.opacity,
            "--cross-drift": `${drop.drift}px`,
            "--cross-spin": `${drop.spin}deg`,
          };
          return (
            <div
              key={drop.id}
              className="animate-cross-rain absolute -top-6"
              style={style}
            >
              <MiniCross size={drop.size} color={drop.color} />
            </div>
          );
        })}

        {/* Calmly showering Bible verses across the viewport */}
        {SHOWERING_VERSES.map((drop) => {
          const verse = SERVING_VERSES[drop.verseIndex];
          const style: CSSVars = {
            opacity: drop.opacity,
            animationDuration: `${drop.duration}s`,
            animationDelay: `${drop.delay}s`,
            "--cross-opacity": drop.opacity,
            "--cross-drift": `${drop.drift}px`,
            "--cross-spin": "0deg",
            "--verse-static-top": drop.staticTop,
          };
          return (
            <div
              key={drop.id}
              className={`animate-cross-rain absolute motion-safe:-top-28 motion-reduce:top-[var(--verse-static-top)] ${drop.positionClass}`}
              style={style}
            >
              <p className="text-[11px] italic leading-relaxed text-[#2D6A4F]/85 sm:text-[12px]">
                &ldquo;{verse.text}&rdquo;
              </p>
              <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-[#164E3B]/70 sm:text-[10px]">
                {verse.reference}
              </span>
            </div>
          );
        })}

        {/* Interactive click/tap rising mini crosses */}
        {tapBursts.map((burst) => (
          <div
            key={burst.id}
            className="animate-tap-burst absolute"
            style={{ left: burst.x, top: burst.y }}
          >
            <MiniCross size={burst.size} color={burst.color} />
          </div>
        ))}
      </div>

      <div className="relative z-10 flex min-h-screen flex-1 flex-col">
        {children}
      </div>
    </div>
  );
}
