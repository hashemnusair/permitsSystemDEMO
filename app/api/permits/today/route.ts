import { NextResponse } from "next/server";
import { getTodaysInspections } from "@/lib/sheets";

export async function GET() {
    try {
        const inspections = await getTodaysInspections();
        return NextResponse.json(inspections);
    } catch (error) {
        console.error("Error fetching today's inspections:", error);
        return NextResponse.json(
            { error: "Failed to fetch inspections" },
            { status: 500 }
        );
    }
}
