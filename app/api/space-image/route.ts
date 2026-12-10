import { NextRequest, NextResponse } from "next/server";

export const revalidate = 86400;

const translations: [RegExp, string][] = [
  [/merkurius/gi, "Mercury"], [/venus/gi, "Venus"], [/bumi/gi, "Earth"], [/mars/gi, "Mars"],
  [/jupiter/gi, "Jupiter"], [/saturnus/gi, "Saturn"], [/uranus/gi, "Uranus"], [/neptunus/gi, "Neptune"],
  [/bulan/gi, "Moon"], [/kawah/gi, "crater"], [/permukaan/gi, "surface"],
  [/bintang/gi, "star"], [/galaksi|bima sakti/gi, "Milky Way galaxy"], [/matahari/gi, "Sun"],
  [/asteroid/gi, "asteroid"], [/komet/gi, "comet"], [/rover/gi, "Mars rover"],
  [/atmosfer/gi, "atmosphere"], [/cincin/gi, "rings"], [/es/gi, "ice"],
  [/teleskop/gi, "space telescope"], [/nebula/gi, "nebula"], [/gerhana/gi, "eclipse"],
  [/satelit/gi, "natural satellite"], [/orbit/gi, "orbit"], [/sungai|delta/gi, "river delta"],
  [/vulkanik|gunung api/gi, "volcanic"], [/aurora/gi, "aurora"], [/lubang hitam/gi, "black hole"],
  [/awan/gi, "clouds"], [/badai/gi, "storm"], [/planet/gi, "planet"]
];

const stopWords = new Set(["dan","yang","dari","di","ke","pada","untuk","dengan","sebuah","dalam","bagaimana","mengenal","memahami","tentang","serta","atau","ini","itu","the","and","for","with","from","how","what","into","the"]);

function normalize(value: string) {
  let result = value.replace(/^\s*\d+[.)-]?\s*/, "");
  for (const [pattern, replacement] of translations) result = result.replace(pattern, replacement);
  return result.replace(/[^a-zA-Z0-9 -]/g, " ").replace(/\s+/g, " ").trim();
}

function words(value: string) {
  return normalize(value).toLowerCase().split(" ").filter(word => word.length > 2 && !stopWords.has(word));
}

function relevanceScore(item: any, queryWords: string[]) {
  const data = item.data?.[0] || {};
  const title = String(data.title || "").toLowerCase();
  const description = String(data.description || "").toLowerCase();
  const keywords = Array.isArray(data.keywords) ? data.keywords.join(" ").toLowerCase() : "";
  const haystack = title + " " + description + " " + keywords;
  let score = 0;
  for (const word of queryWords) {
    if (title.includes(word)) score += 5;
    else if (keywords.includes(word)) score += 3;
    else if (description.includes(word)) score += 1;
  }
  if (/artist.?s concept|illustration|infographic|poster|diagram/i.test(title)) score -= 4;
  if (/earth|moon|mars|jupiter|saturn|venus|mercury|uranus|neptune|nebula|galaxy|asteroid|comet|sun/i.test(haystack)) score += 1;
  return score;
}

export async function GET(request: NextRequest) {
  const original = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 160);
  if (!original) return NextResponse.json({ image: null }, { status: 400 });

  const translated = normalize(original);
  const queryWords = words(original);
  const terms = [...new Set([
    translated,
    queryWords.slice(0, 4).join(" "),
    queryWords.slice(-3).join(" ")
  ].filter(term => term.length >= 3))];

  try {
    let best: { image: string; title: string; nasaId: string; score: number } | null = null;
    for (const term of terms) {
      const searchUrl = new URL("https://images-api.nasa.gov/search");
      searchUrl.searchParams.set("q", term);
      searchUrl.searchParams.set("media_type", "image");
      searchUrl.searchParams.set("page_size", "30");
      const response = await fetch(searchUrl, {
        signal: AbortSignal.timeout(9000),
        headers: { Accept: "application/json" }
      });
      if (!response.ok) continue;
      const payload = await response.json();
      const candidates = (payload.collection?.items || [])
        .filter((item: any) => item.data?.[0]?.media_type === "image" && item.data?.[0]?.nasa_id)
        .map((item: any) => ({ item, score: relevanceScore(item, queryWords) }))
        .filter((entry: any) => entry.score >= Math.max(3, Math.ceil(queryWords.length * 1.4)))
        .sort((a: any, b: any) => b.score - a.score);

      for (const entry of candidates.slice(0, 8)) {
        const item = entry.item;
        const preview = item.links?.find((link: any) =>
          link.rel === "preview" && typeof link.href === "string" &&
          /^https:\/\/images-assets\.nasa\.gov\//i.test(link.href)
        )?.href;
        if (preview) {
          const candidate = {
            image: preview,
            title: item.data[0].title || term,
            nasaId: item.data[0].nasa_id,
            score: entry.score
          };
          if (!best || candidate.score > best.score) best = candidate;
          break;
        }
      }
      if (best && best.score >= queryWords.length * 2.5) break;
    }

    if (!best) {
      return NextResponse.json({ image: null, query: translated }, {
        status: 404,
        headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" }
      });
    }

    return NextResponse.json({
      image: best.image,
      title: best.title,
      nasaId: best.nasaId
    }, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" }
    });
  } catch {
    return NextResponse.json({ image: null, query: translated }, { status: 502 });
  }
}
