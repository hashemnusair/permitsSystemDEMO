"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { TopBar } from "@/components/layout/TopBar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DepartmentBadge } from "@/components/shared/DepartmentBadge";
import { InspectionDatePicker } from "@/components/shared/InspectionDatePicker";
import { CommentThread } from "@/components/shared/CommentThread";
import {
    AttachmentUploader,
    AttachmentCard,
} from "@/components/shared/AttachmentUploader";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    ArrowLeft,
    Printer,
    MapPin,
    User,
    Building2,
    Calendar,
    Clock,
    FileText,
    MessageSquare,
    Paperclip,
    Check,
    AlertTriangle,
} from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import type { Permit, PermitStatus, AuthUser } from "@/types/permit";

const STATUS_STEPS: PermitStatus[] = [
    "Pending",
    "In Review",
    "Inspection Scheduled",
    "Approved",
    "Closed",
];

const TERMINAL_STATUSES: PermitStatus[] = ["Rejected", "Expired"];

const ALL_STATUSES: PermitStatus[] = [
    "Pending",
    "In Review",
    "Approved",
    "Rejected",
    "Expired",
    "Inspection Scheduled",
    "Closed",
];

export default function JobDetailPage({
    params,
}: {
    params: Promise<{ jobId: string }>;
}) {
    const { jobId } = use(params);
    const router = useRouter();
    const queryClient = useQueryClient();
    const [user, setUser] = useState<AuthUser | null>(null);
    const [notes, setNotes] = useState("");
    const [notesSaved, setNotesSaved] = useState(true);
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean;
        status: PermitStatus | null;
    }>({ open: false, status: null });

    useEffect(() => {
        fetch("/api/auth/me")
            .then((r) => r.json())
            .then((data) => { if (data.user) setUser(data.user); })
            .catch(() => { });
    }, []);

    const {
        data: permit,
        isLoading,
        refetch,
    } = useQuery<Permit>({
        queryKey: ["permit", jobId],
        queryFn: () => fetch(`/api/permits/${jobId}`).then((r) => r.json()),
    });

    // Initialize notes when permit loads
    useEffect(() => {
        if (permit?.notes !== undefined) {
            setNotes(permit.notes || "");
        }
    }, [permit?.notes]);

    // Auto-save notes with debounce
    useEffect(() => {
        if (!permit || notes === (permit.notes || "")) return;
        setNotesSaved(false);
        const timeout = setTimeout(async () => {
            try {
                await fetch(`/api/permits/${jobId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ notes }),
                });
                setNotesSaved(true);
            } catch {
                toast.error("Failed to save notes");
            }
        }, 2000);
        return () => clearTimeout(timeout);
    }, [notes, permit, jobId]);

    const handleStatusChange = async (newStatus: PermitStatus) => {
        if (TERMINAL_STATUSES.includes(newStatus)) {
            setConfirmDialog({ open: true, status: newStatus });
            return;
        }
        await applyStatusChange(newStatus);
    };

    const applyStatusChange = async (newStatus: PermitStatus) => {
        try {
            await fetch(`/api/permits/${jobId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    status: newStatus,
                    comment: {
                        author: "System",
                        content: `Status changed from ${permit?.status} to ${newStatus}`,
                        isSystem: true,
                    },
                }),
            });
            toast.success(`Status updated to ${newStatus}`);
            refetch();
        } catch {
            toast.error("Failed to update status");
        }
    };

    const handleInspectionDateChange = async (date: string) => {
        await fetch(`/api/permits/${jobId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ inspectionDate: date }),
        });
        refetch();
    };

    const handleAddComment = useCallback(
        async (content: string) => {
            await fetch(`/api/permits/${jobId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    comment: {
                        author: user?.name || "User",
                        content,
                    },
                }),
            });
            toast.success("Comment posted");
            refetch();
        },
        [jobId, user, refetch]
    );

    if (isLoading) {
        return (
            <>
                <TopBar title="Loading..." user={user} />
                <div className="p-8 space-y-4 animate-pulse">
                    <div className="h-8 bg-slate-200 rounded w-48" />
                    <div className="h-4 bg-slate-100 rounded w-96" />
                    <div className="grid grid-cols-2 gap-6 mt-8">
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="h-4 bg-slate-100 rounded w-full" />
                            ))}
                        </div>
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="h-4 bg-slate-100 rounded w-full" />
                            ))}
                        </div>
                    </div>
                </div>
            </>
        );
    }

    if (!permit) {
        return (
            <>
                <TopBar title="Not Found" user={user} />
                <div className="flex flex-col items-center justify-center py-20">
                    <p className="text-lg font-medium text-slate-700">
                        Permit not found
                    </p>
                    <Button
                        variant="outline"
                        className="mt-4"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Go Back
                    </Button>
                </div>
            </>
        );
    }

    const currentStepIndex = STATUS_STEPS.indexOf(permit.status);
    const isTerminal = TERMINAL_STATUSES.includes(permit.status);

    return (
        <>
            <TopBar title={permit.jobNumber} user={user} />

            {/* Sticky Header */}
            <div className="sticky top-16 z-20 bg-white border-b border-slate-200 px-6 lg:px-8 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.back()}
                            className="text-slate-500 hover:text-slate-700 -ml-2"
                        >
                            <ArrowLeft className="h-4 w-4 mr-1" />
                            Back
                        </Button>
                        <div className="h-6 w-px bg-slate-200" />
                        <h2 className="font-permit text-xl font-bold text-slate-900">
                            {permit.jobNumber}
                        </h2>
                        <DepartmentBadge department={permit.department} />
                        <StatusBadge status={permit.status} />
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.print()}
                            className="border-slate-200 text-slate-600"
                        >
                            <Printer className="h-4 w-4 mr-1.5" />
                            Print
                        </Button>
                    </div>
                </div>
            </div>

            <div className="p-6 lg:p-8 space-y-8">
                {/* Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="card-civic p-6 panel-accent">
                        <h3 className="section-label mb-4">Permit Details</h3>
                        <dl className="space-y-3">
                            <InfoRow
                                label="Permit Number"
                                value={
                                    <span className="font-permit text-sm">{permit.permitNumber}</span>
                                }
                            />
                            <InfoRow label="Department" value={permit.department} />
                            <InfoRow
                                label="Status"
                                value={
                                    <Select
                                        value={permit.status}
                                        onValueChange={(v) => {
                                            if (v) handleStatusChange(v as PermitStatus);
                                        }}
                                    >
                                        <SelectTrigger className="w-[200px] h-8 text-xs border-slate-200">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ALL_STATUSES.map((s) => (
                                                <SelectItem key={s} value={s}>
                                                    {s}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                }
                            />
                            <InfoRow
                                label="Date Submitted"
                                value={formatDate(permit.submittedDate)}
                                icon={Calendar}
                            />
                            <InfoRow
                                label="Last Updated"
                                value={formatDate(permit.lastUpdated)}
                                icon={Clock}
                            />
                        </dl>
                    </Card>

                    <Card className="card-civic p-6 panel-accent">
                        <h3 className="section-label mb-4">Location & Contacts</h3>
                        <dl className="space-y-3">
                            <InfoRow
                                label="Address"
                                value={permit.address}
                                icon={MapPin}
                            />
                            <InfoRow
                                label="County, State"
                                value={`${permit.county}, ${permit.state}`}
                            />
                            <InfoRow
                                label="Applicant"
                                value={permit.applicantName}
                                icon={User}
                            />
                            <InfoRow
                                label="Contractor"
                                value={permit.contractorName || "—"}
                                icon={Building2}
                            />
                            <InfoRow
                                label="Inspection Date"
                                value={
                                    <InspectionDatePicker
                                        currentDate={permit.inspectionDate}
                                        onDateChange={handleInspectionDateChange}
                                    />
                                }
                            />
                        </dl>
                    </Card>
                </div>

                {/* Status Tracker */}
                <Card className="card-civic p-6">
                    <h3 className="section-label mb-4">Permit Lifecycle</h3>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2">
                        {STATUS_STEPS.map((step, idx) => {
                            const isActive = step === permit.status;
                            const isPast = !isTerminal && currentStepIndex >= idx;

                            return (
                                <div key={step} className="flex items-center gap-2 shrink-0">
                                    <div
                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${isActive
                                            ? "bg-blue-100 text-blue-700 border border-blue-300"
                                            : isPast
                                                ? "bg-green-50 text-green-700 border border-green-200"
                                                : "bg-slate-50 text-slate-400 border border-slate-200"
                                            }`}
                                    >
                                        {isPast && !isActive ? (
                                            <Check className="h-3.5 w-3.5" />
                                        ) : (
                                            <span className="h-2 w-2 rounded-full bg-current" />
                                        )}
                                        {step}
                                    </div>
                                    {idx < STATUS_STEPS.length - 1 && (
                                        <div
                                            className={`w-8 h-0.5 ${isPast ? "bg-green-300" : "bg-slate-200"}`}
                                        />
                                    )}
                                </div>
                            );
                        })}

                        {isTerminal && (
                            <>
                                <div className="w-8 h-0.5 bg-slate-200" />
                                <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-red-50 text-red-700 border border-red-200 shrink-0">
                                    <AlertTriangle className="h-3.5 w-3.5" />
                                    {permit.status}
                                </div>
                            </>
                        )}
                    </div>
                </Card>

                {/* Tabs */}
                <Tabs defaultValue="comments">
                    <TabsList className="bg-slate-100 border border-slate-200">
                        <TabsTrigger
                            value="comments"
                            className="data-[state=active]:bg-white data-[state=active]:text-blue-700"
                        >
                            <MessageSquare className="h-4 w-4 mr-1.5" />
                            Comments & Activity
                            {permit.comments && permit.comments.length > 0 && (
                                <span className="ml-1.5 text-xs bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full">
                                    {permit.comments.length}
                                </span>
                            )}
                        </TabsTrigger>
                        <TabsTrigger
                            value="attachments"
                            className="data-[state=active]:bg-white data-[state=active]:text-blue-700"
                        >
                            <Paperclip className="h-4 w-4 mr-1.5" />
                            Attachments
                            {permit.attachments && permit.attachments.length > 0 && (
                                <span className="ml-1.5 text-xs bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full">
                                    {permit.attachments.length}
                                </span>
                            )}
                        </TabsTrigger>
                        <TabsTrigger
                            value="notes"
                            className="data-[state=active]:bg-white data-[state=active]:text-blue-700"
                        >
                            <FileText className="h-4 w-4 mr-1.5" />
                            Notes
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="comments" className="mt-4">
                        <Card className="card-civic p-6">
                            <CommentThread
                                comments={permit.comments || []}
                                onAddComment={handleAddComment}
                            />
                        </Card>
                    </TabsContent>

                    <TabsContent value="attachments" className="mt-4">
                        <Card className="card-civic p-6 space-y-4">
                            <AttachmentUploader
                                jobId={jobId}
                                onUploadComplete={() => refetch()}
                            />
                            {permit.attachments && permit.attachments.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
                                    {permit.attachments.map((att) => (
                                        <AttachmentCard
                                            key={att.id}
                                            filename={att.filename}
                                            uploadedBy={att.uploadedBy}
                                            uploadedAt={formatDate(att.uploadedAt)}
                                            url={att.url}
                                        />
                                    ))}
                                </div>
                            )}
                            {(!permit.attachments || permit.attachments.length === 0) && (
                                <div className="text-center py-6">
                                    <Paperclip className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                                    <p className="text-sm text-slate-400">
                                        No attachments yet
                                    </p>
                                    <p className="text-xs text-slate-300 mt-1">
                                        Upload your first attachment above
                                    </p>
                                </div>
                            )}
                        </Card>
                    </TabsContent>

                    <TabsContent value="notes" className="mt-4">
                        <Card className="card-civic p-6">
                            <Textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Add general notes about this job..."
                                className="min-h-[200px] bg-slate-50 border-slate-200 focus-visible:ring-blue-500 resize-y"
                                rows={8}
                            />
                            <div className="flex justify-end mt-2">
                                <p className="text-xs text-slate-400">
                                    {notesSaved ? (
                                        <span className="flex items-center gap-1">
                                            <Check className="h-3 w-3 text-green-500" />
                                            Saved
                                        </span>
                                    ) : (
                                        "Saving..."
                                    )}
                                </p>
                            </div>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Confirmation Dialog */}
            <Dialog
                open={confirmDialog.open}
                onOpenChange={(open) =>
                    setConfirmDialog({ open, status: open ? confirmDialog.status : null })
                }
            >
                <DialogContent className="sm:max-w-[400px] panel-accent">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                            Confirm Status Change
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to change the status to{" "}
                            <strong className="text-red-600">{confirmDialog.status}</strong>?
                            This action marks the permit as a terminal state.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() =>
                                setConfirmDialog({ open: false, status: null })
                            }
                        >
                            Cancel
                        </Button>
                        <Button
                            className="bg-red-600 hover:bg-red-700 text-white"
                            onClick={() => {
                                if (confirmDialog.status) {
                                    applyStatusChange(confirmDialog.status);
                                }
                                setConfirmDialog({ open: false, status: null });
                            }}
                        >
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

// Info row subcomponent
function InfoRow({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
}) {
    return (
        <div className="flex items-start gap-3">
            {Icon && (
                <Icon className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
                <dt className="text-xs text-slate-400 font-medium">{label}</dt>
                <dd className="text-sm text-slate-800 mt-0.5">{value}</dd>
            </div>
        </div>
    );
}
