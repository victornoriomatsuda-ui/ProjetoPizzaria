import { Suspense } from "react";
import { LoginForm } from "@/components/forms/loginForm";
import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";

async function RedirectAuthenticatedUser(){
    const user = await getUser();
    if(user){
        redirect("/dashboard");
    }

    return null;
}
export default function Login(){
    return(
        <div className="bg-chart-4 min-h-screen flex items-center justify-center px-4 py-8">
            <div className="w-full">
                <LoginForm/>
                <Suspense fallback={<span className="sr-only">Checking your session...</span>}>
                    <RedirectAuthenticatedUser/>
                </Suspense>
            </div>
        </div>
    );
}
