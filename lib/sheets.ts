import { google } from "googleapis";
import type {
    Permit,
    PermitFilter,
    PermitStatus,
    Comment,
    Attachment,
    Department,
    State,
} from "@/types/permit";
import {
    getMockPermits,
    getMockPermitById,
    updateMockPermit,
} from "./mock-data";

// Column mapping for the Google Sheets — adjust indices as needed
const COLUMN_MAP = {
    id: 0,
    jobNumber: 1,
    permitNumber: 2,
    department: 3,
    status: 4,
    county: 5,
    state: 6,
    address: 7,
    applicantName: 8,
    contractorName: 9,
    inspectionDate: 10,
    submittedDate: 11,
    lastUpdated: 12,
    notes: 13,
    attachments: 14, // JSON stringified
    comments: 15, // JSON stringified
    isArchived: 16,
} as const;

function isGoogleSheetsConfigured(): boolean {
    return !!(
        process.env.GOOGLE_SHEETS_CLIENT_EMAIL &&
        process.env.GOOGLE_SHEETS_PRIVATE_KEY &&
        (process.env.GOOGLE_SHEETS_SPREADSHEET_ID_PRIMARY ||
            process.env.GOOGLE_SHEETS_SPREADSHEET_ID_ARCHIVE)
    );
}

