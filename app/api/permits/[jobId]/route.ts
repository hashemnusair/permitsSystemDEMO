import { NextResponse } from "next/server";
import { getPermitByJobNumber, updatePermitStatus, updateInspectionDate, updateNotes, addComment, addAttachment } from "@/lib/sheets";
import type { PermitStatus } from "@/types/permit";
import { generateId } from "@/lib/utils";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ jobId: string }> }
) {
    try {
        const { jobId } = await params;
        const permit = await getPermitByJobNumber(jobId);

        if (!permit) {
            return NextResponse.json(
                { error: "Permit not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(permit);
    } catch (error) {
        console.error("Error fetching permit:", error);
        return NextResponse.json(
            { error: "Failed to fetch permit" },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ jobId: string }> }
) {
    try {
        const { jobId } = await params;
        const body = await request.json();

        if (body.status) {
            await updatePermitStatus(jobId, body.status as PermitStatus);
        }

        if (body.inspectionDate !== undefined) {
            await updateInspectionDate(jobId, body.inspectionDate);
        }

        if (body.notes !== undefined) {
            await updateNotes(jobId, body.notes);
        }

        if (body.comment) {
            const comment = {
                id: generateId(),
                author: body.comment.author || "Unknown",
                content: body.comment.content,
                timestamp: new Date().toISOString(),
                isSystem: body.comment.isSystem || false,
            };
            await addComment(jobId, comment);
        }

        if (body.attachment) {
            const attachment = {
                id: generateId(),
                filename: body.attachment.filename,
                url: body.attachment.url,
                uploadedAt: new Date().toISOString(),
                uploadedBy: body.attachment.uploadedBy || "Unknown",
            };
            await addAttachment(jobId, attachment);
        }

        // Return updated permit
        const permit = await getPermitByJobNumber(jobId);
        return NextResponse.json(permit);
    } catch (error) {
        console.error("Error updating permit:", error);
        return NextResponse.json(
            { error: "Failed to update permit" },
            { status: 500 }
        );
    }
}
