import { useRef } from "react";
import { motion, useInView, useScroll, useSpring } from "framer-motion";

/**
 * TreeSpine.jsx — the signature scroll-linked connected tree structure
 * (PROJECT_BIBLE.md §4).
 *
 * <TreeSpine> wraps the page content and renders a vertical hairline SVG trunk
 * down the left margin (desktop) / left edge (mobile). The active accent trunk
 * draws downward smoothly via framer-motion (useScroll + useSpring), with the
 * stroke-dashoffset tied to scroll progress.
 */
export default function TreeSpine({ children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const draw = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 24,
    mass: 0.4,
  });

  return (
    <div className="tree-wrap" ref={ref}>
      <div className="tree-spine" aria-hidden="true">
        <svg className="tree-spine__svg" viewBox="0 0 2 100" preserveAspectRatio="none">
          <path className="tree-spine__track" d="M1 0 V100" />
          <motion.path
            className="tree-spine__draw"
            d="M1 0 V100"
            style={{ pathLength: draw }}
          />
        </svg>
      </div>

      <div className="tree-wrap__content">{children}</div>
    </div>
  );
}

/**
 * <TreeNode> — reusable wrapper for each section on the tree.
 * Draws a horizontal SVG branch connector from the main trunk into the section
 * and lights up a crisp geometric dot node when the section scrolls into view.
 *
 * @param {string} index  Node index, e.g. "01"
 * @param {string} label  Node label, e.g. "About"
 */
export function TreeNode({ index, label, id, className = "", children }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px -55% 0px" });

  return (
    <div id={id} ref={ref} className={`tree-node ${className}`.trim()}>
      <div className="tree-node__connector" data-active={inView} aria-hidden="true">
        <svg
          className="tree-node__branch"
          viewBox="0 0 100 2"
          preserveAspectRatio="none"
        >
          <motion.path
            className="tree-node__branch-line"
            d="M0 1 H100"
            initial={false}
            animate={{ pathLength: inView ? 1 : 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </svg>
        <span className="tree-node__dot" />
      </div>

      {label && (
        <span className="sr-only">
          {index} {label}
        </span>
      )}

      {children}
    </div>
  );
}
