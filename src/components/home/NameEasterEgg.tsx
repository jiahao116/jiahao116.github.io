'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, X } from 'lucide-react';

const VIDEO_CLIPS = [
    '/media/chibi-02.mp4?v=2',
    '/media/chibi-13.mp4',
    '/media/chibi-01.mp4?v=2',
    '/media/chibi-03.mp4?v=2',
    '/media/chibi-04.mp4?v=2',
    '/media/chibi-05.mp4?v=2',
    '/media/chibi-06.mp4?v=2',
    '/media/chibi-07.mp4?v=2',
    '/media/chibi-08.mp4?v=2',
    '/media/chibi-09.mp4?v=2',
    '/media/chibi-10.mp4?v=2',
    '/media/chibi-11.mp4?v=2',
    '/media/chibi-12.mp4?v=2',
] as const;
const TRIGGER_CLICKS = 3;
const TRIGGER_WINDOW_MS = 3000;
const DEFAULT_VOLUME = 0.55;
const AUTO_CLOSE_DELAY_MS = 850;

interface NameEasterEggProps {
    name: string;
}

export default function NameEasterEgg({ name }: NameEasterEggProps) {
    const [mounted, setMounted] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [isMuted, setIsMuted] = useState(false);

    const clickTimestampsRef = useRef<number[]>([]);
    const clipIndexRef = useRef(0);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearCloseTimer = useCallback(() => {
        if (closeTimerRef.current !== null) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    }, []);

    const closePlayer = useCallback(() => {
        clearCloseTimer();
        setIsOpen(false);
        const video = videoRef.current;
        if (video) {
            video.pause();
        }
    }, [clearCloseTimer]);

    useEffect(() => {
        setMounted(true);
        return () => {
            clearCloseTimer();
        };
    }, [clearCloseTimer]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closePlayer();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, closePlayer]);

    const triggerEasterEgg = () => {
        clearCloseTimer();
        setIsOpen(true);

        const nextSrc = VIDEO_CLIPS[clipIndexRef.current];
        clipIndexRef.current = (clipIndexRef.current + 1) % VIDEO_CLIPS.length;

        const video = videoRef.current;
        if (!video) return;

        if (video.getAttribute('src') !== nextSrc) {
            video.setAttribute('src', nextSrc);
            video.load();
        } else {
            video.currentTime = 0;
        }
        video.muted = isMuted;
        video.volume = DEFAULT_VOLUME;

        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.catch((err: unknown) => {
                if (err instanceof DOMException && err.name === 'AbortError') {
                    return;
                }
                video.muted = true;
                setIsMuted(true);
                void video.play().catch(() => {});
            });
        }
    };

    const handleNameClick = () => {
        const now = Date.now();
        const recent = clickTimestampsRef.current.filter((ts) => now - ts < TRIGGER_WINDOW_MS);
        recent.push(now);

        if (recent.length >= TRIGGER_CLICKS) {
            clickTimestampsRef.current = [];
            triggerEasterEgg();
        } else {
            clickTimestampsRef.current = recent;
        }
    };

    const handleToggleMute = () => {
        const video = videoRef.current;
        const nextMuted = !isMuted;
        setIsMuted(nextMuted);
        if (video) {
            video.muted = nextMuted;
            if (!nextMuted) {
                video.volume = DEFAULT_VOLUME;
            }
        }
    };

    const handleVideoClick = () => {
        const video = videoRef.current;
        if (!video) return;
        clearCloseTimer();
        if (video.ended) {
            video.currentTime = 0;
            void video.play().catch(() => {});
        } else if (video.paused) {
            void video.play().catch(() => {});
        } else {
            video.pause();
        }
    };

    const handleEnded = () => {
        clearCloseTimer();
        closeTimerRef.current = setTimeout(() => {
            setIsOpen(false);
        }, AUTO_CLOSE_DELAY_MS);
    };

    return (
        <>
            <span
                lang="zh-Hans"
                onClick={handleNameClick}
                onMouseDown={(e) => {
                    if (e.detail > 1) e.preventDefault();
                }}
                className="text-[1.15rem] font-normal tracking-[0.06em] text-neutral-500 dark:text-neutral-400 touch-manipulation"
                style={{ fontFamily: '"Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", "Songti SC", "STSong", "PingFang SC", "Microsoft YaHei", serif' }}
            >
                {name}
            </span>

            {mounted && createPortal(
                <motion.div
                    initial={false}
                    animate={
                        isOpen
                            ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
                            : { opacity: 0, y: 36, scale: 0.86, rotate: 2 }
                    }
                    transition={
                        isOpen
                            ? { type: 'spring', stiffness: 360, damping: 24, mass: 0.85 }
                            : { duration: 0.22, ease: 'easeIn' }
                    }
                    aria-hidden={!isOpen}
                    className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[204px] sm:w-[248px] origin-bottom-right ${
                        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
                    }`}
                >
                    <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-neutral-950 shadow-2xl ring-1 ring-black/15 dark:ring-white/15">
                        <video
                            ref={videoRef}
                            playsInline
                            preload="none"
                            disablePictureInPicture
                            onClick={handleVideoClick}
                            onEnded={handleEnded}
                            onContextMenu={(e) => e.preventDefault()}
                            className="h-full w-full object-cover cursor-pointer"
                        />

                        <div className="absolute top-2 right-2 flex items-center gap-1.5 opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
                            <button
                                type="button"
                                tabIndex={isOpen ? 0 : -1}
                                onClick={handleToggleMute}
                                aria-label={isMuted ? 'Unmute' : 'Mute'}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/75 transition-colors cursor-pointer"
                            >
                                {isMuted ? (
                                    <VolumeX className="h-3.5 w-3.5" />
                                ) : (
                                    <Volume2 className="h-3.5 w-3.5" />
                                )}
                            </button>
                            <button
                                type="button"
                                tabIndex={isOpen ? 0 : -1}
                                onClick={closePlayer}
                                aria-label="Close"
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/75 transition-colors cursor-pointer"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                </motion.div>,
                document.body
            )}
        </>
    );
}
