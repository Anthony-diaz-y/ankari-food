import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Administración", template: "%s | Administración" },
  robots: { index: false, follow: false, nocache: true },
};

// Every admin page reads the session cookie, so it renders per request and is
// never cached; the Suspense boundary keeps the build from prerendering it.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <p className="wrap py-16 text-sm text-cacao-3" role="status">
          Cargando…
        </p>
      }
    >
      {children}
    </Suspense>
  );
}
