'use client';

import * as React from 'react';
import {
    Bold,
    Heading2,
    Italic,
    List,
    ListOrdered,
    RemoveFormatting,
    Underline,
} from 'lucide-react';

type SkEditorProps = {
    id?: string;
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
    minHeight?: number;
    maxHeight?: number;
    disabled?: boolean;
};

type ToolbarButtonProps = {
    label: string;
    active?: boolean;
    onPress: () => void;
    children: React.ReactNode;
};

type ToolbarState = {
    bold: boolean;
    italic: boolean;
    underline: boolean;
    unorderedList: boolean;
    orderedList: boolean;
    h2: boolean;
    textColor: string;
    backgroundColor: string;
    fontSize: string;
};

const EMPTY_HTML_VALUES = new Set([
    '',
    '<br>',
    '<div><br></div>',
    '<p><br></p>',
]);

const DEFAULT_TEXT_COLOR = '#111827';
const DEFAULT_BG_COLOR = '#ffffff';
const DEFAULT_FONT_SIZE = '16px';

const FONT_SIZE_OPTIONS = [
    { label: 'Small', value: '14px', commandValue: '3' },
    { label: 'Normal', value: '16px', commandValue: '4' },
    { label: 'Medium', value: '18px', commandValue: '5' },
    { label: 'Large', value: '24px', commandValue: '6' },
];

function normalizeBlockValue(value: string) {
    return String(value || '')
        .replace(/[<>]/g, '')
        .trim()
        .toLowerCase();
}

function isMeaningfullyEmpty(html: string) {
    const normalized = html.replace(/&nbsp;/g, ' ').trim().toLowerCase();

    if (EMPTY_HTML_VALUES.has(normalized)) {
        return true;
    }

    const textOnly = normalized
        .replace(/<br\s*\/?>/gi, '')
        .replace(/<\/(p|div|li|h[1-6])>/gi, ' ')
        .replace(/<[^>]+>/g, '')
        .trim();

    return textOnly.length === 0;
}

function rgbToHex(color: string) {
    if (!color) return DEFAULT_TEXT_COLOR;
    if (color.startsWith('#')) return color;

    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
    if (!match) return DEFAULT_TEXT_COLOR;

    const [, r, g, b, a] = match;
    if (typeof a !== 'undefined' && Number(a) === 0) {
        return DEFAULT_BG_COLOR;
    }

    const toHex = (value: string) => Number(value).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function closestElementFromNode(node: Node | null) {
    if (!node) return null;

    if (node.nodeType === Node.ELEMENT_NODE) {
        return node as HTMLElement;
    }

    return node.parentElement;
}

function ToolbarButton({ label, active, onPress, children }: ToolbarButtonProps) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            onMouseDown={(e) => {
                e.preventDefault();
                onPress();
            }}
            className={[
                'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition',
                active
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-black/10 bg-white text-black hover:bg-black/[0.03] dark:border-white/10 dark:bg-[#171717] dark:text-white dark:hover:bg-white/[0.08]',
            ].join(' ')}
        >
            {children}
        </button>
    );
}

