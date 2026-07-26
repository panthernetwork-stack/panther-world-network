import { motion } from "framer-motion";

/**
 * FadeIn — wraps children with a subtle fade-up entrance animation.
 * Props:
 *   delay  — stagger offset in seconds (default 0)
 *   y      — vertical offset to animate from (default 16)
 *   className — forwarded to the motion div
 */
export default function FadeIn({ children, delay = 0, y = 16, className = "", ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}