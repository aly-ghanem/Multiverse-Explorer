"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { PortalTransitionProvider } from "@/lib/design/portal-transition";
import { getQueryClient } from "@/lib/query/get-query-client";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(() => getQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <PortalTransitionProvider>{children}</PortalTransitionProvider>
    </QueryClientProvider>
  );
}
