export const easeOut = [0.22, 1, 0.36, 1] as const;
export const easeSmooth = [0.16, 1, 0.3, 1] as const;

export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: easeSmooth },
  },
};

export const fadeUpItem = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: easeSmooth },
  },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: easeSmooth },
  },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: easeSmooth },
  },
};

export const stagger = {
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
};

export const staggerSlow = {
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: easeSmooth },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.28, ease: easeSmooth },
  },
};

export const spring = {
  type: 'spring' as const,
  stiffness: 120,
  damping: 18,
};

export const springSoft = {
  type: 'spring' as const,
  stiffness: 100,
  damping: 20,
  mass: 0.8,
};

export const viewport = {
  once: true,
  margin: '-48px' as const,
};
