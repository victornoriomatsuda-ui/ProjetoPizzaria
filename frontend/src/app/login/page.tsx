import { Suspense } from "react";
import { LoginForm } from "@/components/forms/loginForm";
import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";

async function RedirectAuthenticatedUser() {
  const user = await getUser();
  if (user) {
    redirect("/dashboard");
  }

  return null;
}
export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#141416] px-4 py-8">
      <div className="w-full">
        <LoginForm />
        <Suspense
          fallback={<span className="sr-only">Checking your session...</span>}
        >
          <RedirectAuthenticatedUser />
        </Suspense>
      </div>
    </main>
  );
}
