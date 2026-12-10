
import { cookies } from "next/headers"
import { apiClient } from "./api";
import { User } from "./types";
import { redirect } from "next/navigation";

const COOKIE_NAME = "token"

export async function getToken(): Promise<string | undefined>{
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value
}

export async function setToken(token: string){
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token,{
        httpOnly: true,
        maxAge: 86400 * 30, // 30 dias
        path:"/",
        secure: process.env.NODE_ENV === "production"
    })
}

export async function removeToken(){
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME)
}

export async function getUser(): Promise< User | null> {
    try {
        const token = await getToken();
        console.log(token)
        if(!token){
            return null;
        }

        const user = await apiClient<User>("/me",{
            token:token
        })
        console.log(user)
        return user;

    } catch (error) {
        console.log(error)
        return null;

    }
}

export async function requiredAdmin(): Promise<User> {
    const user = await getUser();

    if(!user){
        redirect("/login")
    }

    if(user?.role !== "ADMIN"){
        redirect("/access-denied")
    }

    return user;
}

export async function requiredAdminSession(): Promise<{ user: User; token: string }> {
    const token = await getToken();

    if (!token) {
        redirect("/login");
    }

    let user: User;
    try {
        user = await apiClient<User>("/me", { token });
    } catch (error) {
        console.log(error);
        redirect("/login");
    }

    if (user.role !== "ADMIN") {
        redirect("/access-denied");
    }

    return { user, token };
}