import { NextResponse } from "next/server";
import { getPermits } from "@/lib/sheets";
import type { PermitFilter, Department, PermitStatus, State } from "@/types/permit";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);

        const filter: PermitFilter = {
            search: searchParams.get("search") || undefined,
            department: (searchParams.get("department") as Department) || undefined,
            state: (searchParams.get("state") as State) || undefined,
            county: searchParams.get("county") || undefined,
            status: (searchParams.get("status") as PermitStatus) || undefined,
            dateFrom: searchParams.get("dateFrom") || undefined,
            dateTo: searchParams.get("dateTo") || undefined,
            isArchived: searchParams.get("isArchived") === "true",
            sortBy:
                (searchParams.get("sortBy") as PermitFilter["sortBy"]) || "dateNewest",
        };

        const permits = await getPermits(filter);

        // Pagination
        const page = parseInt(searchParams.get("page") || "1");
        const perPage = parseInt(searchParams.get("perPage") || "25");
        const start = (page - 1) * perPage;
        const paginated = permits.slice(start, start + perPage);

        return NextResponse.json({
            data: paginated,
            total: permits.length,
            page,
            perPage,
            totalPages: Math.ceil(permits.length / perPage),
        });
    } catch (error) {
        console.error("Error fetching permits:", error);
        return NextResponse.json(
            { error: "Failed to fetch permits" },
            { status: 500 }
        );
    }
}
