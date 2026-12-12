import {
  addKerning,
  breakLines,
  type Prepared,
  prepare,
  type Run,
} from "fast-justify";

const FEATURES =
  '"calt" 0, "liga" 0, "clig" 0, "dlig" 0, "hlig" 0, "kern" 1, "ccmp" 1, "locl" 1';

type StyleName = "body" | "code" | "note";

interface Snap {
  family: string;
  size: string;
  weight: string;
  style: string;
  stretch: string;
  variation: string;
  numeric: string;
}

interface Piece {
  text: string;
  style: StyleName;
  unbreakable: boolean;
  startEdge: number;
  endEdge: number;
  shells: HTMLElement[];
  start: number;
  end: number;
}

interface Model {
  pieces: Piece[];
  prepared: Prepared<StyleName>;
  snaps: Map<StyleName, Snap>;
  font: string;
}

const models = new WeakMap<HTMLElement, Model>();

let probe: HTMLSpanElement | undefined;

const measurer = () => {
  if (probe) return probe;
  probe = document.createElement("span");
  probe.style.cssText =
    "position:absolute;left:0;top:0;visibility:hidden;white-space:pre;font-variant-ligatures:none;font-kerning:normal;letter-spacing:0;word-spacing:0;";
  document.body.append(probe);
  return probe;
};

const snapOf = (element: HTMLElement): Snap => {
  const style = getComputedStyle(element);
  return {
    family: style.fontFamily,
    size: style.fontSize,
    weight: style.fontWeight,
    style: style.fontStyle,
    stretch: style.fontStretch,
    variation: style.fontVariationSettings,
    numeric: style.fontVariantNumeric,
  };
};

const snapKey = (snap: Snap) =>
  `${snap.family}|${snap.size}|${snap.weight}|${snap.style}|${snap.variation}|${snap.numeric}`;

const measureSnap = (snap: Snap) => {
  const node = measurer();
  node.style.fontFamily = snap.family;
  node.style.fontSize = snap.size;
  node.style.fontWeight = snap.weight;
  node.style.fontStyle = snap.style;
  node.style.fontStretch = snap.stretch;
  node.style.fontVariationSettings = snap.variation;
  node.style.fontFeatureSettings = FEATURES;
  node.style.fontVariantNumeric = snap.numeric;
  node.style.letterSpacing = "0px";
  node.style.wordSpacing = "0px";
  return (text: string) => {
    node.textContent = text;
    return node.getBoundingClientRect().width;
  };
};

const boxEdges = (element: HTMLElement) => {
  const style = getComputedStyle(element);
  return {
    start:
      Number.parseFloat(style.paddingLeft) +
      Number.parseFloat(style.borderLeftWidth),
    end:
      Number.parseFloat(style.paddingRight) +
      Number.parseFloat(style.borderRightWidth),
  };
};

const shellOf = (element: HTMLElement) =>
  element.cloneNode(false) as HTMLElement;

const innerShells = (element: HTMLElement) => {
  const shells: HTMLElement[] = [];
  let current = element.firstElementChild;
  while (current instanceof HTMLElement && current.childElementCount <= 1) {
    shells.push(shellOf(current));
    if (current.childElementCount === 0) break;
    current = current.firstElementChild;
  }
  return shells;
};

const collect = (node: Node, shells: HTMLElement[], raws: Piece[]) => {
  if (node.nodeType === Node.TEXT_NODE) {
    raws.push({
      text: node.textContent ?? "",
      style: "body",
      unbreakable: false,
      startEdge: 0,
      endEdge: 0,
      shells,
      start: 0,
      end: 0,
    });
    return;
  }
  if (!(node instanceof HTMLElement) || node.tagName === "STYLE") return;

  if (node.tagName === "CODE" || node.tagName === "SUP") {
    const box = boxEdges(node);
    raws.push({
      text: node.textContent ?? "",
      style: node.tagName === "CODE" ? "code" : "note",
      unbreakable: true,
      startEdge: box.start,
      endEdge: box.end,
      shells: [...shells, shellOf(node), ...innerShells(node)],
      start: 0,
      end: 0,
    });
    return;
  }

  if (
    node.tagName === "A" ||
    node.tagName === "STRONG" ||
    node.tagName === "EM"
  ) {
    const next = [...shells, shellOf(node)];
    for (const child of node.childNodes) collect(child, next, raws);
    return;
  }

  throw new Error(`Unsupported ${node.tagName}`);
};

