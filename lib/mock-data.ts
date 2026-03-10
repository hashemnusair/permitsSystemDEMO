import type {
    Permit,
    Comment,
    Department,
    PermitStatus,
    State,
} from "@/types/permit";

function daysAgo(n: number): string {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().split("T")[0];
}

function today(): string {
    return new Date().toISOString().split("T")[0];
}

function daysFromNow(n: number): string {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().split("T")[0];
}

const sampleComments: Comment[] = [
    {
        id: "c1",
        author: "Admin",
        content: "Initial application received and logged into the system.",
        timestamp: daysAgo(30) + "T09:00:00Z",
    },
    {
        id: "c2",
        author: "Sarah Johnson",
        content: "Documentation verified. All required forms are present.",
        timestamp: daysAgo(28) + "T14:30:00Z",
    },
    {
        id: "c3",
        author: "System",
        content: "Status changed from Pending to In Review",
        timestamp: daysAgo(28) + "T14:31:00Z",
        isSystem: true,
    },
];

const COUNTIES_VA = [
    "Fairfax",
    "Arlington",
    "Loudoun",
    "Prince William",
    "Alexandria",
];
const COUNTIES_MD = [
    "Montgomery",
    "Prince George's",
    "Howard",
    "Anne Arundel",
    "Frederick",
];
const COUNTIES_DC = ["Washington DC"];

export const COUNTIES_BY_STATE: Record<State, string[]> = {
    Virginia: COUNTIES_VA,
    Maryland: COUNTIES_MD,
    DC: COUNTIES_DC,
};

const departments: Department[] = ["Plumbing", "Electrical", "HVAC"];
const states: State[] = ["Virginia", "Maryland", "DC"];
const statuses: PermitStatus[] = [
    "Pending",
    "In Review",
    "Approved",
    "Rejected",
    "Expired",
    "Inspection Scheduled",
    "Closed",
];

const addresses = [
    "1234 Oak Street",
    "5678 Maple Avenue",
    "910 Cherry Lane",
    "2345 Elm Boulevard",
    "6789 Pine Drive",
    "1122 Cedar Court",
    "3344 Birch Way",
    "5566 Walnut Plaza",
    "7788 Spruce Road",
    "9900 Ash Circle",
    "1111 Willow Terrace",
    "2222 Hickory Path",
    "3333 Juniper Hill",
    "4444 Poplar Glen",
    "5555 Magnolia Park",
    "6666 Cypress Lane",
    "7777 Redwood Drive",
    "8888 Sequoia Boulevard",
    "9999 Hemlock Court",
    "1010 Dogwood Avenue",
    "2020 Sycamore Street",
    "3030 Alder Circle",
    "4040 Beech Road",
    "5050 Chestnut Way",
    "6060 Fir Terrace",
    "7070 Hazel Drive",
    "8080 Ivy Path",
    "9090 Laurel Lane",
    "1212 Myrtle Hill",
    "1313 Olive Glen",
    "1414 Pecan Park",
    "1515 Quince Boulevard",
    "1616 Rosewood Plaza",
    "1717 Sage Court",
    "1818 Teak Avenue",
];

const applicants = [
    "James Wilson",
    "Maria Garcia",
    "Robert Thompson",
    "Jennifer Davis",
    "Michael Brown",
    "Patricia Martinez",
    "William Anderson",
    "Linda Taylor",
    "David Thomas",
    "Elizabeth Jackson",
    "Richard White",
    "Barbara Harris",
    "Charles Martin",
    "Susan Robinson",
    "Joseph Clark",
];

const contractors = [
    "Blue Ridge Plumbing Co.",
    "Capital Electric Services",
    "DMV HVAC Solutions",
    "Fairfax Mechanical Inc.",
    "Metro Plumbing & Heating",
    "Potomac Electric Corp.",
    "Beltway Climate Systems",
    "Chesapeake Mechanical",
    "Liberty Plumbing LLC",
    "Federal Electrical Services",
];

function generateMockPermits(): Permit[] {
    const permits: Permit[] = [];

    for (let i = 1; i <= 35; i++) {
        const stateIdx = i % 3;
        const state = states[stateIdx];
        const countyList =
            stateIdx === 0
                ? COUNTIES_VA
                : stateIdx === 1
                    ? COUNTIES_MD
                    : COUNTIES_DC;
        const county = countyList[i % countyList.length];
        const dept = departments[i % 3];
        const isArchived = i > 28;
        const statusIdx = isArchived ? (i % 2 === 0 ? 6 : 4) : i % 6;
        const status = statuses[statusIdx];

        const submittedDaysAgo = isArchived ? 200 + i * 30 : 5 + i * 3;

        const permit: Permit = {
            id: `permit-${i.toString().padStart(3, "0")}`,
            jobNumber: `JOB-${(10000 + i).toString()}`,
            permitNumber: `PMT-${state.substring(0, 2).toUpperCase()}-${(2024000 + i).toString()}`,
            department: dept,
            status,
            county,
            state,
            address: `${addresses[i % addresses.length]}, ${county}, ${state === "DC" ? "DC" : state} ${20100 + i}`,
            applicantName: applicants[i % applicants.length],
            contractorName: contractors[i % contractors.length],
            inspectionDate:
                status === "Inspection Scheduled"
                    ? i <= 3
                        ? today()
                        : daysFromNow(i)
                    : undefined,
            submittedDate: daysAgo(submittedDaysAgo),
            lastUpdated: daysAgo(Math.max(0, submittedDaysAgo - 5)),
            notes:
                i % 4 === 0
                    ? `Permit notes for job ${10000 + i}. Awaiting additional documentation from the contractor.`
                    : undefined,
            attachments:
                i % 3 === 0
                    ? [
                        {
                            id: `att-${i}-1`,
                            filename: "application-form.pdf",
                            url: `/uploads/application-form-${i}.pdf`,
                            uploadedAt: daysAgo(submittedDaysAgo) + "T10:00:00Z",
                            uploadedBy: "Admin",
                        },
                        {
                            id: `att-${i}-2`,
                            filename: "site-plan.pdf",
                            url: `/uploads/site-plan-${i}.pdf`,
                            uploadedAt: daysAgo(submittedDaysAgo - 1) + "T15:00:00Z",
                            uploadedBy: "Sarah Johnson",
                        },
                    ]
                    : [],
            comments: i % 2 === 0 ? [...sampleComments] : [],
            isArchived,
        };

        permits.push(permit);
    }

    return permits;
}

let mockPermits: Permit[] | null = null;

export function getMockPermits(): Permit[] {
    if (!mockPermits) {
        mockPermits = generateMockPermits();
    }
    return mockPermits;
}

export function getMockPermitById(id: string): Permit | null {
    const permits = getMockPermits();
    return permits.find((p) => p.id === id || p.jobNumber === id) || null;
}

export function updateMockPermit(
    id: string,
    updates: Partial<Permit>
): Permit | null {
    const permits = getMockPermits();
    const idx = permits.findIndex((p) => p.id === id || p.jobNumber === id);
    if (idx === -1) return null;
    permits[idx] = { ...permits[idx], ...updates, lastUpdated: new Date().toISOString() };
    return permits[idx];
}
