import { NextResponse } from "next/server";
import { getStorage } from "@/lib/storage";
import { generateId } from "@/lib/utils";

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;
        const jobId = formData.get("jobId") as string;

        if (!file) {
            return NextResponse.json(
                { error: "No file provided" },
                { status: 400 }
            );
        }

        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json(
                { error: "File too large. Maximum size is 10MB." },
                { status: 400 }
            );
        }

        const storage = getStorage();
        const buffer = Buffer.from(await file.arrayBuffer());
        const url = await storage.upload(buffer, file.name, file.type);

        const attachment = {
            id: generateId(),
            filename: file.name,
            url,
            uploadedAt: new Date().toISOString(),
            uploadedBy: "User",
        };

        // If jobId provided, also update the permit record
        if (jobId) {
            const { addAttachment } = await import("@/lib/sheets");
            await addAttachment(jobId, attachment);
        }

        return NextResponse.json(attachment);
    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json(
            { error: "Failed to upload file" },
            { status: 500 }
        );
    }
}
