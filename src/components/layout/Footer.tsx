'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

const DANCE_SRC = '/media/chibi-dance.webp';
const TRIGGER_CLICKS = 3;
const TRIGGER_WINDOW_MS = 2500;

export default function Footer() {
  const [mounted, setMounted] = useState(false);
  const [isDancing, setIsDancing] = useState(false);
  const clickTimestampsRef = useRef<number[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isDancing) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDancing(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDancing]);

  const handleFooterClick = () => {
    const now = Date.now();
    const recent = clickTimestampsRef.current.filter((ts) => now - ts < TRIGGER_WINDOW_MS);
    recent.push(now);

    if (recent.length >= TRIGGER_CLICKS) {
      clickTimestampsRef.current = [];
      setIsDancing((prev) => !prev);
    } else {
      clickTimestampsRef.current = recent;
    }
  };

  return (
    <>
      <footer className="border-t border-neutral-200/70 dark:border-neutral-800/80">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-5">
          <div className="flex justify-center items-center">
            <p
              onClick={handleFooterClick}
              onMouseDown={(e) => {
                if (e.detail > 1) e.preventDefault();
              }}
              className="text-xs text-neutral-400 dark:text-neutral-500 tabular-nums touch-manipulation"
            >
              © {new Date().getFullYear()} Jiahao Cao
            </p>
          </div>
        </div>
      </footer>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {isDancing && (
              <motion.button
                type="button"
                initial={{ x: 96, scale: 0.76, opacity: 0 }}
                animate={{ x: 0, scale: 1, opacity: 1 }}
                exit={{ x: 96, scale: 0.76, opacity: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 360,
                  damping: 24,
                  mass: 0.8,
                }}
                onClick={() => setIsDancing(false)}
                onContextMenu={(e) => e.preventDefault()}
                aria-label="Hide floating dancing Phoebe"
                className="fixed top-[62px] lg:top-[72px] right-3 sm:right-6 z-40 cursor-pointer select-none focus:outline-none origin-right"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={DANCE_SRC}
                  alt=""
                  width={180}
                  height={202}
                  draggable={false}
                  className="block w-[74px] sm:w-[86px] h-auto drop-shadow-[0_4px_6px_rgba(0,0,0,0.16)] dark:drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]"
                />
              </motion.button>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
