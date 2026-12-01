'use client';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export interface EntryItem {
    title: string;
    date?: string;
    url?: string;
    description?: string;
}

interface EntrySectionProps {
    title?: string;
    intro?: string;
    entries: EntryItem[];
}

export default function EntrySection({ title, intro, entries }: EntrySectionProps) {
    return (
        <section>
            <div className="mb-6 pb-2.5 border-b border-neutral-200/80 dark:border-neutral-800/80">
                {title && (
                    <h2 className="text-[1.4rem] font-serif font-medium tracking-tight text-primary leading-snug">
                        {title}
                    </h2>
                )}
                {intro && (
                    <p className="text-[0.85rem] text-neutral-500 dark:text-neutral-400 mt-1">
                        {intro}
                    </p>
                )}
            </div>

            <div className="space-y-7">
                {entries.map((entry, index) => {
                    const url = entry.url || '';
                    const isSameOrigin =
                        !url ||
                        url.startsWith('/') ||
                        url.startsWith('#') ||
                        /^https?:\/\/jiahao116\.github\.io(\/|$)/i.test(url);
                    const isExternal = Boolean(url) && !isSameOrigin;
                    const isPdfOrDrive = /drive\.google\.com|\.pdf($|\?)/i.test(url);

                    return (
                        <article key={`${entry.title}-${index}`}>
                            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6 mb-2">
                                <h3 className="text-[1.12rem] font-serif font-medium leading-snug text-primary">
                                    {url ? (
                                        <a
                                            href={url}
                                            target={isExternal ? '_blank' : undefined}
                                            rel={isExternal ? 'noopener noreferrer' : undefined}
                                            className="group inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 text-primary hover:text-accent transition-colors duration-150"
                                        >
                                            <span className="underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-[5px] decoration-[1px] group-hover:decoration-accent transition-colors duration-150">
                                                {entry.title}
                                            </span>
                                            {isPdfOrDrive ? (
                                                <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded border border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 group-hover:border-accent/40 group-hover:text-accent transition-colors duration-150">
                                                    PDF ↗
                                                </span>
                                            ) : isExternal ? (
                                                <span className="font-sans text-xs text-neutral-400 group-hover:text-accent transition-colors duration-150" aria-hidden="true">
                                                    ↗
                                                </span>
                                            ) : null}
                                        </a>
                                    ) : (
                                        entry.title
                                    )}
                                </h3>
                                {entry.date && (
                                    <time className="font-mono text-xs text-neutral-400 dark:text-neutral-500 tabular-nums shrink-0">
                                        {entry.date}
                                    </time>
                                )}
                            </div>
                            {entry.description && (
                                <div className="text-[0.925rem] text-neutral-600 dark:text-neutral-400 leading-[1.72]">
                                    <ReactMarkdown
                                        remarkPlugins={[remarkMath]}
                                        rehypePlugins={[rehypeKatex]}
                                        components={{
                                            p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                            strong: ({ children }) => <strong className="font-medium text-primary">{children}</strong>,
                                            em: ({ children }) => <em className="italic font-serif text-[1.03em] text-neutral-700 dark:text-neutral-300">{children}</em>,
                                        }}
                                    >
                                        {entry.description}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
