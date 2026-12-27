import { useEffect, useRef } from 'react';
import Heart from './Heart';
import './CursorHeart.css';

const SIZE = 26;
const GAP = 14; // jarak dari ujung kursor, supaya tidak menutupi yang mau diklik

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

const CursorHeart = () => {
    const bodyRef = useRef<HTMLDivElement>(null);
    const shineRef = useRef<SVGPathElement>(null);

    useEffect(() => {
        const body = bodyRef.current!;
        const shine = shineRef.current!;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let x = 0, y = 0, targetX = 0, targetY = 0;
        let frame = 0, last = 0;

        const follow = (now: number) => {
            const ease = 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) * 8);
            last = now;
            const dx = targetX - x;
            const dy = targetY - y;
            x += dx * ease;
            y += dy * ease;
            const tilt = clamp(dx * 0.08, 12);
            body.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt}deg)`;
            // Kilaunya meluncur melawan kemiringan, seperti pantulan lampu di permukaan licin
            shine.style.transform = `rotate(${tilt * -2.5}deg)`;
            // Berhenti begitu sampai, supaya tidak ada kerja saat kursor diam
            frame = Math.abs(dx) + Math.abs(dy) > 0.3 ? requestAnimationFrame(follow) : 0;
        };

        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            targetX = Math.min(e.clientX + GAP, window.innerWidth - SIZE);
            targetY = Math.min(e.clientY + GAP, window.innerHeight - SIZE);
            if (!body.dataset.on) {
                x = targetX;
                y = targetY;
            }
            body.dataset.on = 'true';
            if (!frame) {
                last = performance.now();
                frame = requestAnimationFrame(follow);
            }
        };
        const onLeave = () => { delete body.dataset.on; };

        const root = document.documentElement;
        window.addEventListener('pointermove', onMove, { passive: true });
        root.addEventListener('pointerleave', onLeave);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('pointermove', onMove);
            root.removeEventListener('pointerleave', onLeave);
        };
    }, []);

    return (
        <div className="cursor-heart" ref={bodyRef} style={{ width: SIZE }} aria-hidden="true">
            <Heart fill="url(#cursorHeart)" />
            <svg viewBox="0 0 32 30" fill="#fff">
                <radialGradient id="cursorHeart" cx="0.3" cy="0.16" r="1">
                    <stop stopColor="#ffc4da" />
                    <stop offset="0.28" stopColor="#ff6b9d" />
                    <stop offset="0.62" stopColor="#f02468" />
                    <stop offset="1" stopColor="#c20a4c" />
                </radialGradient>
                <path ref={shineRef} opacity="0.92" d="M3 9.4C2.9 5.7 5.4 3 8.5 3c2 0 3.7 0.9 4.9 2.5-2.5-0.7-4.8-0.3-6.5 1.2C5.4 8 4.7 9.7 4.5 11.7 3.6 11.1 3.1 10.3 3 9.4z" />
                <ellipse cx="23.8" cy="4.3" rx="2.5" ry="1.05" transform="rotate(14 23.8 4.3)" opacity="0.6" />
                <path fill="none" stroke="#ffc2d8" strokeWidth="1.1" strokeLinecap="round" opacity="0.75" d="M29.9 10.6c-0.9 5-5.2 7.9-9.1 11.4" />
            </svg>
        </div>
    );
};

export default CursorHeart;
