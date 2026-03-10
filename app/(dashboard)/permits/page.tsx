"use client";

import { Suspense } from "react";
import { PermitsPageContent } from "./permits-content";

export default function PermitsPage() {
    return (
        <Suspense
            fallback={
                <div className="flex h-screen items-center justify-center">
                    <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            }
        >
            <PermitsPageContent />
        </Suspense>
    );
}