function getAuth() {
    return new google.auth.GoogleAuth({
        credentials: {
            client_email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
            private_key: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(
                /\\n/g,
                "\n"
            ),
        },
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
}

function getSheets() {
    const auth = getAuth();
    return google.sheets({ version: "v4", auth });
}

function rowToPermit(row: string[]): Permit {
    return {
        id: row[COLUMN_MAP.id] || "",
        jobNumber: row[COLUMN_MAP.jobNumber] || "",
        permitNumber: row[COLUMN_MAP.permitNumber] || "",
        department: (row[COLUMN_MAP.department] as Department) || "Plumbing",
        status: (row[COLUMN_MAP.status] as PermitStatus) || "Pending",
        county: row[COLUMN_MAP.county] || "",
        state: (row[COLUMN_MAP.state] as State) || "Virginia",
        address: row[COLUMN_MAP.address] || "",
        applicantName: row[COLUMN_MAP.applicantName] || "",
        contractorName: row[COLUMN_MAP.contractorName] || undefined,
        inspectionDate: row[COLUMN_MAP.inspectionDate] || undefined,
        submittedDate: row[COLUMN_MAP.submittedDate] || "",
        lastUpdated: row[COLUMN_MAP.lastUpdated] || "",
        notes: row[COLUMN_MAP.notes] || undefined,
        attachments: row[COLUMN_MAP.attachments]
            ? JSON.parse(row[COLUMN_MAP.attachments])
            : [],
        comments: row[COLUMN_MAP.comments]
            ? JSON.parse(row[COLUMN_MAP.comments])
            : [],
        isArchived: row[COLUMN_MAP.isArchived] === "true",
    };
}

function applyFilters(permits: Permit[], filter?: PermitFilter): Permit[] {
    let result = [...permits];

    if (filter?.isArchived !== undefined) {
        result = result.filter((p) => p.isArchived === filter.isArchived);
    }

    if (filter?.search) {
        const s = filter.search.toLowerCase();
        result = result.filter(
            (p) =>
                p.jobNumber.toLowerCase().includes(s) ||
                p.permitNumber.toLowerCase().includes(s) ||
                p.address.toLowerCase().includes(s)
        );
    }

    if (filter?.department) {
        result = result.filter((p) => p.department === filter.department);
    }

    if (filter?.state) {
        result = result.filter((p) => p.state === filter.state);
    }

    if (filter?.county) {
        result = result.filter((p) => p.county === filter.county);
    }

    if (filter?.status) {
        result = result.filter((p) => p.status === filter.status);
    }

    if (filter?.dateFrom) {
        result = result.filter((p) => p.submittedDate >= filter.dateFrom!);
    }

    if (filter?.dateTo) {
        result = result.filter((p) => p.submittedDate <= filter.dateTo!);
    }

    // Sorting
    switch (filter?.sortBy) {
        case "dateOldest":
            result.sort(
                (a, b) =>
                    new Date(a.submittedDate).getTime() -
                    new Date(b.submittedDate).getTime()
            );
            break;
        case "jobNumber":
            result.sort((a, b) => a.jobNumber.localeCompare(b.jobNumber));
            break;
        case "county":
            result.sort((a, b) => a.county.localeCompare(b.county));
            break;
        case "dateNewest":
        default:
            result.sort(
                (a, b) =>
                    new Date(b.submittedDate).getTime() -
                    new Date(a.submittedDate).getTime()
            );
    }

    return result;
}

// ─── Public API ───────────────────────────

export async function getPermits(filter?: PermitFilter): Promise<Permit[]> {
    if (!isGoogleSheetsConfigured()) {
        return applyFilters(getMockPermits(), filter);
    }

    try {
        const sheets = getSheets();
        const spreadsheetId =
            filter?.isArchived
                ? process.env.GOOGLE_SHEETS_SPREADSHEET_ID_ARCHIVE
                : process.env.GOOGLE_SHEETS_SPREADSHEET_ID_PRIMARY;

        const res = await sheets.spreadsheets.values.get({
            spreadsheetId: spreadsheetId!,
            range: "Sheet1!A2:Q",
        });

        const rows = res.data.values || [];
        const permits = rows.map(rowToPermit);
        return applyFilters(permits, filter);
    } catch (error) {
        console.error("Google Sheets API error:", error);
        return applyFilters(getMockPermits(), filter);
    }
}

export async function getPermitByJobNumber(
    jobNumber: string
): Promise<Permit | null> {
    if (!isGoogleSheetsConfigured()) {
        return getMockPermitById(jobNumber);
    }

    try {
        const allPermits = await getPermits();
        return (
            allPermits.find(
                (p) => p.jobNumber === jobNumber || p.id === jobNumber
            ) || null
        );
    } catch (error) {
        console.error("Error fetching permit:", error);
        return getMockPermitById(jobNumber);
    }
}

export async function updatePermitStatus(
    jobId: string,
    status: PermitStatus
): Promise<void> {
    if (!isGoogleSheetsConfigured()) {
        updateMockPermit(jobId, { status });
        return;
    }

    // In production, find the row and update the status column
    const sheets = getSheets();
    const allPermits = await getPermits();
    const rowIndex = allPermits.findIndex(
        (p) => p.id === jobId || p.jobNumber === jobId
    );
    if (rowIndex === -1) throw new Error("Permit not found");

    await sheets.spreadsheets.values.update({
        spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID_PRIMARY!,
        range: `Sheet1!E${rowIndex + 2}`,
        valueInputOption: "RAW",
        requestBody: { values: [[status]] },
    });
}

export async function updateInspectionDate(
    jobId: string,
    date: string
): Promise<void> {
    if (!isGoogleSheetsConfigured()) {
        updateMockPermit(jobId, { inspectionDate: date });
        return;
    }

    const sheets = getSheets();
    const allPermits = await getPermits();
    const rowIndex = allPermits.findIndex(
        (p) => p.id === jobId || p.jobNumber === jobId
    );
    if (rowIndex === -1) throw new Error("Permit not found");

    await sheets.spreadsheets.values.update({
        spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID_PRIMARY!,
        range: `Sheet1!K${rowIndex + 2}`,
        valueInputOption: "RAW",
        requestBody: { values: [[date]] },
    });
}

export async function addComment(
    jobId: string,
    comment: Comment
): Promise<void> {
    if (!isGoogleSheetsConfigured()) {
        const permit = getMockPermitById(jobId);
        if (permit) {
            const comments = [...(permit.comments || []), comment];
            updateMockPermit(jobId, { comments });
        }
        return;
    }

    const sheets = getSheets();
    const allPermits = await getPermits();
    const idx = allPermits.findIndex(
        (p) => p.id === jobId || p.jobNumber === jobId
    );
    if (idx === -1) throw new Error("Permit not found");

    const permit = allPermits[idx];
    const comments = [...(permit.comments || []), comment];

    await sheets.spreadsheets.values.update({
        spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID_PRIMARY!,
        range: `Sheet1!P${idx + 2}`,
        valueInputOption: "RAW",
        requestBody: { values: [[JSON.stringify(comments)]] },
    });
}

export async function addAttachment(
    jobId: string,
    attachment: Attachment
): Promise<void> {
    if (!isGoogleSheetsConfigured()) {
        const permit = getMockPermitById(jobId);
        if (permit) {
            const attachments = [...(permit.attachments || []), attachment];
            updateMockPermit(jobId, { attachments });
        }
        return;
    }

    const sheets = getSheets();
    const allPermits = await getPermits();
    const idx = allPermits.findIndex(
        (p) => p.id === jobId || p.jobNumber === jobId
    );
    if (idx === -1) throw new Error("Permit not found");

    const permit = allPermits[idx];
    const attachments = [...(permit.attachments || []), attachment];

    await sheets.spreadsheets.values.update({
        spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID_PRIMARY!,
        range: `Sheet1!O${idx + 2}`,
        valueInputOption: "RAW",
        requestBody: { values: [[JSON.stringify(attachments)]] },
    });
}

export async function updateNotes(
    jobId: string,
    notes: string
): Promise<void> {
    if (!isGoogleSheetsConfigured()) {
        updateMockPermit(jobId, { notes });
        return;
    }

    const sheets = getSheets();
    const allPermits = await getPermits();
    const idx = allPermits.findIndex(
        (p) => p.id === jobId || p.jobNumber === jobId
    );
    if (idx === -1) throw new Error("Permit not found");

    await sheets.spreadsheets.values.update({
        spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID_PRIMARY!,
        range: `Sheet1!N${idx + 2}`,
        valueInputOption: "RAW",
        requestBody: { values: [[notes]] },
    });
}

export async function getTodaysInspections(): Promise<Permit[]> {
    const today = new Date().toISOString().split("T")[0];
    const permits = await getPermits({ isArchived: false });
    return permits.filter((p) => p.inspectionDate === today);
}
