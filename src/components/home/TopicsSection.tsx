'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export interface TopicPaper {
    title: string;
    authors?: string;
    venue?: string;
    url?: string;
    comment?: string;
}

export interface TopicItem {
    id: string;
    title: string;
    intro?: string;
    papers?: TopicPaper[];
}

interface TopicsSectionProps {
    title?: string;
    intro?: string;
    topics: TopicItem[];
}

export default function TopicsSection({ title, intro, topics }: TopicsSectionProps) {
    const [openIds, setOpenIds] = useState<string[]>([]);

    if (!topics.length) {
        return null;
    }

    const toggleTopic = (id: string) => {
        setOpenIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    return (
        <section>
            <div className="mb-3 pb-2 border-b border-neutral-200/80 dark:border-neutral-800/80">
                {title && (
                    <h2 className="text-[1.35rem] font-serif font-medium tracking-tight text-primary leading-snug">
                        {title}
                    </h2>
                )}
                {intro && (
                    <p className="text-[0.83rem] text-neutral-500 dark:text-neutral-400 mt-0.5">
                        {intro}
                    </p>
                )}
            </div>

            <div className="divide-y divide-neutral-200/60 dark:divide-neutral-800/60">
                {topics.map((topic) => {
                    const papers = topic.papers || [];
                    const hasContent = papers.length > 0 || Boolean(topic.intro?.trim());
                    const isOpen = openIds.includes(topic.id);
                    const panelId = `topic-panel-${topic.id}`;

                    return (
                        <div key={topic.id} id={`topic-${topic.id}`}>
                            <button
                                type="button"
                                onClick={() => hasContent && toggleTopic(topic.id)}
                                aria-expanded={hasContent ? isOpen : undefined}
                                aria-controls={hasContent ? panelId : undefined}
                                disabled={!hasContent}
                                className={`w-full flex items-center justify-between gap-4 py-2.5 text-left group ${
                                    hasContent ? 'cursor-pointer' : 'cursor-default'
                                }`}
                            >
                                <span className="flex items-center gap-3 min-w-0">
                                    <span
                                        className={`inline-block w-[5px] h-[5px] rounded-full shrink-0 transition-colors duration-150 ${
                                            isOpen
                                                ? 'bg-accent'
                                                : 'bg-accent/65 group-hover:bg-accent'
                                        }`}
                                        aria-hidden="true"
                                    />
                                    <span
                                        className={`text-[0.95rem] leading-[1.6] transition-colors duration-150 ${
                                            isOpen
                                                ? 'text-primary font-medium'
                                                : 'text-neutral-700 dark:text-neutral-300 group-hover:text-primary'
                                        }`}
                                    >
                                        {topic.title}
                                    </span>
                                </span>

                                {hasContent && (
                                    <span className="inline-flex items-center gap-1.5 shrink-0 text-neutral-400 dark:text-neutral-500 group-hover:text-accent transition-colors duration-150">
                                        <span className="font-mono text-[11px] tabular-nums">
                                            {papers.length}
                                        </span>
                                        <ChevronRight
                                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                                isOpen ? 'rotate-90 text-accent' : ''
                                            }`}
                                            aria-hidden="true"
                                        />
                                    </span>
                                )}
                            </button>

                            <AnimatePresence initial={false}>
                                {isOpen && hasContent && (
                                    <motion.div
                                        id={panelId}
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
                                        className="overflow-hidden"
                                    >
                                        <div className="pl-4 ml-[2px] border-l border-neutral-200/80 dark:border-neutral-800/80 pt-1 pb-3.5 space-y-3">
                                            {topic.intro?.trim() && (
                                                <p className="text-[0.85rem] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                                                    {topic.intro}
                                                </p>
                                            )}

                                            {papers.length > 0 && (
                                                <ul className="space-y-3">
                                                    {papers.map((paper, index) => {
                                                        const url = paper.url || '';
                                                        const isSameOrigin =
                                                            !url ||
                                                            url.startsWith('/') ||
                                                            url.startsWith('#') ||
                                                            /^https?:\/\/jiahao116\.github\.io(\/|$)/i.test(url);
                                                        const isExternal = Boolean(url) && !isSameOrigin;
                                                        const comment = paper.comment?.trim();

                                                        return (
                                                            <li key={`${paper.title}-${index}`}>
                                                                <div className="text-[0.98rem] font-serif font-medium leading-snug text-primary">
                                                                    {url ? (
                                                                        <a
                                                                            href={url}
                                                                            target={isExternal ? '_blank' : undefined}
                                                                            rel={isExternal ? 'noopener noreferrer' : undefined}
                                                                            className="group/link inline text-primary hover:text-accent transition-colors duration-150"
                                                                        >
                                                                            <span className="underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-[4px] decoration-[1px] group-hover/link:decoration-accent transition-colors duration-150">
                                                                                {paper.title}
                                                                            </span>
                                                                            {isExternal && (
                                                                                <span
                                                                                    className="inline-block ml-1 font-sans text-xs text-neutral-400 group-hover/link:text-accent transition-colors duration-150"
                                                                                    aria-hidden="true"
                                                                                >
                                                                                    ↗
                                                                                </span>
                                                                            )}
                                                                        </a>
                                                                    ) : (
                                                                        paper.title
                                                                    )}
                                                                </div>

                                                                {(paper.authors || paper.venue) && (
                                                                    <p className="text-[0.82rem] text-neutral-500 dark:text-neutral-400 leading-relaxed mt-0.5">
                                                                        {paper.authors}
                                                                        {paper.authors && paper.venue && (
                                                                            <span className="mx-1.5 text-neutral-300 dark:text-neutral-600">
                                                                                ·
                                                                            </span>
                                                                        )}
                                                                        {paper.venue && (
                                                                            <span className="italic font-serif text-[0.88rem] text-neutral-600 dark:text-neutral-400">
                                                                                {paper.venue}
                                                                            </span>
                                                                        )}
                                                                    </p>
                                                                )}

                                                                {comment && (
                                                                    <div className="mt-1.5 pl-3 border-l-2 border-accent/55 text-[0.875rem] text-neutral-600 dark:text-neutral-400 leading-[1.68]">
                                                                        <ReactMarkdown
                                                                            remarkPlugins={[remarkMath]}
                                                                            rehypePlugins={[rehypeKatex]}
                                                                            components={{
                                                                                p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
                                                                                strong: ({ children }) => <strong className="font-medium text-primary">{children}</strong>,
                                                                                em: ({ children }) => <em className="italic font-serif text-[1.03em] text-neutral-700 dark:text-neutral-300">{children}</em>,
                                                                            }}
                                                                        >
                                                                            {comment}
                                                                        </ReactMarkdown>
                                                                    </div>
                                                                )}
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
