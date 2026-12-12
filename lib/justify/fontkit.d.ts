declare module "fontkit" {
  interface Glyph {
    id: number;
  }

  interface GlyphRun {
    advanceWidth: number;
    glyphs: Glyph[];
  }

  interface Font {
    unitsPerEm: number;
    layout(text: string, features?: Record<string, boolean>): GlyphRun;
    getVariation(settings: Record<string, number>): Font;
  }

  export function openSync(path: string): Font;
}
