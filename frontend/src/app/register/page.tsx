import { Suspense } from "react";
import { RegisterForm } from "@/components/forms/registerForm";
import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";

async function RegisterContent() {
  const user = await getUser();
  if (user) {
    redirect("/dashboard");
  }

  return <RegisterForm />;
}

export default function Register() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#141416] px-4 py-8">
      <div className="w-full">
        <Suspense
          fallback={
            <div className="mx-auto flex min-h-96 w-full max-w-md items-center justify-center rounded-md border border-[#323236] bg-[#222225] text-sm text-[#a1a1aa]"
              role="status"
            >
              Carregando cadastro...
            </div>
          }
        >
          <RegisterContent />
        </Suspense>
      </div>
    </main>
  );
}
