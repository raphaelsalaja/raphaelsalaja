import { join } from "node:path";
import robotoMono from "@fontsource/roboto-mono/package.json";
import { type Font, openSync } from "fontkit";

export type MeasureStyle = "body" | "code" | "note";

const FEATURES = {
  liga: false,
  calt: false,
  clig: false,
  dlig: false,
  hlig: false,
  kern: true,
  ccmp: true,
  locl: true,
};

const SIZE: Record<MeasureStyle, number> = {
  body: 14,
  code: 12,
  note: 10,
};

const cache = new Map<string, number>();

let faces: Record<MeasureStyle, Font> | undefined;

const load = (): Record<MeasureStyle, Font> => {
  if (faces) return faces;
  const allo = openSync(join(process.cwd(), "assets/allo-variable.woff2"));
  const mono = openSync(
    join(
      process.cwd(),
      "node_modules",
      robotoMono.name,
      "files/roboto-mono-latin-400-normal.woff",
    ),
  );
  faces = {
    body: allo.getVariation({ wght: 450, opsz: 14 }),
    note: allo.getVariation({ wght: 500, opsz: 14 }),
    code: mono,
  };
  return faces;
};

/** Width of `text` in px, in the font the paragraph actually draws. */
export const measureText = (text: string, style?: MeasureStyle) => {
  const name = style ?? "body";
  const key = `${name}\0${text}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  const font = load()[name];
  const run = font.layout(text, FEATURES);
  if (run.glyphs.some((glyph) => glyph.id === 0)) {
    throw new Error(`No glyph for "${text}"`);
  }
  const width = (run.advanceWidth * SIZE[name]) / font.unitsPerEm;
  if (!Number.isFinite(width) || width < 0) {
    throw new Error(`Bad width for "${text}"`);
  }
  cache.set(key, width);
  return width;
};
