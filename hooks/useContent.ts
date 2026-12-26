"use client";

import { useEffect, useState } from "react";

type Content<T> = { status: "loading" | "ready" | "error"; data: T | null };

/** Loads CMS content from one of the public API routes */
export function useContent<T>(url: string): Content<T> {
    const [content, setContent] = useState<Content<T>>({ status: "loading", data: null });

    useEffect(() => {
        const controller = new AbortController();
        fetch(url, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error(`${url} returned ${response.status}`);
                return response.json() as Promise<T>;
            })
            .then((data) => setContent({ status: "ready", data }))
            .catch((error) => {
                if (controller.signal.aborted) return;
                console.error("Failed to load content:", error);
                setContent({ status: "error", data: null });
            });
        return () => controller.abort();
    }, [url]);

    return content;
}
