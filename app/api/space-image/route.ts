import { NextRequest, NextResponse } from "next/server";

export const revalidate = 86400;

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 120);
  if (!query) return NextResponse.json({ image: null }, { status: 400 });
  try {
    const searchUrl = new URL("https://images-api.nasa.gov/search");
    searchUrl.searchParams.set("q", query);
    searchUrl.searchParams.set("media_type", "image");
    searchUrl.searchParams.set("page_size", "8");
    const searchResponse = await fetch(searchUrl, { next: { revalidate: 86400 } });
    if (!searchResponse.ok) throw new Error("NASA image search unavailable");
    const searchData = await searchResponse.json();
    const candidates = (searchData.collection?.items || []).filter((item: any) => item.data?.[0]?.media_type === "image" && item.data?.[0]?.nasa_id);
    for (const item of candidates.slice(0, 5)) {
      const assetResponse = await fetch(`https://images-api.nasa.gov/asset/${encodeURIComponent(item.data[0].nasa_id)}`, { next: { revalidate: 86400 } });
      if (!assetResponse.ok) continue;
      const asset = await assetResponse.json();
      const files: string[] = asset.collection?.items || [];
      const image = files.find((url: string) => /~large\\.(jpg|jpeg|png)$/i.test(url))
        || files.find((url: string) => /\\.(jpg|jpeg|png)$/i.test(url) && !/thumb/i.test(url));
      if (image) return NextResponse.json({ image, title: item.data[0].title || query, nasaId: item.data[0].nasa_id });
    }
    return NextResponse.json({ image: null }, { status: 404 });
  } catch {
    return NextResponse.json({ image: null }, { status: 502 });
  }
}
