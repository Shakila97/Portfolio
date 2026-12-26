"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface DotCanvasProps {
    /** Accessible description of what the dots show */
    label: string;
    /** Word to draw. Ignored when `src` is set. */
    text?: string;
    /** Image to draw as a halftone. Remote hosts must allow CORS. */
    src?: string;
    /** Distance between dots in CSS pixels */
    cell?: number;
    /** Distance between dots on canvases narrower than 640px */
    cellSmall?: number;
    /** Dots swell and warm up near the pointer */
    interactive?: boolean;
    /** Called when `src` cannot be loaded or read */
    onError?: () => void;
    className?: string;
}

const UNLIT = "#3a3450";
const WARM = "#77598a";
const LIT = "#cfc8e8";
const HOT = "#ff7a59";
const POINTER_RADIUS = 95;

/** Dark violet to near-white, used when dots are too small to vary in size */
const SHADES = Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    const mix = (from: number, to: number) => Math.round(from + (to - from) * t);
    return `rgb(${mix(37, 244)}, ${mix(31, 241)}, ${mix(53, 255)})`;
});

/** Brightness (0-1) for every cell of a word fitted to the grid */
function sampleText(text: string, cols: number, rows: number, family: string) {
    const out = new Float32Array(cols * rows);
    const canvas = document.createElement("canvas");
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx || !text.trim()) return out;

    ctx.font = `700 100px ${family}`;
    const box = ctx.measureText(text);
    const inkHeight = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
    const scale = Math.min((cols * 0.88) / box.width, (rows * 0.74) / inkHeight);
    ctx.font = `700 ${100 * scale}px ${family}`;
    ctx.fillStyle = "#fff";
    ctx.fillText(
        text,
        (cols - box.width * scale) / 2,
        (rows - inkHeight * scale) / 2 + box.actualBoundingBoxAscent * scale
    );

    const { data } = ctx.getImageData(0, 0, cols, rows);
    for (let i = 0; i < out.length; i++) {
        // Steepen the antialiased edge so letters stay crisp
        out[i] = Math.min(1, Math.max(0, (data[i * 4 + 3] / 255 - 0.25) * 2));
    }
    return out;
}

/** Brightness (0-1) for every cell of an image that covers the grid */
function sampleImage(image: HTMLImageElement, cols: number, rows: number) {
    const out = new Float32Array(cols * rows);
    const canvas = document.createElement("canvas");
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return out;

    const scale = Math.max(cols / image.naturalWidth, rows / image.naturalHeight);
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, (cols - w) / 2, (rows - h) / 2, w, h);

    const { data } = ctx.getImageData(0, 0, cols, rows);
    for (let i = 0; i < out.length; i++) {
        const p = i * 4;
        const luma = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
        out[i] = (luma / 255) * (data[p + 3] / 255);
    }
    // Stretch the levels, then pull the average towards mid-tone,
    // so dark photos and bright screenshots both keep their detail
    const sorted = Float32Array.from(out).sort();
    const black = sorted[Math.floor(out.length * 0.03)] ?? 0;
    const range = (sorted[Math.floor(out.length * 0.995)] ?? 1) - black || 1;
    let mean = 0;
    for (let i = 0; i < out.length; i++) {
        out[i] = Math.min(1, Math.max(0, (out[i] - black) / range));
        mean += out[i] / out.length;
    }
    const gamma = Math.min(2.8, Math.max(0.75, Math.log(0.38) / Math.log(Math.min(0.95, Math.max(0.05, mean)))));
    return out.map((value) => Math.pow(value, gamma));
}

/**
 * Draws a word or an image as a dot matrix.
 * Frames are only requested while dots are changing, so an idle page costs nothing.
 * With reduced motion, words and images appear at once and the pointer glow has no trail.
 */
