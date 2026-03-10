"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { TopBar } from "@/components/layout/TopBar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DepartmentBadge } from "@/components/shared/DepartmentBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    ClipboardList,
    Archive,
    CheckCircle2,
    ArrowRight,
    Calendar,
    FileStack,
    Clock,
    CircleDot,
} from "lucide-react";
import { formatFullDate, formatTime, formatDate } from "@/lib/utils";
import type { Permit, PermitStats, AuthUser } from "@/types/permit";

export default function HomePage() {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [user, setUser] = useState<AuthUser | null>(null);

    useEffect(() => {
        fetch("/api/auth/me")
            .then((r) => r.json())
            .then((data) => {
                if (data.user) setUser(data.user);
            })
            .catch(() => { });
    }, []);

    useEffect(() => {
        const interval = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(interval);
    }, []);

    const { data: inspections = [], isLoading: loadingInspections } = useQuery<Permit[]>({
        queryKey: ["todaysInspections"],
        queryFn: () => fetch("/api/permits/today").then((r) => r.json()),
    });

    const { data: stats, isLoading: loadingStats } = useQuery<PermitStats>({
        queryKey: ["permitStats"],
        queryFn: () => fetch("/api/permits/stats").then((r) => r.json()),
    });

    return (
        <>
            <TopBar title="Dashboard" user={user} />
            <div className="p-6 lg:p-8 space-y-8">
                {/* Today's Inspections */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="section-label mb-1">Today&apos;s Inspections</p>
                            <div className="flex items-center gap-3">
                                <h2 className="text-lg font-semibold text-slate-900">
                                    {formatFullDate(currentTime)}
                                </h2>
                                <span className="text-sm font-mono text-slate-400">
                                    {formatTime(currentTime)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {loadingInspections ? (
                        <div className="flex gap-4 overflow-x-auto pb-2">
                            {[1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="card-civic min-w-[300px] p-5 animate-pulse"
                                >
                                    <div className="h-4 bg-slate-200 rounded w-24 mb-3" />
                                    <div className="h-3 bg-slate-100 rounded w-32 mb-2" />
                                    <div className="h-3 bg-slate-100 rounded w-48" />
                                </div>
                            ))}
                        </div>
                    ) : inspections.length > 0 ? (
                        <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
                            {inspections.map((inspection) => (
                                <Card
                                    key={inspection.id}
                                    className="min-w-[300px] flex-shrink-0 card-civic p-5 hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <span className="font-permit text-blue-700 font-semibold text-sm">
                                            {inspection.jobNumber}
                                        </span>
                                        <DepartmentBadge department={inspection.department} />
                                    </div>
                                    <p className="font-permit text-xs text-slate-400 mb-2">
                                        {inspection.permitNumber}
                                    </p>
                                    <p className="text-sm text-slate-700 mb-1">
                                        {inspection.county}, {inspection.state}
                                    </p>
                                    <p className="text-xs text-slate-500 mb-3 line-clamp-1">
                                        {inspection.address}
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {formatDate(inspection.inspectionDate)}
                                        </div>
                                        <Link href={`/jobs/${inspection.id}`}>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-7 px-2 text-xs"
                                            >
                                                View Job <ArrowRight className="h-3 w-3 ml-1" />
                                            </Button>
                                        </Link>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <Card className="card-civic p-8 text-center">
                            <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto mb-3" />
                            <p className="text-sm font-medium text-slate-700">
                                No inspections scheduled for today
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                                All clear — check back tomorrow
                            </p>
                        </Card>
                    )}
                </section>

                {/* Stats + Navigation */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Quick Stats */}
                    <div className="lg:col-span-2">
                        <p className="section-label mb-3">Quick Overview</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <StatCard
                                label="Active Permits"
                                value={stats?.totalActive ?? 0}
                                icon={FileStack}
                                loading={loadingStats}
                                color="blue"
                            />
                            <StatCard
                                label="Inspections This Week"
                                value={stats?.inspectionsThisWeek ?? 0}
                                icon={Calendar}
                                loading={loadingStats}
                                color="cyan"
                            />
                            <StatCard
                                label="Pending Approval"
                                value={stats?.pendingApproval ?? 0}
                                icon={Clock}
                                loading={loadingStats}
                                color="amber"
                            />
                            <StatCard
                                label="Closed This Month"
                                value={stats?.closedThisMonth ?? 0}
                                icon={CircleDot}
                                loading={loadingStats}
                                color="green"
                            />
                        </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="space-y-3">
                        <p className="section-label mb-3">Quick Access</p>
                        <Link href="/permits">
                            <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white py-8 px-6 rounded-xl text-left justify-start h-auto shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-600">
                                        <ClipboardList className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-base">Primary Permits</p>
                                        <p className="text-blue-200 text-xs font-normal mt-0.5">
                                            Active and current permit jobs
                                        </p>
                                    </div>
                                </div>
                            </Button>
                        </Link>
                        <Link href="/archive">
                            <Button
                                variant="outline"
                                className="w-full border-slate-200 text-slate-700 hover:bg-slate-50 py-8 px-6 rounded-xl text-left justify-start h-auto mt-3"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100">
                                        <Archive className="h-5 w-5 text-slate-600" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-base">Archive Permits</p>
                                        <p className="text-slate-400 text-xs font-normal mt-0.5">
                                            Historical records from 2012 onward
                                        </p>
                                    </div>
                                </div>
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}

// Stat card subcomponent
function StatCard({
    label,
    value,
    icon: Icon,
    loading,
    color,
}: {
    label: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    loading: boolean;
    color: "blue" | "cyan" | "amber" | "green";
}) {
    const colorMap = {
        blue: { bg: "bg-blue-50", text: "text-blue-600", icon: "text-blue-500" },
        cyan: { bg: "bg-cyan-50", text: "text-cyan-600", icon: "text-cyan-500" },
        amber: {
            bg: "bg-amber-50",
            text: "text-amber-600",
            icon: "text-amber-500",
        },
        green: {
            bg: "bg-green-50",
            text: "text-green-600",
            icon: "text-green-500",
        },
    };
    const c = colorMap[color];

    return (
        <Card className="card-civic p-4">
            {loading ? (
                <div className="animate-pulse space-y-2">
                    <div className="h-8 bg-slate-100 rounded w-12" />
                    <div className="h-3 bg-slate-100 rounded w-20" />
                </div>
            ) : (
                <>
                    <div className="flex items-center justify-between mb-2">
                        <div
                            className={`flex h-8 w-8 items-center justify-center rounded-lg ${c.bg}`}
                        >
                            <Icon className={`h-4 w-4 ${c.icon}`} />
                        </div>
                    </div>
                    <p className={`text-2xl font-bold ${c.text} tracking-tight`}>
                        {value}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                </>
            )}
        </Card>
    );
}
