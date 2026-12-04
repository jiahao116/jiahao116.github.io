'use client';

interface TopicsSectionProps {
    title?: string;
    intro?: string;
    topics: string[];
}

export default function TopicsSection({ title, intro, topics }: TopicsSectionProps) {
    if (!topics.length) {
        return null;
    }

    return (
        <section>
            <div className="mb-4 pb-2 border-b border-neutral-200/80 dark:border-neutral-800/80">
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

            <ul className="space-y-2 text-[0.95rem] text-neutral-700 dark:text-neutral-300 leading-[1.65]">
                {topics.map((topic, index) => (
                    <li key={`${topic}-${index}`} className="flex items-start gap-3">
                        <span
                            className="inline-block w-[5px] h-[5px] rounded-full bg-accent/70 shrink-0 mt-[10px]"
                            aria-hidden="true"
                        />
                        <span>{topic}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
