import { NextRequest, NextResponse } from 'next/server';

async function extractPaletteFromUrl(url: string): Promise<string[]> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PrismBot/1.0)' },
      signal: AbortSignal.timeout(8000),
    });
    const html = await res.text();

    const colors: string[] = [];

    const ogMatch = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i);
    const imgMatch = html.match(/<img[^>]+src="([^"]+)"/i);
    const imageUrl = ogMatch?.[1] || imgMatch?.[1];

    if (imageUrl) {
      try {
        const absoluteUrl = imageUrl.startsWith('http')
          ? imageUrl
          : new URL(imageUrl, url).href;

        const { Vibrant } = await import('node-vibrant/node');
        const palette = await Vibrant.from(absoluteUrl).getPalette();

        const swatches = [
          palette.Vibrant,
          palette.DarkVibrant,
          palette.LightVibrant,
          palette.Muted,
          palette.DarkMuted,
        ];

        for (const swatch of swatches) {
          if (swatch) {
            colors.push(swatch.hex);
          }
        }
      } catch {
        // image extraction failed
      }
    }

    const cssColorRegex = /#[0-9a-fA-F]{6}/g;
    const cssColors = html.match(cssColorRegex) || [];
    const uniqueCss = [...new Set(cssColors)].filter(
      (c) => c !== '#000000' && c !== '#ffffff' && c !== '#FFFFFF'
    );
    colors.push(...uniqueCss.slice(0, 10));

    const unique = [...new Set(colors)];

    while (unique.length < 5) {
      const fallback = ['#7c3aed', '#06b6d4', '#f0abfc', '#84cc16', '#fb923c'];
      unique.push(fallback[unique.length]);
    }

    return unique.slice(0, 5);
  } catch {
    return ['#7c3aed', '#06b6d4', '#f0abfc', '#84cc16', '#fb923c'];
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'url parameter required' }, { status: 400 });
  }

  try {
    new URL(url);
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  const colors = await extractPaletteFromUrl(url);

  return NextResponse.json({ colors, source: url });
}
