import { RegisterForm } from "@/components/forms/registerForm";
import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Register(){

    const user = await getUser();
        if(user){
            redirect("/dashboard");
        }

    return(
        <div className="bg-chart-4 min-h-screen flex items-center justify-center px-4 py-8">
            <div className="w-full">
                <RegisterForm/>
            </div>
        </div>
    ); 
}