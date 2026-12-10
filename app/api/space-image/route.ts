import { NextRequest, NextResponse } from "next/server";

export const revalidate = 86400;

const translations: [RegExp, string][] = [
  [/merkurius/gi, "Mercury"], [/venus/gi, "Venus"], [/bumi/gi, "Earth"], [/mars/gi, "Mars"],
  [/jupiter/gi, "Jupiter"], [/saturnus/gi, "Saturn"], [/uranus/gi, "Uranus"], [/neptunus/gi, "Neptune"],
  [/bulan/gi, "Moon"], [/kawah/gi, "impact crater"], [/permukaan/gi, "planet surface"],
  [/bintang/gi, "star"], [/galaksi|bima sakti/gi, "Milky Way galaxy"], [/matahari/gi, "Sun"],
  [/asteroid/gi, "asteroid"], [/komet/gi, "comet"], [/rover/gi, "Mars rover"],
  [/atmosfer/gi, "planet atmosphere"], [/cincin/gi, "planet rings"], [/es/gi, "icy moon"],
  [/teleskop/gi, "space telescope"], [/nebula/gi, "nebula"], [/gerhana/gi, "eclipse"],
  [/satelit/gi, "natural satellite"], [/orbit/gi, "planet orbit"], [/sungai|delta/gi, "ancient river delta Mars"],
  [/vulkanik|gunung api/gi, "volcanic surface"], [/aurora/gi, "aurora"], [/lubang hitam/gi, "black hole"]
];

function toEnglishSearch(value: string) {
  let result = value.replace(/^\s*\d+[.)-]?\s*/, "");
  for (const [pattern, replacement] of translations) result = result.replace(pattern, replacement);
  return result.replace(/[^a-zA-Z0-9 -]/g, " ").replace(/\s+/g, " ").trim();
}

export async function GET(request: NextRequest) {
  const original = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 120);
  if (!original) return NextResponse.json({ image: null }, { status: 400 });

  const translated = toEnglishSearch(original) || "NASA astronomy";
  const terms = [...new Set([
    translated,
    translated.split(" ").slice(-3).join(" "),
    translated.replace(/\b(lesson|chapter|introduction|understanding|how|what|and|the)\b/gi, "").trim(),
    "NASA " + translated,
    "solar system planet NASA"
  ].filter(Boolean))];

  try {
    for (const term of terms) {
      const searchUrl = new URL("https://images-api.nasa.gov/search");
      searchUrl.searchParams.set("q", term);
      searchUrl.searchParams.set("media_type", "image");
      searchUrl.searchParams.set("page_size", "20");
      const searchResponse = await fetch(searchUrl, {
        signal: AbortSignal.timeout(10000),
        headers: { "Accept": "application/json" }
      });
      if (!searchResponse.ok) continue;
      const searchData = await searchResponse.json();
      const candidates = (searchData.collection?.items || []).filter((item: any) =>
        item.data?.[0]?.media_type === "image" && item.data?.[0]?.nasa_id
      );

      for (const item of candidates.slice(0, 10)) {
        const preview = item.links?.find((link: any) =>
          link.rel === "preview" && typeof link.href === "string" &&
          /^https:\/\/images-assets\.nasa\.gov\//i.test(link.href)
        )?.href;
        if (preview) {
          return NextResponse.json({
            image: preview,
            title: item.data[0].title || term,
            nasaId: item.data[0].nasa_id
          }, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
        }

        const assetUrl = `https://images-api.nasa.gov/asset/${encodeURIComponent(item.data[0].nasa_id)}`;
        const assetResponse = await fetch(assetUrl, { signal: AbortSignal.timeout(6000) });
        if (!assetResponse.ok) continue;
        const asset = await assetResponse.json();
        const files: string[] = (asset.collection?.items || []).filter((value: unknown) => typeof value === "string");
        const image = files.find((url: string) => /~large\.(jpg|jpeg|png)$/i.test(url))
          || files.find((url: string) => /\.(jpg|jpeg|png)$/i.test(url) && !/thumb/i.test(url));
        if (image && /^https:\/\/images-assets\.nasa\.gov\//i.test(image)) {
          return NextResponse.json({
            image,
            title: item.data[0].title || term,
            nasaId: item.data[0].nasa_id
          }, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
        }
      }
    }
    return NextResponse.json({ image: null, query: translated }, { status: 404 });
  } catch {
    return NextResponse.json({ image: null, query: translated }, { status: 502 });
  }
}
