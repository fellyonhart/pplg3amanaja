"use client";

import { AppProviders } from "@/components/providers/AppProviders";

export function ProvidersWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppProviders>{children}</AppProviders>;
}
