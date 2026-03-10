"use client";

import { useState, useCallback, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { TopBar } from "@/components/layout/TopBar";
import { SearchPanel } from "@/components/permits/SearchPanel";
import { ResultsGrid } from "@/components/permits/ResultsGrid";
import type { PermitFilter, PaginatedResult, Permit, AuthUser } from "@/types/permit";

export function PermitsPageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [user, setUser] = useState<AuthUser | null>(null);

    useEffect(() => {
        fetch("/api/auth/me")
            .then((r) => r.json())
            .then((data) => { if (data.user) setUser(data.user); })
            .catch(() => { });
    }, []);

    const [filters, setFilters] = useState<PermitFilter>(() => ({
        search: searchParams.get("search") || undefined,
        department: (searchParams.get("department") as PermitFilter["department"]) || undefined,
        state: (searchParams.get("state") as PermitFilter["state"]) || undefined,
        county: searchParams.get("county") || undefined,
        status: (searchParams.get("status") as PermitFilter["status"]) || undefined,
        dateFrom: searchParams.get("dateFrom") || undefined,
        dateTo: searchParams.get("dateTo") || undefined,
        isArchived: false,
        sortBy: (searchParams.get("sortBy") as PermitFilter["sortBy"]) || "dateNewest",
        page: parseInt(searchParams.get("page") || "1"),
        perPage: 25,
    }));

    const updateFilters = useCallback(
        (newFilters: PermitFilter) => {
            setFilters(newFilters);
            const params = new URLSearchParams();
            Object.entries(newFilters).forEach(([key, value]) => {
                if (value !== undefined && value !== "" && key !== "isArchived" && key !== "perPage") {
                    params.set(key, String(value));
                }
            });
            router.replace(`/permits?${params.toString()}`, { scroll: false });
        },
        [router]
    );

    const [debouncedFilters, setDebouncedFilters] = useState(filters);
    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedFilters(filters), 300);
        return () => clearTimeout(timeout);
    }, [filters]);

    const { data, isLoading } = useQuery<PaginatedResult<Permit>>({
        queryKey: ["permits", debouncedFilters],
        queryFn: async () => {
            const params = new URLSearchParams();
            Object.entries(debouncedFilters).forEach(([key, value]) => {
                if (value !== undefined && value !== "") {
                    params.set(key, String(value));
                }
            });
            const res = await fetch(`/api/permits?${params.toString()}`);
            return res.json();
        },
    });

    return (
        <>
            <TopBar title="Primary Permits" user={user} />
            <div className="flex h-[calc(100vh-4rem)]">
                <SearchPanel filters={filters} onFiltersChange={updateFilters} />
                <ResultsGrid
                    data={data}
                    isLoading={isLoading}
                    filters={filters}
                    onFiltersChange={updateFilters}
                />
            </div>
        </>
    );
}
