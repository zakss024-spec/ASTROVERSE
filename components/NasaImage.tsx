"use client";
import { useEffect, useState } from "react";

type Props = { query: string; fallback?: string; alt: string; className?: string; loading?: "eager" | "lazy" };

export default function NasaImage({ query, fallback, alt, className = "", loading = "lazy" }: Props) {
  const [src, setSrc] = useState<string | null>(fallback || null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setSrc(fallback || null);
    setFailed(false);
    fetch(`/api/space-image?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (!cancelled && data.image) { setSrc(data.image); setFailed(false); } })
      .catch(() => {});
    return () => { cancelled = true; controller.abort(); };
  }, [query, fallback]);
  if (failed || !src) return <div className="image-unavailable" role="img" aria-label={alt}><span>ARSIP VISUAL NASA</span><small>Foto sedang tidak tersedia · {alt}</small></div>;
  return <img className={className} src={src} alt={alt} loading={loading} onError={() => {
    if (fallback && src !== fallback) setSrc(fallback);
    else setFailed(true);
  }} />;
}
