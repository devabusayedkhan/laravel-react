import { Info } from 'lucide-react';
import type { ReactNode } from 'react';

export function LabelInfo({
    children,
    info,
    required,
    className,
}: {
    children?: ReactNode;
    info: string;
    required?: boolean;
    className?: string;
}) {
    return (
        <div className="mb-1.5 flex items-center gap-1.5">
            <label
                className={`block text-zinc-700 dark:text-zinc-200 ${className || ''}`}
            >
                {children}
                {required && <span className="ml-0.5 text-red-500">*</span>}
            </label>

            <div className="group relative inline-flex">
                <button
                    type="button"
                    tabIndex={0}
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full text-zinc-400 transition hover:text-blue-600 focus:outline-none dark:text-zinc-500 dark:hover:text-blue-400"
                    aria-label={`${children} info`}
                >
                    <Info className="h-3.5 w-3.5" />
                </button>

                <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-600 opacity-0 shadow-lg transition duration-200 group-focus-within:opacity-100 group-hover:opacity-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    <div className="absolute top-full left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r border-b border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900" />
                    {info}
                </div>
            </div>
        </div>
    );
}
