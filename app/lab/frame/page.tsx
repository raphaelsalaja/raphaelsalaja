import type { Metadata } from "next";
import { Demo } from "@/components/demo";
import { Frame } from "@/components/frame";
import { ControlledFrame } from "./examples";
import styles from "./styles.module.css";

import "@/styles/mdx.css";

export const metadata: Metadata = {
  title: "Frame",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <article className="prose">
      <header>
        <div>
          <h1>Frame</h1>
        </div>
      </header>
      <p>
        One component for a demo stage. It draws the card, and any control
        passed into it sits underneath.
      </p>
      <h2>The card</h2>
      <Demo>
        <Frame className={styles.stage}>
          <p className={styles.line}>Nothing else on the stage.</p>
        </Frame>
      </Demo>
      <h2>With a control</h2>
      <Demo>
        <ControlledFrame />
      </Demo>
    </article>
  );
}