const normalize = (raws: Piece[]) => {
  const pieces: Piece[] = [];
  let started = false;
  let pendingSpace = false;
  let offset = 0;

  const push = (piece: Piece) => {
    if (!piece.text) return;
    piece.start = offset;
    piece.end = offset + piece.text.length;
    offset = piece.end;
    pieces.push(piece);
    started = true;
  };

  for (const raw of raws) {
    if (raw.unbreakable) {
      const text = raw.text.replace(/\s+/g, " ").trim();
      if (!text) continue;
      if (started && pendingSpace) {
        push({
          text: " ",
          style: "body",
          unbreakable: false,
          startEdge: 0,
          endEdge: 0,
          shells: [],
          start: 0,
          end: 0,
        });
      }
      pendingSpace = false;
      push({ ...raw, text });
      continue;
    }

    const text = raw.text.replace(/\s+/g, " ").trim();
    if (!text) {
      if (/\s/.test(raw.text) && started) pendingSpace = true;
      continue;
    }
    if (started && (/^\s/.test(raw.text) || pendingSpace)) {
      push({
        text: " ",
        style: "body",
        unbreakable: false,
        startEdge: 0,
        endEdge: 0,
        shells: [],
        start: 0,
        end: 0,
      });
    }
    pendingSpace = /\s$/.test(raw.text);
    push({ ...raw, text });
  }

  return pieces;
};

const preparePieces = (pieces: Piece[], snaps: Map<StyleName, Snap>) => {
  const measure = (text: string, style?: StyleName) => {
    const snap = snaps.get(style ?? "body") ?? snaps.get("body");
    if (!snap) throw new Error("Missing font");
    const width = measureSnap(snap)(text);
    if (!Number.isFinite(width) || width < 0) throw new Error("Bad measure");
    return width;
  };
  const runs: Run<StyleName>[] = pieces.map((piece) =>
    piece.unbreakable
      ? {
          kind: "unbreakable" as const,
          text: piece.text,
          style: piece.style,
          startEdge: piece.startEdge,
          endEdge: piece.endEdge,
        }
      : { text: piece.text, style: piece.style },
  );
  return addKerning(prepare(runs, measure), measure);
};

const renderPiece = (piece: Piece, text: string, keepId: boolean) => {
  let node: Node = document.createTextNode(text);
  for (let index = piece.shells.length - 1; index >= 0; index -= 1) {
    const shell = piece.shells[index].cloneNode(false) as HTMLElement;
    if (!keepId) shell.removeAttribute("id");
    shell.append(node);
    node = shell;
  }
  return node;
};

const paint = (lock: HTMLElement, model: Model, width: number) => {
  const lines = breakLines(model.prepared, width).lines;
  lock.replaceChildren(
    ...lines.map((line) => {
      const element = document.createElement("span");
      element.className = "line";
      element.style.wordSpacing = `${line.wordSpacing}px`;
      element.style.letterSpacing = `${line.letterSpacing}px`;
      element.style.marginLeft = `${-line.startHang}px`;
      const starts = model.prepared.starts;
      if (!starts) throw new Error("Missing offsets");
      const last = line.end - 1;
      const from = starts[line.start] + (line.startOffset ?? 0);
      const to =
        starts[last] + (line.endOffset ?? model.prepared.words[last].length);
      for (const piece of model.pieces) {
        if (piece.end <= from || piece.start >= to) continue;
        const text = piece.text.slice(
          Math.max(0, from - piece.start),
          Math.min(piece.text.length, to - piece.start),
        );
        if (!text) continue;
        element.append(renderPiece(piece, text, from <= piece.start));
      }
      if (line.isHyphenated) element.append("-");
      return element;
    }),
  );
};

const snapsFrom = (paragraph: HTMLElement, pieces: Piece[]) => {
  const snaps = new Map<StyleName, Snap>([["body", snapOf(paragraph)]]);
  const code = paragraph.querySelector("code");
  const note = paragraph.querySelector("sup");
  if (code instanceof HTMLElement) snaps.set("code", snapOf(code));
  if (note instanceof HTMLElement) snaps.set("note", snapOf(note));
  const body = snaps.get("body");
  if (!body) throw new Error("Missing font");
  for (const piece of pieces) {
    if (!snaps.has(piece.style)) snaps.set(piece.style, body);
  }
  return snaps;
};

/** Set the paragraph's lines. The original wording stays the only copy in the document. */
export const applyJustification = (paragraph: HTMLParagraphElement) => {
  const lock = paragraph.querySelector(":scope > .lock");
  if (!(lock instanceof HTMLElement)) return false;
  const width = paragraph.clientWidth;
  if (width < 1) return false;

  let model = models.get(paragraph);
  const font = snapKey(snapOf(paragraph));
  if (!model) {
    const raws: Piece[] = [];
    for (const child of lock.childNodes) collect(child, [], raws);
    const pieces = normalize(raws);
    if (pieces.length === 0) return false;
    const snaps = snapsFrom(paragraph, pieces);
    model = { pieces, snaps, prepared: preparePieces(pieces, snaps), font };
    models.set(paragraph, model);
  } else if (model.font !== font) {
    const snaps = snapsFrom(paragraph, model.pieces);
    model = {
      pieces: model.pieces,
      snaps,
      prepared: preparePieces(model.pieces, snaps),
      font,
    };
    models.set(paragraph, model);
  }

  paint(lock, model, width);
  return true;
};
