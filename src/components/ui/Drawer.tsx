"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
} from "framer-motion";
import { useState, type ReactNode } from "react";

import { CloseButton } from "@/components/ui/CloseButton";
import { motionDurations, motionEase, settleSpring } from "@/lib/design/motion";

interface DrawerProps {
  title: string;
  /** Omit when the caller mounts this component only after already
   * driving `open` to true itself (e.g. to defer the framer-motion
   * bundle until first interaction) — no internal Radix trigger is
   * rendered in that case. */
  trigger?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Drawer({
  title,
  trigger,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
}: DrawerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const prefersReducedMotion = useReducedMotion();
  const dragControls = useDragControls();

  return (
    <Dialog.Root open={isOpen} onOpenChange={setOpen}>
      {trigger ? <Dialog.Trigger asChild>{trigger}</Dialog.Trigger> : null}
      <AnimatePresence>
        {isOpen ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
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
                className="fixed inset-x-0 bottom-0 z-50 max-h-[88vh] overflow-y-auto rounded-t-overlay border border-line bg-orbit-overlay shadow-[var(--shadow-modal)] sm:inset-y-0 sm:right-0 sm:left-auto sm:h-full sm:w-[min(100%,24rem)] sm:rounded-none sm:rounded-l-overlay"
                initial={
                  prefersReducedMotion ? false : { y: 48, x: 0, opacity: 0.8 }
                }
                animate={{
                  y: 0,
                  x: 0,
                  opacity: 1,
                  transition: prefersReducedMotion
                    ? { duration: 0 }
                    : settleSpring,
                }}
                exit={{
                  y: 32,
                  opacity: 0,
                  transition: {
                    duration: motionDurations.exit,
                    ease: motionEase.exit,
                  },
                }}
                drag={prefersReducedMotion ? false : "y"}
                dragControls={dragControls}
                dragListener={false}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0.04, bottom: 0.35 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 96 || info.velocity.y > 640) {
                    setOpen(false);
                  }
                }}
              >
                <div
                  className="flex cursor-grab justify-center pt-3 sm:hidden"
                  onPointerDown={(event) => dragControls.start(event)}
                >
                  <div
                    aria-hidden="true"
                    className="h-1 w-12 rounded-pill bg-line"
                  />
                </div>
                <div className="flex items-center justify-between px-4 pt-3 pb-2">
                  <Dialog.Title className="font-display text-2xl leading-8 font-semibold tracking-[-0.02em] text-signal">
                    {title}
                  </Dialog.Title>
                  <CloseButton
                    label={`Close ${title}`}
                    onClick={() => setOpen(false)}
                  />
                </div>
                <div className="px-4 pb-6">{children}</div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
