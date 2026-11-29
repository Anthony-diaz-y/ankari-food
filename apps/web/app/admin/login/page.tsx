import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";
import { Wordmark } from "@/components/wordmark";

export const metadata: Metadata = { title: "Ingresar" };

// Reads searchParams per request; a blocking route avoids the instant-shell
// warning that cacheComponents raises for URL data outside <Suspense>.
export const instant = false;

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { expired } = await searchParams;

  return (
    <div className="grid min-h-dvh place-items-center bg-cream px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Wordmark />
        </div>
        <h1 className="mb-6 text-center font-display text-3xl">
          Panel de administración
        </h1>
        <LoginForm expired={expired !== undefined} />
      </div>
    </div>
  );
}
