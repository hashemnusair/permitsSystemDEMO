"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, ChevronDown, LogOut, User } from "lucide-react";
import type { AuthUser } from "@/types/permit";

interface TopBarProps {
    title: string;
    user: AuthUser | null;
}

export function TopBar({ title, user }: TopBarProps) {
    const router = useRouter();

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    };

    return (
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:px-8">
            <div className="lg:ml-0 ml-12">
                <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
                    {title}
                </h1>
            </div>

            <div className="flex items-center gap-3">
                {/* Notification bell (placeholder) */}
                <Button
                    variant="ghost"
                    size="sm"
                    className="text-slate-400 hover:text-slate-600 h-9 w-9 p-0 relative"
                >
                    <Bell className="h-[18px] w-[18px]" />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600" />
                </Button>

                {/* User dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center gap-2 h-9 px-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-accent outline-none cursor-pointer">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                            {user?.name?.charAt(0) || "U"}
                        </div>
                        <span className="text-sm font-medium hidden sm:inline">
                            {user?.name || "User"}
                        </span>
                        <ChevronDown className="h-3.5 w-3.5" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem className="cursor-pointer">
                            <User className="mr-2 h-4 w-4" />
                            Profile
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            className="cursor-pointer text-red-600 focus:text-red-600"
                            onClick={handleLogout}
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Sign Out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
