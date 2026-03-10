"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import type { AuthUser } from "@/types/permit";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 2, // 2 minutes
            refetchOnWindowFocus: true,
        },
    },
});

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [user, setUser] = useState<AuthUser | null>(null);

    useEffect(() => {
        // Get user info from the auth cookie via a lightweight API call
        fetch("/api/auth/me")
            .then((r) => r.json())
            .then((data) => {
                if (data.user) setUser(data.user);
            })
            .catch(() => { });
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <div className="min-h-screen bg-slate-50">
                <Sidebar user={user} />
                <main className="lg:ml-64 min-h-screen">
                    {children}
                </main>
            </div>
        </QueryClientProvider>
    );
}
