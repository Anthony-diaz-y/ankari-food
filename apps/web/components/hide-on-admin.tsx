"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Public header/footer are not shown inside the admin panel. */
export function HideOnAdmin({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  return children;
}
