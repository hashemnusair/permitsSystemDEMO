"use client";

import { Suspense } from "react";
import { ArchivePageContent } from "./archive-content";

export default function ArchivePage() {
    return (
        <Suspense
            fallback={
                <div className="flex h-screen items-center justify-center">
                    <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            }
        >
            <ArchivePageContent />
        </Suspense>
    );
}
