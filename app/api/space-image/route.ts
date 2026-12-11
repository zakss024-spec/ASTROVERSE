import { NextRequest, NextResponse } from "next/server";
import { keywordsFor } from "@/lib/space-keywords";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

type Candidate = { image: string; title: string; credit: string; score: number; id: string };

const stopWords = new Set([
  "the","and","for","with","from","how","what","into","image","photo","nasa","world","system","of"
]);

function scoreText(title: string, description: string, keywords: string, tokens: string[], wantsArt: boolean) {
  const t = title.toLowerCase();
  const d = description.toLowerCase();
  const k = keywords.toLowerCase();
  let score = 0;
  for (const word of tokens) {
    // Short tokens (io, 11, ...) must match whole words, otherwise "io" matches "mission".
    const has = (text: string) => word.length <= 3 ? new RegExp("\\b" + word.replace(/[^a-z0-9]/g, "") + "\\b").test(text) : text.includes(word);
    if (has(t)) score += 7;
    else if (has(k)) score += 4;
    else if (has(d)) score += 1;
  }
  if (!wantsArt && /artist.?s concept|illustration|infographic|poster|diagram|logo/i.test(title)) score -= 8;
  return score;
}

function hash(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    // Never cache failures: a transient NASA hiccup must not stick for hours.
    headers: { "Cache-Control": status === 200 ? "public, s-maxage=21600, stale-while-revalidate=86400" : "no-store" }
  });
}

function searchTerms(keywords: string[]) {
  const longest = [...keywords].sort((a, b) => b.length - a.length)[0];
  return [...new Set([
    keywords.slice(0, 5).join(" "),
    keywords.slice(0, 3).join(" "),
    keywords.slice(-2).join(" "),
    longest
  ].filter(q => q && q.length >= 3))].slice(0, 4);
}

async function nasaSearch(term: string, tokens: string[], wantsArt: boolean): Promise<Candidate[]> {
  const url = new URL("https://images-api.nasa.gov/search");
  url.searchParams.set("q", term);
  url.searchParams.set("media_type", "image");
  url.searchParams.set("page_size", "40");
  const response = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { Accept: "application/json" }, next: { revalidate: 3600 } });
  if (!response.ok) return [];
  const payload = await response.json();
  const found: Candidate[] = [];
  for (const item of payload.collection?.items || []) {
    const data = item.data?.[0] || {};
    const preview = item.links?.find((link: any) =>
      link.rel === "preview" && typeof link.href === "string" &&
      /^https:\/\/images-assets\.nasa\.gov\//i.test(link.href)
    )?.href;
    if (!preview || data.media_type !== "image" || !data.nasa_id) continue;
    const keywords = Array.isArray(data.keywords) ? data.keywords.join(" ") : "";
    const score = scoreText(String(data.title || ""), String(data.description || ""), keywords, tokens, wantsArt);
    if (score > 0) found.push({ image: preview, title: String(data.title || term), credit: String(data.center || "NASA"), score, id: String(data.nasa_id) });
  }
  return found;
}

async function commonsSearch(query: string, tokens: string[], wantsArt: boolean): Promise<Candidate[]> {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", "filetype:bitmap " + query + " NASA");
  url.searchParams.set("gsrnamespace", "6");
  url.searchParams.set("gsrlimit", "25");
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|extmetadata");
  url.searchParams.set("iiurlwidth", "1400");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");
  const response = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { Accept: "application/json" }, next: { revalidate: 3600 } });
  if (!response.ok) return [];
  const payload = await response.json();
  return Object.values(payload.query?.pages || {}).flatMap((page: any) => {
    const info = page.imageinfo?.[0] || {};
    const image = info.thumburl || info.url;
    if (!image || !/^https:\/\/upload\.wikimedia\.org\//i.test(image)) return [];
    const title = String(page.title || "").replace(/^File:/, "");
    const metadata = info.extmetadata || {};
    const credit = String(metadata.Artist?.value || metadata.Credit?.value || "Wikimedia Commons").replace(/<[^>]*>/g, "").slice(0, 180);
    const score = scoreText(title, "", "", tokens, wantsArt);
    return score > 0 ? [{ image, title, credit, score, id: title }] : [];
  });
}

export async function GET(request: NextRequest) {
  const original = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 180);
  if (!original) return json({ images: [] }, 400);

  const keywords = keywordsFor(original);
  if (!keywords.length) return json({ images: [], query: "" }, 404);
  const query = keywords.join(" ");
  const meaningful = keywords.filter(w => w.length > 1 && !stopWords.has(w));
  const tokens = (meaningful.length ? meaningful : keywords).map(w => w.toLowerCase());
  const wantsArt = /\b(diagram|illustration|concept|artist|infographic|visuali[sz]ation|animation)\b/i.test(query);

  try {
    // Run every NASA search in parallel so the whole lookup stays well inside the serverless time limit.
    const nasa = await Promise.allSettled(searchTerms(keywords).map(term => nasaSearch(term, tokens, wantsArt)));
    let candidates = nasa.flatMap(result => result.status === "fulfilled" ? result.value : []);

    if (candidates.length < 3) {
      const commons = await Promise.allSettled([commonsSearch(query, tokens, wantsArt)]);
      candidates = candidates.concat(commons.flatMap(result => result.status === "fulfilled" ? result.value : []));
    }

    const unique = [...new Map(candidates.sort((a, b) => b.score - a.score).map(item => [item.image, item])).values()];
    if (!unique.length) return json({ images: [], query }, 404);

    const bestScore = unique[0].score;
    const close = unique.filter(item => item.score >= bestScore - 2);
    const offset = hash(original.toLowerCase()) % Math.max(1, close.length);
    const ordered = [...close.slice(offset), ...close.slice(0, offset), ...unique.filter(item => !close.includes(item))];
    return json({
      images: ordered.slice(0, 6).map(({ image, title, credit }) => ({ image, title, credit })),
      query
    });
  } catch {
    return json({ images: [], query }, 502);
  }
}