export function DotCanvas({
    label,
    text = "",
    src,
    cell = 11,
    cellSmall = 7,
    interactive = true,
    onError,
    className,
}: DotCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const textRef = useRef(text);
    const errorRef = useRef(onError);
    const refreshRef = useRef<() => void>(() => {});

    useEffect(() => {
        errorRef.current = onError;
    }, [onError]);

    useEffect(() => {
        textRef.current = text;
        refreshRef.current();
    }, [text]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let size = cell;
        let cols = 0;
        let rows = 0;
        let level = new Float32Array(0);
        let target = new Float32Array(0);
        let heat = new Float32Array(0);
        let speed = new Float32Array(0);
        let image: HTMLImageElement | null = null;
        let pointer: { x: number; y: number } | null = null;
        let frame = 0;
        let onScreen = false;
        let disposed = false;

        // Fine grids shade each dot instead of resizing it, which keeps photos detailed
        const drawFine = () => {
            const shades: number[][] = SHADES.map(() => []);
            const hot: number[] = [];
            for (let i = 0; i < level.length; i++) {
                if (heat[i] > 0.3 && level[i] > 0.12) hot.push(i);
                else shades[Math.round(level[i] * (SHADES.length - 1))].push(i);
            }
            const dot = size * 0.8;
            const fill = (cells: number[], color: string) => {
                ctx.fillStyle = color;
                for (const i of cells) ctx.fillRect((i % cols) * size, Math.floor(i / cols) * size, dot, dot);
            };
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            // Shade 0 is empty background, left clear so no box shows around the picture
            shades.forEach((cells, shade) => shade > 0 && fill(cells, SHADES[shade]));
            fill(hot, HOT);
        };

        const draw = () => {
            if (size < 4) return drawFine();
            const paths = { [UNLIT]: new Path2D(), [WARM]: new Path2D(), [LIT]: new Path2D(), [HOT]: new Path2D() };
            for (let i = 0; i < level.length; i++) {
                const x = ((i % cols) + 0.5) * size;
                const y = (Math.floor(i / cols) + 0.5) * size;
                const r = Math.min(0.48, 0.1 + level[i] * 0.3 + heat[i] * 0.2) * size;
                const lit = level[i] > 0.12;
                const color = lit ? (heat[i] > 0.3 ? HOT : LIT) : heat[i] > 0.3 ? WARM : UNLIT;
                paths[color].moveTo(x + r, y);
                paths[color].arc(x, y, r, 0, Math.PI * 2);
            }
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (const [color, path] of Object.entries(paths)) {
                ctx.fillStyle = color;
                ctx.fill(path);
            }
        };

        const step = () => {
            frame = 0;
            let moving = false;
            for (let i = 0; i < level.length; i++) {
                const gap = target[i] - level[i];
                if (Math.abs(gap) > 0.01) {
                    level[i] += gap * speed[i];
                    moving = true;
                } else {
                    level[i] = target[i];
                }

                let warmth = 0;
                if (pointer) {
                    const dx = ((i % cols) + 0.5) * size - pointer.x;
                    const dy = (Math.floor(i / cols) + 0.5) * size - pointer.y;
                    warmth = Math.max(0, 1 - Math.hypot(dx, dy) / POINTER_RADIUS);
                }
                const next = still ? warmth : Math.max(warmth, heat[i] * 0.93);
                const settled = next < 0.01 ? 0 : next;
                if (Math.abs(settled - heat[i]) > 0.002) moving = true;
                heat[i] = settled;
            }
            draw();
            if (moving) wake();
        };

        const wake = () => {
            if (!frame && onScreen && !disposed) frame = requestAnimationFrame(step);
        };

        const retarget = () => {
            if (!cols || !rows) return;
            if (src) {
                if (!image) return;
                try {
                    target = sampleImage(image, cols, rows);
                } catch {
                    errorRef.current?.();
                    return;
                }
            } else {
                target = sampleText(textRef.current, cols, rows, getComputedStyle(canvas).fontFamily);
            }
            if (still) {
                level.set(target);
                draw();
            } else {
                wake();
            }
        };
        refreshRef.current = retarget;

        const resize = () => {
            const { clientWidth: width, clientHeight: height } = canvas;
            if (!width || !height) return;
            // Whole number of dots across, so the grid never clips at the edge
            cols = Math.round(width / (width < 640 ? cellSmall : cell));
            size = width / cols;
            rows = Math.floor(height / size);
            const count = cols * rows;
            level = new Float32Array(count);
            target = new Float32Array(count);
            heat = new Float32Array(count);
            speed = Float32Array.from({ length: count }, () => 0.05 + Math.random() * 0.16);

            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            draw();
            retarget();
        };

        const onMove = (event: PointerEvent) => {
            const box = canvas.getBoundingClientRect();
            pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
            wake();
        };
        const onLeave = () => {
            pointer = null;
            wake();
        };

        const sizeObserver = new ResizeObserver(resize);
        sizeObserver.observe(canvas);
        const viewObserver = new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            wake();
        });
        viewObserver.observe(canvas);

        if (interactive) {
            canvas.addEventListener("pointermove", onMove);
            canvas.addEventListener("pointerleave", onLeave);
            canvas.addEventListener("pointercancel", onLeave);
        }

        if (src) {
            const loading = new Image();
            loading.crossOrigin = "anonymous";
            loading.onload = () => {
                if (disposed) return;
                image = loading;
                retarget();
            };
            loading.onerror = () => {
                if (!disposed) errorRef.current?.();
            };
            loading.src = src;
        } else {
            // Redraw once the web font has replaced the fallback
            document.fonts?.ready.then(() => {
                if (!disposed) retarget();
            });
        }

        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            sizeObserver.disconnect();
            viewObserver.disconnect();
            canvas.removeEventListener("pointermove", onMove);
            canvas.removeEventListener("pointerleave", onLeave);
            canvas.removeEventListener("pointercancel", onLeave);
            refreshRef.current = () => {};
        };
    }, [src, cell, cellSmall, interactive]);

    return <canvas ref={canvasRef} role="img" aria-label={label} className={cn("block w-full h-full", className)} />;
}
