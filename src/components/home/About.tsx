'use client';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { useMessages } from '@/lib/i18n/useMessages';

interface AboutProps {
    content: string;
    title?: string;
}

export default function About({ content, title }: AboutProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.about;

    return (
        <section>
            <h2 className="text-[1.4rem] font-serif font-medium tracking-tight text-primary mb-4">{resolvedTitle}</h2>
            <div className="text-[0.95rem] text-neutral-600 dark:text-neutral-400 leading-[1.72]">
                <ReactMarkdown
                    remarkPlugins={[remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                    components={{
                        h1: ({ children }) => <h1 className="text-2xl font-serif font-medium text-primary mt-8 mb-4">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-xl font-serif font-medium text-primary mt-8 mb-4 border-b border-neutral-200 dark:border-neutral-800 pb-2">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-lg font-medium text-primary mt-6 mb-3">{children}</h3>,
                        p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
                        ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-1 ml-4">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-1 ml-4">{children}</ol>,
                        li: ({ children }) => <li className="mb-1">{children}</li>,
                        a: ({ ...props }) => (
                            <a
                                {...props}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-4 hover:text-accent hover:decoration-accent transition-colors duration-150"
                            />
                        ),
                        blockquote: ({ children }) => (
                            <blockquote className="border-l-2 border-accent/60 pl-4 italic my-4 text-neutral-600 dark:text-neutral-400">
                                {children}
                            </blockquote>
                        ),
                        strong: ({ children }) => <strong className="font-medium text-primary">{children}</strong>,
                        em: ({ children }) => <em className="italic font-serif text-[1.03em]">{children}</em>,
                    }}
                >
                    {content}
                </ReactMarkdown>
            </div>
        </section>
    );
}
