import { createHash } from "node:crypto";
import { addKerning, prepare, type Run } from "fast-justify";
import { compileStatic } from "fast-justify/static";
import {
  Children,
  type ComponentProps,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { ReadyParagraph } from "@/components/justify/ready";
import { type MeasureStyle, measureText } from "@/lib/justify/measure";

const MIN_WIDTH = 220;
const MAX_WIDTH = 660;

const CODE_EDGE = 6;
const NOTE_EDGE = 4;

type Wrapper = (children: ReactNode) => ReactElement;

interface Piece {
  text: string;
  style: MeasureStyle;
  unbreakable: boolean;
  startEdge: number;
  endEdge: number;
  wrappers: Wrapper[];
  start: number;
  end: number;
}

const textOf = (node: ReactNode): string => {
  let text = "";
  Children.forEach(node, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      text += String(child);
      return;
    }
    if (!isValidElement<{ children?: ReactNode }>(child)) return;
    text += textOf(child.props.children);
  });
  return text;
};

const hasBackref = (node: ReactNode): boolean => {
  let found = false;
  Children.forEach(node, (child) => {
    if (found || !isValidElement(child)) return;
    if (
      child.props !== null &&
      typeof child.props === "object" &&
      "data-footnote-backref" in child.props
    ) {
      found = true;
      return;
    }
    if (isValidElement<{ children?: ReactNode }>(child)) {
      found = hasBackref(child.props.children);
    }
  });
  return found;
};

const withoutIds = (node: ReactNode): ReactNode =>
  Children.map(node, (child) => {
    if (!isValidElement<{ children?: ReactNode; id?: string }>(child)) {
      return child;
    }
    return cloneElement(
      child,
      { id: undefined },
      withoutIds(child.props.children),
    );
  });

interface Raw {
  text: string;
  style: MeasureStyle;
  unbreakable: boolean;
  startEdge: number;
  endEdge: number;
  wrappers: Wrapper[];
}

const space = (): Raw => ({
  text: " ",
  style: "body",
  unbreakable: false,
  startEdge: 0,
  endEdge: 0,
  wrappers: [],
});

const walk = (node: ReactNode, wrappers: Wrapper[], raws: Raw[]) => {
  Children.forEach(node, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      raws.push({ ...space(), text: String(child), wrappers });
      return;
    }
    if (!isValidElement<{ children?: ReactNode }>(child)) return;

    if (child.type === "br" || typeof child.type === "function") {
      throw new Error("Unsupported paragraph content");
    }

    if (child.type === "code") {
      raws.push({
        text: textOf(child.props.children),
        style: "code",
        unbreakable: true,
        startEdge: CODE_EDGE,
        endEdge: CODE_EDGE,
        wrappers: [...wrappers, (inner) => <code>{inner}</code>],
      });
      return;
    }

    if (child.type === "sup") {
      raws.push({
        text: textOf(child.props.children),
        style: "note",
        unbreakable: true,
        startEdge: NOTE_EDGE,
        endEdge: 0,
        wrappers: [...wrappers, () => <>{withoutIds(child)}</>],
      });
      return;
    }

    if (child.type === "a") {
      const { children, id: _id, ...rest } = child.props as ComponentProps<"a">;
      walk(children, [...wrappers, (inner) => <a {...rest}>{inner}</a>], raws);
      return;
    }

    if (child.type === "strong" || child.type === "em") {
      const Tag = child.type;
      walk(
        child.props.children,
        [...wrappers, (inner) => <Tag>{inner}</Tag>],
        raws,
      );
      return;
    }

    throw new Error("Unsupported paragraph content");
  });
};

const normalize = (raws: Raw[]): Piece[] => {
  const pieces: Piece[] = [];
  let started = false;
  let pendingSpace = false;
  let offset = 0;

  const push = (raw: Raw) => {
    if (!raw.text) return;
    const piece: Piece = {
      ...raw,
      start: offset,
      end: offset + raw.text.length,
    };
    offset = piece.end;
    pieces.push(piece);
    started = true;
  };

  for (const raw of raws) {
    if (raw.unbreakable) {
      const text = raw.text.replace(/\s+/g, " ").trim();
      if (!text) continue;
      if (started && pendingSpace) push(space());
      pendingSpace = false;
      push({ ...raw, text });
      continue;
    }

    const collapsed = raw.text.replace(/\s+/g, " ");
    const leading = /^\s/.test(raw.text);
    const trailing = /\s$/.test(raw.text);
    const text = collapsed.trim();
    if (!text) {
      if (/\s/.test(raw.text) && started) pendingSpace = true;
      continue;
    }
    if (started && (leading || pendingSpace)) push(space());
    pendingSpace = trailing;
    push({ ...raw, text, unbreakable: false, startEdge: 0, endEdge: 0 });
  }

  return pieces;
};

const justify = (children: ReactNode) => {
  const raws: Raw[] = [];
  walk(children, [], raws);
  const pieces = normalize(raws);
  if (pieces.length === 0) return null;

  const runs: Run<MeasureStyle>[] = pieces.map((piece) =>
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

  const prepared = addKerning(
    prepare(runs, (text, style) => measureText(text, style)),
    (text, style) => measureText(text, style),
  );
  const bands = compileStatic(prepared, MIN_WIDTH, MAX_WIDTH);
  const fitted = bands.filter((band) => band.lines !== null);
  if (fitted.length === 0) return null;

  const source = pieces.map((piece) => piece.text).join("");
  const className = `j${createHash("sha256").update(source).digest("hex").slice(0, 10)}`;
  const counts: { min: number; max: number; lines: number }[] = [];

  for (const band of fitted) {
    const lines = band.lines?.length ?? 0;
    if (!lines) continue;
    const last = counts.at(-1);
    if (last && last.lines === lines && last.max === band.min) {
      last.max = band.max;
      continue;
    }
    counts.push({ min: band.min, max: band.max, lines });
  }

  const css = counts
    .map(
      (band) =>
        `@container (width>=${band.min}px) and (width<${band.max}px){.${className}>.lock{--j-lines:${band.lines}}}`,
    )
    .join("");

  return { className, css };
};

export function JustifiedParagraph({ children }: { children: ReactNode }) {
  if (hasBackref(children)) return <p>{children}</p>;

  try {
    const laid = justify(children);
    if (!laid) return <p>{children}</p>;
    return (
      <ReadyParagraph className={laid.className} css={laid.css}>
        {children}
      </ReadyParagraph>
    );
  } catch {
    return <p>{children}</p>;
  }
}
