export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const stagger = {
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

export const spring = {
  type: 'spring' as const,
  stiffness: 120,
  damping: 18,
};

export const easeOut = [0.22, 1, 0.36, 1] as const;
