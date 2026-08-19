export const motionDurations = {
  snap: 0.12,
  shift: 0.18,
  reveal: 0.18,
  exit: 0.14,
  press: 0.08,
} as const;

export const motionEase = {
  snap: [0.2, 0.8, 0.2, 1] as const,
  shift: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
};

export const settleSpring = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

export const revealStagger = 0.032;
export const revealStaggerCap = 0.16;
export const pressScale = 0.985;
