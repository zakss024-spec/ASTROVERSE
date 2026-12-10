"use client";
import { useEffect, useState } from "react";

type Props = { query: string; fallback?: string; alt: string; className?: string; loading?: "eager" | "lazy" };

export default function NasaImage({ query, fallback, alt, className = "", loading = "lazy" }: Props) {
  const [src, setSrc] = useState<string | null>(fallback || null);
  const [failed, setFailed] = useState(false);
  const [searching, setSearching] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setSrc(fallback || null);
    setFailed(false);
    setSearching(true);

    fetch(`/api/space-image?q=${encodeURIComponent(query)}&v=2`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(new Error("Image search failed")))
      .then(data => {
        if (cancelled) return;
        if (data.image) {
          setSrc(data.image);
          setFailed(false);
        } else if (!fallback) {
          setFailed(true);
        }
      })
      .catch(() => {
        if (!cancelled && !fallback) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [query, fallback]);

  if (failed || (!src && !searching)) {
    return <div className="image-unavailable" role="img" aria-label={alt}>
      <span>ARSIP VISUAL</span>
      <small>Foto belum dapat dimuat · {alt}</small>
    </div>;
  }

  if (!src) {
    return <div className={`image-unavailable ${className}`} role="status" aria-label={`Memuat foto: ${alt}`}>
      <span>MEMUAT FOTO</span>
      <small>{alt}</small>
    </div>;
  }

  return <img className={className} src={src} alt={alt} loading={loading} onError={() => {
    if (fallback && src !== fallback) setSrc(fallback);
    else setFailed(true);
  }} />;
}
