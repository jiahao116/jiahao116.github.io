'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SunIcon, MoonIcon, ComputerDesktopIcon } from '@heroicons/react/24/outline';
import { useThemeStore, resolveTheme, type Theme } from '@/lib/stores/themeStore';
import { useMessages } from '@/lib/i18n/useMessages';
import { cn } from '@/lib/utils';

const DECAY_CLICKS = 7;
const DECAY_WINDOW_MS = 4000;
const BUBBLE_DURATION_MS = 780;
const TOAST_DURATION_MS = 2600;

const DECAY_MESSAGES = [
  'false vacuum decayed · tunneling complete',
  'bubble nucleated · domain wall expanding at c',
  'true vacuum reached · S. Coleman (1977)',
] as const;

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

interface WavefrontState {
  id: number;
  x: number;
  y: number;
  maxRadius: number;
}

interface ThemeOption {
  value: Theme;
  label: string;
  icon: ReactNode;
}

function useThemeOptions(): ThemeOption[] {
  const messages = useMessages();

  return [
    {
      value: 'system',
      label: messages.theme.system,
      icon: <ComputerDesktopIcon className="h-4 w-4" />,
    },
    {
      value: 'light',
      label: messages.theme.light,
      icon: <SunIcon className="h-4 w-4" />,
    },
    {
      value: 'dark',
      label: messages.theme.dark,
      icon: <MoonIcon className="h-4 w-4" />,
    },
  ];
}

export function ThemeToggle() {
  const { theme, setTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);
  const [wavefront, setWavefront] = useState<WavefrontState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const clickTimestampsRef = useRef<number[]>([]);
  const messageIndexRef = useRef(0);
  const waveIdRef = useRef(0);
  const toastDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const waveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const messages = useMessages();
  const themes = useThemeOptions();

  useEffect(() => {
    setMounted(true);
    return () => {
      if (toastDelayTimerRef.current !== null) clearTimeout(toastDelayTimerRef.current);
      if (toastHideTimerRef.current !== null) clearTimeout(toastHideTimerRef.current);
      if (waveTimerRef.current !== null) clearTimeout(waveTimerRef.current);
      document.documentElement.classList.remove('vacuum-decay-transition');
    };
  }, []);

  if (!mounted) {
    return <div className="w-9 h-9 rounded-md" aria-hidden="true" />;
  }

  const currentTheme = themes.find((t) => t.value === theme) || themes[0];

  const showToast = (msg: string, delayMs: number) => {
    if (toastDelayTimerRef.current !== null) clearTimeout(toastDelayTimerRef.current);
    if (toastHideTimerRef.current !== null) clearTimeout(toastHideTimerRef.current);

    const reveal = () => {
      setToastMessage(msg);
      toastHideTimerRef.current = setTimeout(() => {
        setToastMessage(null);
      }, TOAST_DURATION_MS);
    };

    if (delayMs > 0) {
      toastDelayTimerRef.current = setTimeout(reveal, delayMs);
    } else {
      reveal();
    }
  };

  const triggerFalseVacuumDecay = () => {
    const currentEffective = resolveTheme(theme);
    const targetTheme: Theme = currentEffective === 'dark' ? 'light' : 'dark';

    const rect = buttonRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 36;
    const y = rect ? rect.top + rect.height / 2 : 32;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const nextMsg = DECAY_MESSAGES[messageIndexRef.current];
    messageIndexRef.current = (messageIndexRef.current + 1) % DECAY_MESSAGES.length;

    const doc = document as DocumentWithViewTransition;

    if (!prefersReducedMotion && typeof doc.startViewTransition === 'function') {
      const root = document.documentElement;
      root.classList.add('vacuum-decay-transition');

      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          setTheme(targetTheme);
        });
      });

      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${maxRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: BUBBLE_DURATION_MS,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {});

      transition.finished
        .finally(() => {
          root.classList.remove('vacuum-decay-transition');
        })
        .catch(() => {});

      showToast(nextMsg, BUBBLE_DURATION_MS - 60);
    } else {
      setTheme(targetTheme);
      if (!prefersReducedMotion) {
        waveIdRef.current += 1;
        setWavefront({ id: waveIdRef.current, x, y, maxRadius });
        if (waveTimerRef.current !== null) clearTimeout(waveTimerRef.current);
        waveTimerRef.current = setTimeout(() => {
          setWavefront(null);
        }, BUBBLE_DURATION_MS + 100);
      }
      showToast(nextMsg, 120);
    }
  };

  const handleClick = () => {
    const now = Date.now();
    const recent = clickTimestampsRef.current.filter((ts) => now - ts < DECAY_WINDOW_MS);
    recent.push(now);

    if (recent.length >= DECAY_CLICKS) {
      clickTimestampsRef.current = [];
      triggerFalseVacuumDecay();
      return;
    }

    clickTimestampsRef.current = recent;
    const order: Theme[] = ['system', 'light', 'dark'];
    const index = order.indexOf(theme);
    const next = order[(index + 1) % order.length];
    setTheme(next);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleClick}
        className={cn(
          'flex items-center justify-center w-9 h-9 rounded-md cursor-pointer touch-manipulation',
          'border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700',
          'bg-transparent hover:bg-neutral-100/80 dark:hover:bg-neutral-800/90',
          'text-neutral-500 hover:text-primary dark:text-neutral-400 dark:hover:text-neutral-100',
          'transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'
        )}
        title={`${messages.theme.currentTheme}: ${currentTheme.label}. ${messages.theme.cycleTheme}.`}
        aria-label={`${messages.theme.currentTheme}: ${currentTheme.label}`}
      >
        {theme === 'system' ? (
          <ComputerDesktopIcon className="h-4 w-4" />
        ) : theme === 'dark' ? (
          <MoonIcon className="h-4 w-4" />
        ) : (
          <SunIcon className="h-4 w-4" />
        )}
      </button>

      {createPortal(
        <>
          {wavefront && (
            <div
              key={wavefront.id}
              aria-hidden="true"
              className="fixed inset-0 z-[10000] pointer-events-none overflow-hidden"
            >
              <motion.div
                initial={{ width: 0, height: 0, opacity: 0.85 }}
                animate={{
                  width: wavefront.maxRadius * 2,
                  height: wavefront.maxRadius * 2,
                  opacity: [0.85, 0.5, 0],
                }}
                transition={{
                  duration: BUBBLE_DURATION_MS / 1000,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  left: wavefront.x,
                  top: wavefront.y,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute rounded-full border-[1.5px] border-accent/80 shadow-[0_0_24px_2px_rgba(223,180,107,0.35)]"
              />
            </div>
          )}

          <AnimatePresence>
            {toastMessage && (
              <motion.div
                key={toastMessage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                role="status"
                aria-live="polite"
                className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[10001] pointer-events-none max-w-[calc(100vw-2rem)]"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200/80 dark:border-neutral-800 bg-background/90 backdrop-blur-md px-3.5 py-1.5 shadow-sm">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="font-mono text-[11px] tracking-wide text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                    {toastMessage}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>,
        document.body
      )}
    </>
  );
}

export function ThemeToggleDropdown() {
  return <ThemeToggle />;
}
