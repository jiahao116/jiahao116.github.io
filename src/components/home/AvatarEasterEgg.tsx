'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';

const DANCE_SRC = '/media/chibi-dance.webp';
const TRIGGER_CLICKS = 3;
const TRIGGER_WINDOW_MS = 2500;

interface AvatarEasterEggProps {
    src: string;
    alt: string;
}

export default function AvatarEasterEgg({ src, alt }: AvatarEasterEggProps) {
    const [isDancing, setIsDancing] = useState(false);
    const clickTimestampsRef = useRef<number[]>([]);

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

    const handleAvatarClick = () => {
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
        <div className="relative w-44 h-44 sm:w-48 sm:h-48 mb-5">
            <div className="pointer-events-none absolute inset-x-0 bottom-full -mb-[4px] flex justify-end pr-2.5 z-0">
                <AnimatePresence>
                    {isDancing && (
                        <motion.button
                            type="button"
                            initial={{ y: 74, scale: 0.72, opacity: 0 }}
                            animate={{ y: 0, scale: 1, opacity: 1 }}
                            exit={{ y: 68, scale: 0.76, opacity: 0 }}
                            transition={{
                                type: 'spring',
                                stiffness: 380,
                                damping: 21,
                                mass: 0.75,
                            }}
                            onClick={() => setIsDancing(false)}
                            onContextMenu={(e) => e.preventDefault()}
                            aria-label="Hide dancing Phoebe"
                            className="pointer-events-auto cursor-pointer select-none focus:outline-none origin-bottom"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={DANCE_SRC}
                                alt=""
                                width={180}
                                height={202}
                                draggable={false}
                                className="block w-[70px] sm:w-[78px] h-auto drop-shadow-[0_3px_4px_rgba(0,0,0,0.16)] dark:drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]"
                            />
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>

            <div
                onClick={handleAvatarClick}
                onMouseDown={(e) => {
                    if (e.detail > 1) e.preventDefault();
                }}
                className="relative z-10 w-full h-full rounded-xl overflow-hidden shadow-sm ring-1 ring-black/[0.08] dark:ring-white/[0.12] touch-manipulation select-none"
            >
                <Image
                    src={src}
                    alt={alt}
                    width={224}
                    height={224}
                    draggable={false}
                    className="w-full h-full object-cover object-[32%_center]"
                    priority
                />
            </div>
        </div>
    );
}
