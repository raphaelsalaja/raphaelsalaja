import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { posts } from "@/data/library";
import { workPages } from "@/data/work";

export type Shape = "pair" | "tour" | "count";

export type Caption = {
  href: string;
  title: string;
  text: string;
  place: "library" | "work";
  shape: Shape;
  /** The paragraph that follows the caption, when it says the caption again. */
  again: string;
  /** A second wording of the same figure, from its accessible name. */
  name: string;
};

const STOP = new Set([
  "with",
  "that",
  "this",
  "from",
  "they",
  "them",
  "have",
  "been",
  "into",
  "over",
  "when",
  "what",
  "each",
  "same",
  "than",
  "then",
  "only",
  "just",
  "about",
  "after",
  "before",
  "under",
  "while",
  "where",
  "there",
  "their",
  "which",
  "would",
  "could",
  "every",
  "through",
  "does",
  "and",
  "the",
]);

const plain = (raw: string) =>
  raw
    .replace(/<[^>]+>/g, "")
    .replace(/\[\^[^\]]+\]/g, "")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

const words = (value: string) =>
  new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !STOP.has(word)),
  );

const share = (a: string, b: string) => {
  const left = words(a);
  const right = words(b);
  if (!left.size || !right.size) return { ratio: 0, count: 0 };
  let count = 0;
  for (const word of left) if (right.has(word)) count += 1;
  return { ratio: count / Math.min(left.size, right.size), count };
};

const saysItAgain = (caption: string, next: string) => {
  if (!next) return false;
  const { ratio, count } = share(caption, next);
  return ratio >= 0.4 || count >= 5;
};

const shapeOf = (text: string): Shape => {
  if (
    /\b(on the left|on the right|in the first|after the pass|in the loud|in the quiet|in the top row|in the bottom row|the first card|at 90%)\b/i.test(
      text,
    )
  ) {
    return "pair";
  }
  if (
    /\b(the line|both lines|a curve|draws?|climbs|steps down|jitters|splits into)\b/i.test(
      text,
    )
  ) {
    return "tour";
  }
  return "count";
};

const labelsIn = (dir: string) => {
  if (!existsSync(dir)) return [];
  const found: string[] = [];
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".tsx")) continue;
    const source = readFileSync(path.join(dir, file), "utf8");
    for (const match of source.matchAll(
      /(?:aria-label|label)="([^"]{40,})"/g,
    )) {
      found.push(plain(match[1]));
    }
  }
  return found;
};

const readPost = (
  href: string,
  title: string,
  file: string,
  demos: string,
  place: Caption["place"],
) => {
  if (!existsSync(file)) return [];
  const source = readFileSync(file, "utf8");
  const labels = labelsIn(demos);
  const used = new Set<number>();

  return [...source.matchAll(/<sub>([\s\S]*?)<\/sub>/g)].map((match) => {
    const text = plain(match[1]);
    const end = (match.index ?? 0) + match[0].length;
    const rest = source.slice(end).replace(/^\s+/, "");
    const next =
      rest.startsWith("<") || rest.startsWith("#")
        ? ""
        : plain(rest.split(/\n\s*\n/)[0] ?? "");
    let name = "";
    let best = 0;
    let bestIndex = -1;
    labels.forEach((label, index) => {
      if (used.has(index)) return;
      const score = share(text, label).ratio;
      if (score > best) {
        best = score;
        name = label;
        bestIndex = index;
      }
    });
    if (best < 0.45 || name === text) name = "";
    else used.add(bestIndex);

    return {
      href,
      title,
      text,
      place,
      shape: shapeOf(text),
      again: saysItAgain(text, next) ? next : "",
      name,
    } satisfies Caption;
  });
};

export const captions = (): Caption[] =>
  [
    ...posts.map((post) =>
      readPost(
        `/library/${post.slug}`,
        post.title,
        path.join(process.cwd(), "content/library", post.slug, "index.mdx"),
        path.join(process.cwd(), "content/library", post.slug, "demos"),
        "library",
      ),
    ),
    ...workPages.map((item) =>
      readPost(
        item.href,
        item.title,
        path.join(
          process.cwd(),
          "content/work",
          item.href.replace("/work/", ""),
          "index.mdx",
        ),
        path.join(
          process.cwd(),
          "content/work",
          item.href.replace("/work/", ""),
          "demos",
        ),
        "work",
      ),
    ),
  ].flat();
