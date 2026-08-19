"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

import { CloseButton } from "@/components/ui/CloseButton";
import { motionEase, motionDurations, settleSpring } from "@/lib/design/motion";

interface ModalProps {
  children: ReactNode;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function Modal({ children, title, open, onOpenChange }: ModalProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                key="modal-overlay"
                className="fixed inset-0 z-50 bg-void/70 backdrop-blur-[16px]"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{
                  opacity: 0,
                  transition: {
                    duration: motionDurations.exit,
                    ease: motionEase.exit,
                  },
                }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                key="modal-content"
                className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100vh-2rem)] w-[min(100%-2rem,48rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-overlay border border-line bg-orbit-overlay shadow-[var(--shadow-modal)]"
                initial={
                  prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                  transition: prefersReducedMotion
                    ? { duration: 0 }
                    : settleSpring,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.98,
                  transition: {
                    duration: motionDurations.exit,
                    ease: motionEase.exit,
                  },
                }}
              >
                <Dialog.Title className="sr-only">{title}</Dialog.Title>
                <CloseButton
                  label={`Close ${title}`}
                  onClick={() => onOpenChange(false)}
                  className="absolute top-4 right-4 z-10"
                />
                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