export default function SkEditor({
    id,
    value,
    onChange,
    placeholder = 'Write something...',
    minHeight = 280,
    maxHeight = 420,
    disabled = false,
}: SkEditorProps) {
    const editorRef = React.useRef<HTMLDivElement>(null);
    const savedRangeRef = React.useRef<Range | null>(null);
    const textColorInputRef = React.useRef<HTMLInputElement>(null);
    const bgColorInputRef = React.useRef<HTMLInputElement>(null);

    const [isEmpty, setIsEmpty] = React.useState(() => isMeaningfullyEmpty(value));
    const [active, setActive] = React.useState<ToolbarState>({
        bold: false,
        italic: false,
        underline: false,
        unorderedList: false,
        orderedList: false,
        h2: false,
        textColor: DEFAULT_TEXT_COLOR,
        backgroundColor: DEFAULT_BG_COLOR,
        fontSize: DEFAULT_FONT_SIZE,
    });

    const normalizeEditorHtml = React.useCallback(() => {
        if (!editorRef.current) return '';

        const root = editorRef.current.cloneNode(true) as HTMLDivElement;

        root.querySelectorAll('font').forEach((fontNode) => {
            const span = document.createElement('span');
            const size = fontNode.getAttribute('size');
            const color = fontNode.getAttribute('color');
            const face = fontNode.getAttribute('face');

            if (size) {
                const mapped = FONT_SIZE_OPTIONS.find(
                    (item) => item.commandValue === size,
                )?.value;

                if (mapped) {
                    span.style.fontSize = mapped;
                }
            }

            if (color) {
                span.style.color = color;
            }

            if (face) {
                span.style.fontFamily = face;
            }

            while (fontNode.firstChild) {
                span.appendChild(fontNode.firstChild);
            }

            fontNode.replaceWith(span);
        });

        root.querySelectorAll('span').forEach((span) => {
            const element = span as HTMLSpanElement;
            const style = element.getAttribute('style') || '';
            if (!style.trim() && !element.className.trim()) {
                element.replaceWith(...Array.from(element.childNodes));
            }
        });

        return root.innerHTML;
    }, []);

    const emitChange = React.useCallback(() => {
        if (!editorRef.current) return;

        const normalizedHtml = normalizeEditorHtml();
        if (editorRef.current.innerHTML !== normalizedHtml) {
            editorRef.current.innerHTML = normalizedHtml;
        }

        const nextValue = isMeaningfullyEmpty(normalizedHtml) ? '' : normalizedHtml;
        setIsEmpty(nextValue === '');
        onChange(nextValue);
    }, [normalizeEditorHtml, onChange]);

    const selectionInsideEditor = React.useCallback(() => {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0 || !editorRef.current) {
            return false;
        }

        const node = selection.anchorNode;
        return !!node && editorRef.current.contains(node);
    }, []);

    const saveSelection = React.useCallback(() => {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return;

        const range = selection.getRangeAt(0);
        if (editorRef.current?.contains(range.commonAncestorContainer)) {
            savedRangeRef.current = range.cloneRange();
        }
    }, []);

    const restoreSelection = React.useCallback(() => {
        const selection = window.getSelection();
        if (!selection || !savedRangeRef.current) return;

        selection.removeAllRanges();
        selection.addRange(savedRangeRef.current);
    }, []);

    const syncToolbarState = React.useCallback(() => {
        if (!selectionInsideEditor()) {
            setActive((prev) => ({
                ...prev,
                bold: false,
                italic: false,
                underline: false,
                unorderedList: false,
                orderedList: false,
                h2: false,
            }));
            return;
        }

        const block = normalizeBlockValue(document.queryCommandValue('formatBlock'));
        const selection = window.getSelection();
        const anchorElement = closestElementFromNode(selection?.anchorNode || null);
        const computed = anchorElement ? window.getComputedStyle(anchorElement) : null;

        setActive({
            bold: document.queryCommandState('bold'),
            italic: document.queryCommandState('italic'),
            underline: document.queryCommandState('underline'),
            unorderedList: document.queryCommandState('insertUnorderedList'),
            orderedList: document.queryCommandState('insertOrderedList'),
            h2: block === 'h2',
            textColor: computed ? rgbToHex(computed.color) : DEFAULT_TEXT_COLOR,
            backgroundColor:
                computed && computed.backgroundColor !== 'rgba(0, 0, 0, 0)'
                    ? rgbToHex(computed.backgroundColor)
                    : DEFAULT_BG_COLOR,
            fontSize:
                computed && computed.fontSize
                    ? FONT_SIZE_OPTIONS.find(
                          (item) => item.value === computed.fontSize,
                      )?.value || DEFAULT_FONT_SIZE
                    : DEFAULT_FONT_SIZE,
        });
    }, [selectionInsideEditor]);

    const runCommand = React.useCallback(
        (command: string, commandValue?: string) => {
            if (disabled) return;

            editorRef.current?.focus();
            restoreSelection();

            try {
                document.execCommand('styleWithCSS', false, 'true');
            } catch {
                // ignore unsupported browsers
            }

            document.execCommand(command, false, commandValue);
            saveSelection();
            emitChange();
            syncToolbarState();
        },
        [disabled, emitChange, restoreSelection, saveSelection, syncToolbarState],
    );

    const toggleBlock = React.useCallback(
        (tag: 'h2' | 'p') => {
            const currentBlock = normalizeBlockValue(
                document.queryCommandValue('formatBlock'),
            );
            runCommand('formatBlock', currentBlock === tag ? '<p>' : `<${tag}>`);
        },
        [runCommand],
    );

    const clearFormatting = React.useCallback(() => {
        if (active.unorderedList) {
            runCommand('insertUnorderedList');
        }

        if (active.orderedList) {
            runCommand('insertOrderedList');
        }

        runCommand('removeFormat');
        runCommand('formatBlock', '<p>');
    }, [active.orderedList, active.unorderedList, runCommand]);

    const applyTextColor = React.useCallback(
        (color: string) => {
            runCommand('foreColor', color);
        },
        [runCommand],
    );

    const applyBackgroundColor = React.useCallback(
        (color: string) => {
            const command =
                typeof document.queryCommandSupported === 'function' &&
                document.queryCommandSupported('hiliteColor')
                    ? 'hiliteColor'
                    : 'backColor';

            runCommand(command, color);
        },
        [runCommand],
    );

    const applyFontSize = React.useCallback(
        (cssFontSize: string) => {
            const option = FONT_SIZE_OPTIONS.find((item) => item.value === cssFontSize);
            if (!option) return;
            runCommand('fontSize', option.commandValue);
        },
        [runCommand],
    );

    React.useEffect(() => {
        if (!editorRef.current) return;

        if (editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value || '';
        }

        setIsEmpty(isMeaningfullyEmpty(value));
    }, [value]);

    React.useEffect(() => {
        const handleSelectionChange = () => {
            if (selectionInsideEditor()) {
                saveSelection();
            }
            syncToolbarState();
        };

        document.addEventListener('selectionchange', handleSelectionChange);
        return () => {
            document.removeEventListener('selectionchange', handleSelectionChange);
        };
    }, [saveSelection, selectionInsideEditor, syncToolbarState]);

    React.useEffect(() => {
        try {
            document.execCommand('defaultParagraphSeparator', false, 'p');
            document.execCommand('styleWithCSS', false, 'true');
        } catch {
            // ignore unsupported browsers
        }
    }, []);

    return (
        <div className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#121212]">
            <div className="border-b border-black/10 bg-white/95 px-3 py-3 backdrop-blur dark:border-white/10 dark:bg-[#121212]/95">
                <div className="flex flex-wrap items-center gap-2">
                    <ToolbarButton
                        label="Bold"
                        active={active.bold}
                        onPress={() => runCommand('bold')}
                    >
                        <Bold className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Italic"
                        active={active.italic}
                        onPress={() => runCommand('italic')}
                    >
                        <Italic className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Underline"
                        active={active.underline}
                        onPress={() => runCommand('underline')}
                    >
                        <Underline className="h-4 w-4" />
                    </ToolbarButton>

                    <div className="mx-1 hidden h-6 w-px bg-black/10 dark:bg-white/10 sm:block" />

                    <ToolbarButton
                        label="Heading"
                        active={active.h2}
                        onPress={() => toggleBlock('h2')}
                    >
                        <Heading2 className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Bullet list"
                        active={active.unorderedList}
                        onPress={() => runCommand('insertUnorderedList')}
                    >
                        <List className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Numbered list"
                        active={active.orderedList}
                        onPress={() => runCommand('insertOrderedList')}
                    >
                        <ListOrdered className="h-4 w-4" />
                    </ToolbarButton>

                    <div className="mx-1 hidden h-6 w-px bg-black/10 dark:bg-white/10 sm:block" />

                    <label className="flex h-9 items-center gap-2 rounded-xl border border-black/10 bg-white px-3 text-sm text-black dark:border-white/10 dark:bg-[#171717] dark:text-white">
                        <span className="shrink-0 text-xs font-medium text-black/60 dark:text-white/60">
                            Size
                        </span>
                        <select
                            value={active.fontSize}
                            disabled={disabled}
                            className="bg-transparent outline-none"
                            onChange={(e) => applyFontSize(e.target.value)}
                        >
                            {FONT_SIZE_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    <button
                        type="button"
                        disabled={disabled}
                        className="flex h-9 items-center gap-2 rounded-xl border border-black/10 bg-white px-3 text-sm text-black transition hover:bg-black/[0.03] dark:border-white/10 dark:bg-[#171717] dark:text-white dark:hover:bg-white/[0.08]"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            textColorInputRef.current?.click();
                        }}
                    >
                        <span className="text-xs font-medium text-black/60 dark:text-white/60">
                            Text
                        </span>
                        <span
                            className="h-4 w-4 rounded-full border border-black/10 dark:border-white/10"
                            style={{ backgroundColor: active.textColor }}
                        />
                    </button>
                    <input
                        ref={textColorInputRef}
                        type="color"
                        value={active.textColor}
                        disabled={disabled}
                        className="sr-only"
                        onChange={(e) => applyTextColor(e.target.value)}
                    />

                    <button
                        type="button"
                        disabled={disabled}
                        className="flex h-9 items-center gap-2 rounded-xl border border-black/10 bg-white px-3 text-sm text-black transition hover:bg-black/[0.03] dark:border-white/10 dark:bg-[#171717] dark:text-white dark:hover:bg-white/[0.08]"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            bgColorInputRef.current?.click();
                        }}
                    >
                        <span className="text-xs font-medium text-black/60 dark:text-white/60">
                            Highlight
                        </span>
                        <span
                            className="h-4 w-4 rounded-full border border-black/10 dark:border-white/10"
                            style={{ backgroundColor: active.backgroundColor }}
                        />
                    </button>
                    <input
                        ref={bgColorInputRef}
                        type="color"
                        value={active.backgroundColor}
                        disabled={disabled}
                        className="sr-only"
                        onChange={(e) => applyBackgroundColor(e.target.value)}
                    />

                    <div className="mx-1 hidden h-6 w-px bg-black/10 dark:bg-white/10 sm:block" />

                    <ToolbarButton label="Clear formatting" onPress={clearFormatting}>
                        <RemoveFormatting className="h-4 w-4" />
                    </ToolbarButton>
                </div>
            </div>

            <div
                className="relative overflow-y-auto px-4 py-3"
                style={{ minHeight, maxHeight }}
            >
                {isEmpty && (
                    <div className="pointer-events-none absolute left-4 top-3 text-sm text-black/40 dark:text-white/40">
                        {placeholder}
                    </div>
                )}

                <div
                    id={id}
                    ref={editorRef}
                    contentEditable={!disabled}
                    suppressContentEditableWarning
                    spellCheck
                    className="prose prose-sm max-w-none outline-none dark:prose-invert [&_h2]:mb-3 [&_h2]:mt-0 [&_h2]:text-2xl [&_li]:my-1 [&_ol]:pl-6 [&_p]:my-0 [&_p]:min-h-[1.6em] [&_span]:break-words [&_ul]:pl-6"
                    onInput={() => {
                        saveSelection();
                        emitChange();
                        syncToolbarState();
                    }}
                    onBlur={() => {
                        emitChange();
                        syncToolbarState();
                    }}
                    onFocus={() => {
                        try {
                            document.execCommand('defaultParagraphSeparator', false, 'p');
                            document.execCommand('styleWithCSS', false, 'true');
                        } catch {
                            // ignore unsupported browsers
                        }
                        syncToolbarState();
                    }}
                    onMouseUp={() => {
                        saveSelection();
                        syncToolbarState();
                    }}
                    onKeyUp={() => {
                        saveSelection();
                        syncToolbarState();
                    }}
                    onKeyDown={(e) => {
                        if (e.key !== 'Enter') return;

                        e.preventDefault();

                        if (e.shiftKey) {
                            document.execCommand('insertLineBreak');
                        } else {
                            document.execCommand('insertParagraph');
                        }

                        saveSelection();
                        emitChange();
                    }}
                />
            </div>
        </div>
    );
}



// use case example

import SkEditor from '@/components/SkEditor';

<RichTextEditor
    id="privacy_policy"
    value={form.data.privacy_policy}
    onChange={(html) => form.setData('privacy_policy', html)}
    placeholder="Write your privacy policy"
    minHeight={320}
    maxHeight={420}
/>