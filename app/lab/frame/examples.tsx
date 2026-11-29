"use client";

import { useState } from "react";
import { Control, Controls } from "@/components/controls";
import { Frame } from "@/components/frame";
import styles from "./styles.module.css";

const versions = ["First result", "After the pass"] as const;

type Version = (typeof versions)[number];

export function ControlledFrame() {
  const [version, setVersion] = useState<Version>("First result");

  return (
    <Frame
      className={styles.stage}
      controls={
        <Controls>
          <Control
            label="Version"
            options={versions}
            value={version}
            onChange={setVersion}
          />
        </Controls>
      }
    >
      <p className={styles.line}>{version}</p>
    </Frame>
  );
}
