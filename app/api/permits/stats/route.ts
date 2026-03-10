import { NextResponse } from "next/server";
import { getPermits } from "@/lib/sheets";
import { isDateToday, isDateThisWeek, isDateThisMonth } from "@/lib/utils";
import type { PermitStats } from "@/types/permit";

export async function GET() {
    try {
        const activePermits = await getPermits({ isArchived: false });

        const stats: PermitStats = {
            totalActive: activePermits.length,
            inspectionsThisWeek: activePermits.filter((p) =>
                isDateThisWeek(p.inspectionDate)
            ).length,
            pendingApproval: activePermits.filter(
                (p) => p.status === "Pending" || p.status === "In Review"
            ).length,
            closedThisMonth: activePermits.filter(
                (p) => p.status === "Closed" && isDateThisMonth(p.lastUpdated)
            ).length,
        };

        return NextResponse.json(stats);
    } catch (error) {
        console.error("Error fetching stats:", error);
        return NextResponse.json(
            { error: "Failed to fetch stats" },
            { status: 500 }
        );
    }
}
