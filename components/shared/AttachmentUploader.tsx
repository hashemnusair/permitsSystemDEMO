"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Upload, FileText, Image, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const ACCEPTED_TYPES = ".pdf,.png,.jpg,.jpeg,.docx";
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

interface AttachmentUploaderProps {
    jobId: string;
    onUploadComplete: () => void;
}

export function AttachmentUploader({
    jobId,
    onUploadComplete,
}: AttachmentUploaderProps) {
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleUpload = useCallback(
        async (file: File) => {
            if (file.size > MAX_SIZE) {
                toast.error("File too large. Maximum size is 10MB.");
                return;
            }

            setUploading(true);
            try {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("jobId", jobId);

                const res = await fetch("/api/upload", {
                    method: "POST",
                    body: formData,
                });

                if (!res.ok) throw new Error("Upload failed");

                toast.success(`${file.name} uploaded successfully`);
                onUploadComplete();
            } catch {
                toast.error("Failed to upload file. Please try again.");
            } finally {
                setUploading(false);
            }
        },
        [jobId, onUploadComplete]
    );

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleUpload(file);
        e.target.value = "";
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleUpload(file);
    };

    const getFileIcon = (filename: string) => {
        const ext = filename.split(".").pop()?.toLowerCase();
        if (["png", "jpg", "jpeg"].includes(ext || "")) return Image;
        return FileText;
    };

    return (
        <div>
            <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                onChange={handleFileSelect}
                className="hidden"
            />

            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={cn(
                    "border-2 border-dashed rounded-xl p-8 text-center transition-colors",
                    dragOver
                        ? "border-blue-400 bg-blue-50"
                        : "border-slate-200 hover:border-slate-300"
                )}
            >
                {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                        <p className="text-sm text-slate-600">Uploading...</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-3">
                        <Upload className="h-8 w-8 text-slate-400" />
                        <div>
                            <p className="text-sm font-medium text-slate-700">
                                Drop file here or{" "}
                                <button
                                    onClick={() => inputRef.current?.click()}
                                    className="text-blue-600 hover:text-blue-700 underline"
                                >
                                    browse
                                </button>
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                                PDF, PNG, JPG, DOCX — Max 10MB
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// Subcomponent for displaying an existing attachment
interface AttachmentCardProps {
    filename: string;
    uploadedBy: string;
    uploadedAt: string;
    url: string;
    onRemove?: () => void;
}

export function AttachmentCard({
    filename,
    uploadedBy,
    uploadedAt,
    url,
    onRemove,
}: AttachmentCardProps) {
    const ext = filename.split(".").pop()?.toLowerCase();
    const isImage = ["png", "jpg", "jpeg"].includes(ext || "");
    const Icon = isImage ? Image : FileText;

    return (
        <div className="card-civic p-4 flex items-start gap-3 group">
            <div
                className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                    isImage ? "bg-purple-50" : "bg-orange-50"
                )}
            >
                <Icon
                    className={cn(
                        "h-5 w-5",
                        isImage ? "text-purple-600" : "text-orange-600"
                    )}
                />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{filename}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                    {uploadedBy} · {uploadedAt}
                </p>
            </div>
            <div className="flex items-center gap-1">
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                    Download
                </a>
                {onRemove && (
                    <button
                        onClick={onRemove}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 transition-all ml-2"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
        </div>
    );
}
