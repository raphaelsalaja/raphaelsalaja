import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";
import styles from "./styles.module.css";

export function Frame({
  controls,
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  controls?: ReactNode;
}) {
  return (
    <div className={styles.root}>
      <div className={clsx(styles.frame, className)} data-frame {...props}>
        {children}
      </div>
      {controls}
    </div>
  );
}
