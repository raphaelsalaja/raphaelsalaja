import type { Metadata } from "next";
import { Fragment } from "react";
import { Demo } from "@/components/demo";
import { DurationDemo } from "@/content/library/a-note-on-timing/demos/demo";
import { PressDemo } from "@/content/library/good-enough/demos/demo";
import { MatchDemo } from "@/content/library/on-copying/demos/demo";
import { QuietDemo } from "@/content/library/quiet-software/demos/demo";
import { LastTenPercentDemo } from "@/content/library/the-last-10-percent/demos/demo";
import { PassDemo } from "@/content/library/what-the-model-misses/demos/demo";
import { SpringDemo } from "@/content/library/when-to-use-a-spring/demos/demo";
import { captions } from "./captions";
import styles from "./styles.module.css";

import "@/styles/mdx.css";

export const metadata: Metadata = {
  title: "Cards and Captions",
  robots: { index: false, follow: false },
};

const cards = [
  {
    title: "What the Model Misses",
    href: "/library/what-the-model-misses",
    Card: PassDemo,
  },
  {
    title: "Good Enough",
    href: "/library/good-enough",
    Card: PressDemo,
  },
  {
    title: "Quiet Software",
    href: "/library/quiet-software",
    Card: QuietDemo,
  },
  {
    title: "The Last 10%",
    href: "/library/the-last-10-percent",
    Card: LastTenPercentDemo,
  },
  {
    title: "When to Use a Spring",
    href: "/library/when-to-use-a-spring",
    Card: SpringDemo,
  },
  {
    title: "A Note on Timing",
    href: "/library/a-note-on-timing",
    Card: DurationDemo,
  },
  {
    title: "On Copying",
    href: "/library/on-copying",
    Card: MatchDemo,
  },
];

export default function Page() {
  const all = captions();
  const library = all.filter((item) => item.place === "library");
  const work = all.filter((item) => item.place === "work");

  return (
    <article className="prose">
      <header>
        <div>
          <h1>Cards and Captions</h1>
        </div>
      </header>
      <p>
        Every caption under a figure, and every card a post puts on stage, as
        they stand. A library note names the one thing the picture leaves out.
        The {work.length} work captions are a measurement or an instruction.
      </p>
      <h2>Library</h2>
      {library.map((item) => (
        <div key={`${item.href}-${item.text}`} className={styles.item}>
          <p className={styles.source}>
            <a href={item.href}>{item.title}</a>
          </p>
          <sub>{item.text}</sub>
          {item.again && (
            <p className={styles.follow}>
              <span className={styles.kicker}>The paragraph under it</span>
              {item.again}
            </p>
          )}
          {item.name && (
            <p className={styles.follow}>
              <span className={styles.kicker}>Name on the figure</span>
              {item.name}
            </p>
          )}
        </div>
      ))}
      <h2>Work</h2>
      <p>A measurement, or what to do with the figure.</p>
      {work.map((item) => (
        <div key={`${item.href}-${item.text}`} className={styles.item}>
          <p className={styles.source}>
            <a href={item.href}>{item.title}</a>
          </p>
          <sub>{item.text}</sub>
        </div>
      ))}
      <h2>Cards</h2>
      <p>
        Seven stages from the library. Each one opens on a single version, and
        its controls sit underneath.
      </p>
      {cards.map(({ title, href, Card }) => (
        <Fragment key={href}>
          <h3>
            <a href={href}>{title}</a>
          </h3>
          <Demo>
            <Card />
          </Demo>
        </Fragment>
      ))}
    </article>
  );
}
