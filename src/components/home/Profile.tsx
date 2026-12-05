'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import {
    EnvelopeIcon,
    AcademicCapIcon,
    HeartIcon,
    MapPinIcon
} from '@heroicons/react/24/outline';
import { MapPinIcon as MapPinSolidIcon } from '@heroicons/react/24/solid';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { Github, Linkedin, Pin } from 'lucide-react';
import type { SiteConfig } from '@/lib/config';
import { useMessages } from '@/lib/i18n/useMessages';

const OrcidIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z" />
    </svg>
);

interface ProfileProps {
    author: SiteConfig['author'];
    social: SiteConfig['social'];
    features: SiteConfig['features'];
    status?: string;
    researchInterests?: string[];
}

export default function Profile({ author, social, features, status, researchInterests }: ProfileProps) {
    const messages = useMessages();

    const [hasLiked, setHasLiked] = useState(false);
    const [showThanks, setShowThanks] = useState(false);
    const [showAddress, setShowAddress] = useState(false);
    const [isAddressPinned, setIsAddressPinned] = useState(false);
    const [lastClickedTooltip, setLastClickedTooltip] = useState<'address' | null>(null);

    useEffect(() => {
        if (!features.enable_likes) return;

        const userHasLiked = localStorage.getItem('jiahao-website-user-liked');
        if (userHasLiked === 'true') {
            setHasLiked(true);
        }
    }, [features.enable_likes]);

    const handleLike = () => {
        const newLikedState = !hasLiked;
        setHasLiked(newLikedState);

        if (newLikedState) {
            localStorage.setItem('jiahao-website-user-liked', 'true');
            setShowThanks(true);
            setTimeout(() => setShowThanks(false), 2000);
        } else {
            localStorage.removeItem('jiahao-website-user-liked');
            setShowThanks(false);
        }
    };

    const socialLinks = [
        ...(social.location || social.location_details ? [{
            name: messages.profile.location,
            href: social.location_url || '#',
            icon: MapPinIcon,
            isLocation: true,
        }] : []),
        ...(social.google_scholar ? [{
            name: 'Google Scholar',
            href: social.google_scholar,
            icon: AcademicCapIcon,
        }] : []),
        ...(social.orcid ? [{
            name: 'ORCID',
            href: social.orcid,
            icon: OrcidIcon,
        }] : []),
        ...(social.linkedin ? [{
            name: 'LinkedIn',
            href: social.linkedin,
            icon: Linkedin,
        }] : []),
    ];

    return (
        <aside className="lg:sticky lg:top-24 flex flex-col items-center lg:items-start text-center lg:text-left">
            {author.avatar && (
                <div className="w-44 h-44 sm:w-48 sm:h-48 mb-5 rounded-xl overflow-hidden shadow-sm ring-1 ring-black/[0.08] dark:ring-white/[0.12]">
                    <Image
                        src={author.avatar}
                        alt={author.name}
                        width={224}
                        height={224}
                        className="w-full h-full object-cover object-[32%_center]"
                        priority
                    />
                </div>
            )}

            <div className="mb-4">
                <h1 className="flex flex-wrap items-baseline justify-center lg:justify-start gap-x-2.5 gap-y-0.5 text-[1.75rem] font-serif font-medium tracking-tight text-primary leading-tight">
                    <span>{author.name}</span>
                    {author.native_name && (
                        <span
                            lang="zh-Hans"
                            className="text-[1.15rem] font-normal tracking-[0.06em] text-neutral-500 dark:text-neutral-400"
                            style={{ fontFamily: '"Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", "Songti SC", "STSong", "PingFang SC", "Microsoft YaHei", serif' }}
                        >
                            {author.native_name}
                        </span>
                    )}
                </h1>
                {author.title && (
                    <p className="text-[0.95rem] text-neutral-600 dark:text-neutral-300 mt-1">{author.title}</p>
                )}
                {author.institution && (
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">{author.institution}</p>
                )}
            </div>

            <div className="flex flex-col items-center lg:items-start gap-1.5 relative">
                {social.email && (
                    <a
                        href={`mailto:${social.email}`}
                        className="group inline-flex items-center gap-2 text-[0.875rem] text-neutral-600 dark:text-neutral-400 hover:text-primary dark:hover:text-neutral-100 transition-colors duration-150"
                        aria-label={messages.profile.email}
                    >
                        <EnvelopeIcon className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500 group-hover:text-accent transition-colors" />
                        <span>{social.email}</span>
                    </a>
                )}
                {social.github && (
                    <a
                        href={social.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 text-[0.875rem] text-neutral-600 dark:text-neutral-400 hover:text-primary dark:hover:text-neutral-100 transition-colors duration-150"
                        aria-label="GitHub"
                    >
                        <Github className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500 group-hover:text-accent transition-colors" />
                        <span>GitHub</span>
                    </a>
                )}

                {socialLinks.length > 0 && (
                    <div className="flex items-center gap-2 pt-1">
                        {socialLinks.map((link) => {
                            const IconComponent = link.icon;
                            if (link.isLocation) {
                                return (
                                    <div key={link.name} className="relative">
                                        <button
                                            onMouseEnter={() => {
                                                if (!isAddressPinned) setShowAddress(true);
                                                setLastClickedTooltip('address');
                                            }}
                                            onMouseLeave={() => !isAddressPinned && setShowAddress(false)}
                                            onClick={() => {
                                                setIsAddressPinned(!isAddressPinned);
                                                setShowAddress(!isAddressPinned);
                                                setLastClickedTooltip('address');
                                            }}
                                            className={`p-1.5 transition-colors duration-150 ${isAddressPinned
                                                ? 'text-accent'
                                                : 'text-neutral-500 dark:text-neutral-400 hover:text-accent'
                                                }`}
                                            aria-label={link.name}
                                        >
                                            {isAddressPinned ? (
                                                <MapPinSolidIcon className="h-4 w-4" />
                                            ) : (
                                                <MapPinIcon className="h-4 w-4" />
                                            )}
                                        </button>

                                        <AnimatePresence>
                                            {(showAddress || isAddressPinned) && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 8 }}
                                                    animate={{ opacity: 1, y: -8 }}
                                                    exit={{ opacity: 0, y: -12 }}
                                                    className={`absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full bg-neutral-800 text-white px-4 py-3 rounded-lg text-xs shadow-lg max-w-[calc(100vw-2rem)] sm:max-w-none sm:whitespace-nowrap ${lastClickedTooltip === 'address' ? 'z-20' : 'z-10'}`}
                                                    onMouseEnter={() => {
                                                        if (!isAddressPinned) setShowAddress(true);
                                                        setLastClickedTooltip('address');
                                                    }}
                                                    onMouseLeave={() => !isAddressPinned && setShowAddress(false)}
                                                >
                                                    <div className="text-center">
                                                        <div className="flex items-center justify-center space-x-2 mb-1">
                                                            <p className="font-semibold">{messages.profile.workAddress}</p>
                                                            {!isAddressPinned && (
                                                                <div className="flex items-center space-x-0.5 text-xs text-neutral-400">
                                                                    <Pin className="h-2.5 w-2.5" />
                                                                    <span className="hidden sm:inline">{messages.profile.click}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        {social.location_details?.map((line, i) => (
                                                            <p key={i} className="break-words">{line}</p>
                                                        ))}
                                                        {social.location_url && (
                                                            <div className="mt-2 flex justify-center">
                                                                <a
                                                                    href={social.location_url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center space-x-1.5 bg-accent hover:bg-accent-dark text-white px-2.5 py-1 rounded text-xs font-medium transition-colors"
                                                                >
                                                                    <MapPinIcon className="h-3.5 w-3.5" />
                                                                    <span>{messages.profile.googleMap}</span>
                                                                </a>
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            }
                            return (
                                <a
                                    key={link.name}
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 text-neutral-500 dark:text-neutral-400 hover:text-accent transition-colors duration-150"
                                    aria-label={link.name}
                                >
                                    <IconComponent className="h-4 w-4" />
                                </a>
                            );
                        })}
                    </div>
                )}
            </div>

            {status && (
                <div className="w-full max-w-xs lg:max-w-none mt-5 lg:border-l-2 lg:border-accent/65 lg:pl-3.5 text-[0.875rem] leading-relaxed text-neutral-700 dark:text-neutral-300">
                    <ReactMarkdown
                        components={{
                            p: ({ children }) => <p className="m-0">{children}</p>,
                            a: ({ href, children }) => {
                                const isMailto = href?.startsWith('mailto:');
                                return (
                                    <a
                                        href={href}
                                        target={isMailto ? undefined : '_blank'}
                                        rel={isMailto ? undefined : 'noopener noreferrer'}
                                        className="text-primary underline decoration-neutral-300 dark:decoration-neutral-600 underline-offset-4 hover:text-accent hover:decoration-accent transition-colors duration-150"
                                    >
                                        {children}
                                    </a>
                                );
                            },
                        }}
                    >
                        {status}
                    </ReactMarkdown>
                </div>
            )}

            {researchInterests && researchInterests.length > 0 && (
                <div className="w-full max-w-xs lg:max-w-none pt-5 mt-6 border-t border-neutral-200/80 dark:border-neutral-800/80">
                    <h2 className="text-[11px] font-sans font-medium uppercase tracking-[0.12em] text-neutral-400 dark:text-neutral-500 mb-3">
                        {messages.profile.researchInterests}
                    </h2>
                    <ul className="space-y-1.5 text-[0.875rem] text-neutral-700 dark:text-neutral-300 leading-snug">
                        {researchInterests.map((interest, index) => (
                            <li key={index}>{interest}</li>
                        ))}
                    </ul>
                </div>
            )}

            {features.enable_likes && (
                <div className="mt-6">
                    <button
                        onClick={handleLike}
                        className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md font-medium text-xs transition-colors duration-150 ${hasLiked
                            ? 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400'
                            : 'border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-red-300 hover:text-red-600 cursor-pointer'
                            }`}
                    >
                        {hasLiked ? (
                            <HeartSolidIcon className="h-3.5 w-3.5" />
                        ) : (
                            <HeartIcon className="h-3.5 w-3.5" />
                        )}
                        <span>{hasLiked ? messages.profile.liked : messages.profile.like}</span>
                    </button>
                    {showThanks && (
                        <p className="mt-1.5 text-xs text-accent">{messages.profile.thanks}</p>
                    )}
                </div>
            )}
        </aside>
    );
}
