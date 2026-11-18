import { motion, useReducedMotion } from 'framer-motion';

function AnimatedSectionHeading({ children, className = '', id }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.h2
      id={id}
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 40, scale: 0.97 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.2, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.h2>
  );
}

export default AnimatedSectionHeading;
