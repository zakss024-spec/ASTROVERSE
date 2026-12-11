"use client";
import { useEffect, useState } from "react";

type Props = { query: string; fallback?: string; alt: string; className?: string; loading?: "eager" | "lazy" };

export default function NasaImage({ query, fallback, alt, className = "", loading = "lazy" }: Props) {
  const [sources, setSources] = useState<string[]>(fallback ? [fallback] : []);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [searching, setSearching] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setSources(fallback ? [fallback] : []);
    setSourceIndex(0);
    setSearching(true);

    fetch("/api/space-image?q=" + encodeURIComponent(query) + "&v=4", {
      signal: controller.signal,
      cache: "no-store"
    })
      .then(response => response.ok ? response.json() : Promise.reject(new Error("Image search failed")))
      .then(data => {
        if (cancelled) return;
        const remote = Array.isArray(data.images)
          ? data.images.map((item: { image?: string }) => item.image).filter((url: unknown): url is string => typeof url === "string" && /^https:\/\//i.test(url))
          : [];
        // NASA previews are small thumbnails; try the sharper "medium" rendition first and keep the thumbnail as backup.
        const sharper = remote.flatMap((url: string) => /~thumb\.jpg$/i.test(url) ? [url.replace(/~thumb\.jpg$/i, "~medium.jpg"), url] : [url]);
        const combined = [...new Set([...sharper, ...(fallback ? [fallback] : [])])];
        if (combined.length) {
          setSources(combined);
          setSourceIndex(0);
        }
      })
      .catch(() => {
        // Keep the local fallback if the archive search is temporarily unavailable.
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [query, fallback]);

  const src = sources[sourceIndex];
  if (!src) {
    return <div className={"image-unavailable " + className} role={searching ? "status" : "img"} aria-label={alt}>
      <span>{searching ? "MEMUAT FOTO" : "ARSIP VISUAL"}</span>
      <small>{searching ? alt : "Foto belum tersedia · " + alt}</small>
    </div>;
  }

  return <img
    className={className}
    src={src}
    alt={alt}
    loading={loading}
    decoding="async"
    onError={() => setSourceIndex(index => index + 1)}
  />;
}
