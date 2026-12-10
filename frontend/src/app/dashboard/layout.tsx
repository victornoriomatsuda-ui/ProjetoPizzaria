
import { Suspense } from "react";
import { MobileSidebar } from "@/components/dashboard/mobileSidebar";
import { Sidebar } from "@/components/dashboard/sidebar";
import { requiredAdminSession } from "@/lib/auth";
import { StaffChat } from "@/components/dashboard/staffChat";

async function AuthenticatedDashboardLayout({
    children
}:{
    children:React.ReactNode;
}) {

    const { user, token } = await requiredAdminSession();

    return (
    <div className="flex h-screen overflow-hidden text-white bg-chart-4 ">
        <Sidebar userName={user.name}/>
        <div className="flex flex-1 flex-col overflow-hidden">
            <MobileSidebar userName={user.name}/>
            <main className="flex-1 overflow-y-auto">
                <div className="container max-w-full px-4 py-6">{children}</div>
            </main>
        </div>
        <StaffChat token={token} />
    </div>
    );
}

export default function DashboardLayout({
    children
}:{
    children:React.ReactNode;
}) {
    return (
        <Suspense fallback={
            <div className="flex h-screen items-center justify-center bg-chart-4 text-white">
                Carregando painel...
            </div>
        }>
            <AuthenticatedDashboardLayout>{children}</AuthenticatedDashboardLayout>
        </Suspense>
    );
}