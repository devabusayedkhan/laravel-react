import {
    useRef,
    type MouseEvent as ReactMouseEvent,
    type PointerEvent as ReactPointerEvent,
    type ReactNode,
    type WheelEvent as ReactWheelEvent,
} from 'react';
import { cn } from '@/lib/utils';

type XscrollProps = {
    children: ReactNode;
    className?: string;
    contentClassName?: string;
    wheelSpeed?: number;
    dragThreshold?: number;
};

export default function Xscroll({
    children,
    className,
    contentClassName,
    wheelSpeed = 1,
    dragThreshold = 5,
}: XscrollProps) {
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const isDraggingRef = useRef(false);
    const hasDraggedRef = useRef(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);

    const handleWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
        const container = event.currentTarget;

        if (container.scrollWidth <= container.clientWidth) return;

        const scrollAmount =
            Math.abs(event.deltaX) > Math.abs(event.deltaY)
                ? event.deltaX
                : event.deltaY;

        event.preventDefault();
        container.scrollLeft += scrollAmount * wheelSpeed;
    };

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;

        const container = event.currentTarget;

        isDraggingRef.current = true;
        hasDraggedRef.current = false;
        startXRef.current = event.clientX;
        scrollLeftRef.current = container.scrollLeft;

        container.setPointerCapture(event.pointerId);
        container.classList.add('cursor-grabbing');
    };

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!isDraggingRef.current) return;

        const container = event.currentTarget;
        const distance = event.clientX - startXRef.current;

        if (Math.abs(distance) > dragThreshold) {
            hasDraggedRef.current = true;
        }

        container.scrollLeft = scrollLeftRef.current - distance;
    };

    const stopDragging = (event: ReactPointerEvent<HTMLDivElement>) => {
        const container = event.currentTarget;

        isDraggingRef.current = false;
        container.classList.remove('cursor-grabbing');

        if (container.hasPointerCapture(event.pointerId)) {
            container.releasePointerCapture(event.pointerId);
        }
    };

    const handleClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
        if (!hasDraggedRef.current) return;

        event.preventDefault();
        event.stopPropagation();

        hasDraggedRef.current = false;
    };

    return (
        <div
            ref={scrollRef}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
            onPointerLeave={(event) => {
                if (isDraggingRef.current) {
                    stopDragging(event);
                }
            }}
            onClickCapture={handleClickCapture}
            className={cn(
                'relative cursor-grab overflow-x-auto overflow-y-hidden scroll-smooth overscroll-x-contain select-none',
                '[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
                className,
            )}
        >
            <div className={contentClassName}>{children}</div>
        </div>
    );
}



// use -------------------------------
 <Xscroll contentClassName="pb-1">
    <div className="relative grid grid-flow-col auto-cols-[calc((100%-60px)/6)] gap-3 [perspective:1200px] md:auto-cols-[calc((100%-84px)/8)] lg:auto-cols-[calc((100%-132px)/12)]">
        {/* ...tems or map loop */}
    </div>
 </Xscroll>