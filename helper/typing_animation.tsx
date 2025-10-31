// resources/js/conponent/helper/TypingAnimation

import { useEffect, useRef, useState } from 'react';

interface Word {
    text: string;
    className?: string;
}

interface TypingAnimationProps {
    words: Word[];
    delayBetweenWords?: number;
}

export default function TypingAnimation({
    words,
    delayBetweenWords = 3000,
}: TypingAnimationProps) {
    const [index, setIndex] = useState(0);
    const [width, setWidth] = useState(0);
    const textRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        // show current word
        const showTimeout = setTimeout(() => {
            if (textRef.current) {
                setWidth(textRef.current.scrollWidth);
            }
        }, 100);

        // move to next word
        const nextTimeout = setTimeout(() => {
            setWidth(0);
            setTimeout(
                () => setIndex((prev) => (prev + 1) % words.length),
                600,
            );
        }, delayBetweenWords);

        return () => {
            clearTimeout(showTimeout);
            clearTimeout(nextTimeout);
        };
    }, [index, words, delayBetweenWords]);

    return (
        <h2 className="text-md relative flex overflow-hidden font-bold whitespace-nowrap md:text-2xl">
            a&nbsp;
            <span
                ref={textRef}
                className="inline-block overflow-hidden whitespace-nowrap transition-[width] duration-700 ease-in-out"
                style={{ width: `${width}px` }}
            >
                {words[index].text}
            </span>
            <span className="ml-1 animate-pulse border-r-4 border-orange-500"></span>
        </h2>
    );
}


//  Use case----------------------------

    // const words = data.map((item) => ({ text: item.tagline }));
    // ------ or --------
    const words = [
  { text: "Full Stack Developer" },
  { text: "Laravel & React Expert" },
  { text: "WordPress Customizer" },
  { text: "UI/UX Enthusiast" },
  { text: "Problem Solver" },
];


<TypingAnimation words={words} />