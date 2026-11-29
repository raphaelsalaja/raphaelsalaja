"use client";

import { MotionConfig, motion } from "motion/react";
import { useState } from "react";
import useMeasure from "react-use-measure";
import { Frame } from "@/components/frame";
import { IconCircleCheckFill } from "@/components/icons";
import styles from "./styles.module.css";

enum State {
  Idle = "idle",
  Loading = "loading",
  Success = "success",
}

export function SecondaryAction() {
  const [state, setState] = useState(State.Idle);
  const [ref, bounds] = useMeasure();

  const nextStateMap: Record<State, State> = {
    [State.Idle]: State.Loading,
    [State.Loading]: State.Success,
    [State.Success]: State.Idle,
  };

  function handleClick() {
    setState((prev) => nextStateMap[prev]);
  }

  return (
    <Frame>
      <div className={styles.container}>
        <MotionConfig
          transition={{
            scale: {
              duration: 0.5,
              type: "spring",
              bounce: 0.3,
            },
            default: {
              ease: [0.19, 1, 0.22, 1],
              duration: 0.4,
            },
          }}
        >
          <motion.button
            layout
            initial={false}
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
            transformTemplate={(_latest, generated) =>
              `translate(-50%, -50%) ${generated}`
            }
            animate={{
              width: bounds.width > 10 ? bounds.width : "auto",
            }}
            onClick={handleClick}
            data-state={state.toLowerCase()}
            className={styles.button}
          >
            <div
              ref={ref}
              style={{
                whiteSpace: "nowrap",
                width: "fit-content",
                position: "relative",
              }}
              className={styles.inner}
            >
              <motion.div
                key="success"
                layout="position"
                initial={false}
                animate={{
                  opacity: state === State.Success ? 1 : 0,
                  scale: state === State.Success ? 1 : 0,
                }}
                className={styles.icon}
                style={{
                  width: state === State.Success ? "auto" : 0,
                  marginRight: state === State.Success ? 8 : 0,
                }}
              >
                <Check />
              </motion.div>

              <motion.div
                key="loading"
                layout="position"
                initial={false}
                animate={{
                  opacity: state === State.Loading ? 1 : 0,
                  scale: state === State.Loading ? 1 : 0,
                }}
                className={styles.icon}
                style={{
                  width: state === State.Loading ? "auto" : 0,
                  marginRight: state === State.Loading ? 8 : 0,
                }}
              >
                <Spinner />
              </motion.div>

              <motion.span
                layout="position"
                initial={false}
                animate={{
                  opacity:
                    state === State.Loading || state === State.Idle ? 1 : 0,
                }}
                className={styles.label}
                style={{
                  width:
                    state === State.Loading || state === State.Idle
                      ? "auto"
                      : 0,
                }}
              >
                Run
              </motion.span>
              <motion.span
                layout="position"
                initial={false}
                animate={{
                  opacity: state === State.Loading ? 1 : 0,
                }}
                className={styles.label}
                style={{
                  width: state === State.Loading ? "auto" : 0,
                }}
              >
                ning
              </motion.span>
              <motion.span
                layout="position"
                initial={false}
                className={styles.label}
              >
                {state !== State.Success && <>&nbsp;</>}
                Simulation
              </motion.span>
              <motion.span
                layout="position"
                initial={false}
                animate={{
                  opacity: state === State.Success ? 1 : 0,
                }}
                className={styles.label}
                style={{
                  width: state === State.Success ? "auto" : 0,
                }}
              >
                &nbsp;Done!
              </motion.span>
            </div>
          </motion.button>
        </MotionConfig>
      </div>
    </Frame>
  );
}

const Check = () => (
  <motion.div className={styles.check}>
    <IconCircleCheckFill
      size={18}
      style={{ color: "var(--white)" }}
      className={styles.svg}
    />
  </motion.div>
);

const Spinner = () => (
  <motion.div
    initial={{ rotate: 180 }}
    animate={{
      rotate: 0,
    }}
    exit={{
      position: "absolute",
      rotate: -180,
      transition: {
        duration: 0.4,
        ease: [0.175, 0.885, 0.32, 0.98],
      },
    }}
    transition={{
      duration: 0.4,
      ease: [0.175, 0.885, 0.32, 0.98],
      delay: 0.4,
    }}
    className={styles.spinner}
  >
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={styles.svg}
    >
      <circle
        cx="9"
        cy="9"
        r="7"
        stroke="var(--white)"
        strokeOpacity="0.2"
        strokeWidth="2.5"
      />
      <path
        d="M16 9C16 5.13401 12.866 2 9 2"
        stroke="var(--white)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  </motion.div>
);
