import type { ReactNode } from "react";

import { Providers } from "../providers";

interface ExplorerLayoutProps {
  children: ReactNode;
}

/**
 * Query + portal providers wrap the explorer routes only. Isolated pages such
 * as `/design-system` skip this JavaScript.
 */
export default function ExplorerLayout({ children }: ExplorerLayoutProps) {
  return <Providers>{children}</Providers>;
}
