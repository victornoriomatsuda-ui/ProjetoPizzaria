"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { LoginAction } from "@/actions/auth";
import {
    AlertCircle,
    Eye,
    EyeOff,
    LoaderCircle,
    LockKeyhole,
    Mail,
    Pizza,
} from "lucide-react";
import { Button } from "../ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export function LoginForm() {
    const [state, formAction, isPending] = useActionState(LoginAction, null);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();

    useEffect(() => {
        if (state?.success && state.redirectTo) {
            router.replace(state.redirectTo);
        }
    }, [state, router]);

    return (
        <Card className="mx-auto w-full max-w-md gap-0 overflow-hidden rounded-md border border-[#e5e7eb] bg-white py-0 text-[#18181b] shadow-none ring-0">
            <CardHeader className="items-center gap-2 border-b border-[#e5e7eb] px-6 pb-5 pt-8 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-md bg-[#dc2626] text-white">
                    <Pizza className="size-6" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                    <CardTitle className="font-heading text-2xl font-bold tracking-tight text-[#18181b]">
                        Pizzaria
                    </CardTitle>
                    <CardDescription className="text-sm text-[#52525b]">
                        Entre na sua conta
                    </CardDescription>
                </div>
            </CardHeader>

            <CardContent className="px-6 py-6">
                <form action={formAction} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                        <Label
                            htmlFor="email"
                            className="text-sm font-semibold text-[#18181b]"
                        >
                            Email
                        </Label>
                        <div className="relative flex items-center">
                            <Mail
                                className="pointer-events-none absolute left-3 size-4 text-[#71717a]"
                                aria-hidden="true"
                            />
                            <Input
                                type="email"
                                id="email"
                                name="email"
                                placeholder="Email"
                                autoComplete="email"
                                required
                                disabled={isPending}
                                aria-invalid={Boolean(state?.error)}
                                aria-describedby={
                                    state?.error ? "login-error" : undefined
                                }
                                className="h-10 rounded-md border-[#e5e7eb] bg-white pl-10 pr-3 text-sm text-[#18181b] placeholder:text-[#71717a] focus-visible:border-[#18181b] focus-visible:ring-0"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label
                            htmlFor="password"
                            className="text-sm font-semibold text-[#18181b]"
                        >
                            Senha
                        </Label>
                        <div className="relative flex items-center">
                            <LockKeyhole
                                className="pointer-events-none absolute left-3 size-4 text-[#71717a]"
                                aria-hidden="true"
                            />
                            <Input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                placeholder="Digite sua senha"
                                autoComplete="current-password"
                                required
                                disabled={isPending}
                                aria-invalid={Boolean(state?.error)}
                                aria-describedby={
                                    state?.error ? "login-error" : undefined
                                }
                                className="h-10 rounded-md border-[#e5e7eb] bg-white pl-10 pr-12 text-sm text-[#18181b] placeholder:text-[#71717a] focus-visible:border-[#18181b] focus-visible:ring-0"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={
                                    showPassword ? "Ocultar senha" : "Mostrar senha"
                                }
                                aria-pressed={showPassword}
                                onClick={() => setShowPassword((visible) => !visible)}
                                disabled={isPending}
                                className="absolute right-1.5 text-[#71717a] hover:bg-[#f3f4f6] hover:text-[#18181b]"
                            >
                                {showPassword ? (
                                    <EyeOff className="size-4" aria-hidden="true" />
                                ) : (
                                    <Eye className="size-4" aria-hidden="true" />
                                )}
                            </Button>
                        </div>
                    </div>

                    {state?.error && (
                        <p
                            id="login-error"
                            role="alert"
                            className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
                        >
                            <AlertCircle
                                className="mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                            {state.error}
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={isPending}
                        className="h-10 w-full rounded-md bg-[#dc2626] text-sm font-semibold text-white hover:bg-[#b91c1c] focus-visible:ring-[#dc2626]/30"
                    >
                        {isPending ? (
                            <>
                                <LoaderCircle
                                    className="size-4 animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                />
                                Acessando...
                            </>
                        ) : (
                            "Acessar"
                        )}
                    </Button>
                </form>
            </CardContent>

            <CardFooter className="mx-0 mb-0 justify-center rounded-none border-t border-[#e5e7eb] bg-[#f3f4f6] px-6 py-4">
                <p className="text-center text-sm text-[#52525b]">
                    Não tem uma conta?{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-[#1d4ed8] underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
                    >
                        Cadastre-se
                    </Link>
                </p>
            </CardFooter>
        </Card>
    );
}
