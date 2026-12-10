import { NextRequest, NextResponse } from "next/server";

export const revalidate = 3600;

const phraseMap: [RegExp, string][] = [
  [/\bmerkurius\b/gi, "Mercury"], [/\bvenus\b/gi, "Venus"], [/\bbumi\b/gi, "Earth"],
  [/\bmars\b/gi, "Mars"], [/\bjupiter\b/gi, "Jupiter"], [/\bsaturnus\b/gi, "Saturn"],
  [/\buranus\b/gi, "Uranus"], [/\bneptunus\b/gi, "Neptune"], [/\bbulan\b/gi, "Moon"],
  [/\bkawah\b/gi, "crater"], [/\bpermukaan\b/gi, "surface"], [/\bbintang\b/gi, "star"],
  [/\bbima sakti\b/gi, "Milky Way"], [/\bgalaksi\b/gi, "galaxy"], [/\bmatahari\b/gi, "Sun"],
  [/\bkomet\b/gi, "comet"], [/\batmosfer\b/gi, "atmosphere"], [/\bcincin\b/gi, "rings"],
  [/\bteleskop\b/gi, "telescope"], [/\bgerhana\b/gi, "eclipse"], [/\bsatelit\b/gi, "moon"],
  [/\bgunung api\b/gi, "volcano"], [/\blubang hitam\b/gi, "black hole"], [/\bbadai\b/gi, "storm"],
  [/\bawan\b/gi, "cloud"], [/\bdelta\b/gi, "river delta"], [/\basteroid\b/gi, "asteroid"],
  [/\brover\b/gi, "rover"], [/\bnebula\b/gi, "nebula"], [/\bplanet\b/gi, "planet"]
];

const stopWords = new Set([
  "dan","yang","dari","di","ke","pada","untuk","dengan","sebuah","dalam","bagaimana",
  "mengenal","memahami","tentang","serta","atau","ini","itu","the","and","for","with",
  "from","how","what","into","image","photo","nasa","planet","system","surface","world"
]);

function normalize(value: string) {
  let text = value.replace(/^\s*\d+[.)-]?\s*/, "");
  for (const [pattern, replacement] of phraseMap) text = text.replace(pattern, replacement);
  return text.replace(/[^a-zA-Z0-9 -]/g, " ").replace(/\s+/g, " ").trim();
}

function tokens(value: string) {
  return [...new Set(normalize(value).toLowerCase().split(" ").filter(w => w.length > 2 && !stopWords.has(w)))];
}

function scoreText(title: string, description: string, keywords: string, queryTokens: string[]) {
  const t = title.toLowerCase();
  const d = description.toLowerCase();
  const k = keywords.toLowerCase();
  let score = 0;
  for (const word of queryTokens) {
    if (t.includes(word)) score += 7;
    else if (k.includes(word)) score += 4;
    else if (d.includes(word)) score += 1;
  }
  if (/artist.?s concept|illustration|infographic|poster|diagram|logo/i.test(title)) score -= 8;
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
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" }
  });
}

async function nasaCandidates(query: string, queryTokens: string[]) {
  const searches = [...new Set([
    query,
    queryTokens.slice(0, 3).join(" "),
    queryTokens.slice(-2).join(" ")
  ].filter(q => q.length >= 3))];
  const found: { image: string; title: string; credit: string; score: number; id: string }[] = [];
  for (const term of searches) {
    const url = new URL("https://images-api.nasa.gov/search");
    url.searchParams.set("q", term);
    url.searchParams.set("media_type", "image");
    url.searchParams.set("page_size", "40");
    const response = await fetch(url, { signal: AbortSignal.timeout(4500), headers: { Accept: "application/json" }, next: { revalidate: 3600 } });
    if (!response.ok) continue;
    const payload = await response.json();
    for (const item of payload.collection?.items || []) {
      const data = item.data?.[0] || {};
      const preview = item.links?.find((link: any) =>
        link.rel === "preview" && typeof link.href === "string" &&
        /^https:\/\/images-assets\.nasa\.gov\//i.test(link.href)
      )?.href;
      if (!preview || data.media_type !== "image" || !data.nasa_id) continue;
      const keywords = Array.isArray(data.keywords) ? data.keywords.join(" ") : "";
      const score = scoreText(String(data.title || ""), String(data.description || ""), keywords, queryTokens);
      if (score >= Math.max(3, Math.min(queryTokens.length * 1.5, 7))) {
        found.push({
          image: preview, title: String(data.title || term),
          credit: String(data.center || "NASA"), score, id: String(data.nasa_id)
        });
      }
    }
  }
  return found;
}

async function commonsCandidates(query: string, queryTokens: string[]) {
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
  const response = await fetch(url, { signal: AbortSignal.timeout(4500), headers: { Accept: "application/json" }, next: { revalidate: 3600 } });
  if (!response.ok) return [];
  const payload = await response.json();
  return Object.values(payload.query?.pages || {}).flatMap((page: any) => {
    const info = page.imageinfo?.[0] || {};
    const image = info.thumburl || info.url;
    if (!image || !/^https:\/\/upload\.wikimedia\.org\//i.test(image)) return [];
    const title = String(page.title || "").replace(/^File:/, "");
    const metadata = info.extmetadata || {};
    const credit = String(metadata.Artist?.value || metadata.Credit?.value || "Wikimedia Commons").replace(/<[^>]*>/g, "").slice(0, 180);
    const score = scoreText(title, "", "", queryTokens);
    return score >= Math.max(3, Math.min(queryTokens.length * 1.5, 7)) ? [{ image, title, credit, score, id: title }] : [];
  });
}

export async function GET(request: NextRequest) {
  const original = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 180);
  if (!original) return json({ images: [] }, 400);
  const translated = normalize(original);
  const queryTokens = tokens(original);
  if (!queryTokens.length) return json({ images: [] }, 404);

  try {
    let candidates: { image: string; title: string; credit: string; score: number; id: string }[] = [];
    try { candidates = await nasaCandidates(translated, queryTokens); } catch { /* try Commons below */ }
    if (!candidates.length) {
      try { candidates = await commonsCandidates(translated, queryTokens); } catch { /* graceful empty state */ }
    }

    const unique = [...new Map(candidates.sort((a, b) => b.score - a.score).map(item => [item.image, item])).values()];
    if (!unique.length) return json({ images: [], query: translated }, 404);

    const bestScore = unique[0].score;
    const close = unique.filter(item => item.score >= bestScore - 2);
    const offset = hash(original.toLowerCase()) % Math.max(1, close.length);
    const ordered = [...close.slice(offset), ...close.slice(0, offset), ...unique.filter(item => !close.includes(item))];
    return json({
      images: ordered.slice(0, 5).map(({ image, title, credit }) => ({ image, title, credit })),
      query: translated
    });
  } catch {
    return json({ images: [], query: translated }, 502);
  }
}
